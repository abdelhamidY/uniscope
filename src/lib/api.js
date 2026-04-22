import {
  mapAuthSession,
  mapCategory,
  mapCollege,
  mapFavorite,
  mapRecommendationProfile,
  mapRecommendationResult,
  mapTuitionFee,
  mapUniversity,
} from "./mappers.js";
import { getStoredToken } from "./auth.js";

export class ApiError extends Error {
  constructor(message, status, payload = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333";
const API_BASE_PATH = import.meta.env.VITE_API_BASE_PATH || "/api/v1";

export const apiBaseUrl = `${API_URL}${API_BASE_PATH}`;

const parseJsonBody = async (response) => {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  return response.json();
};

export const request = async (
  path,
  { method = "GET", body, withAuth = false, headers = {} } = {},
) => {
  const requestHeaders = new Headers(headers);

  if (withAuth) {
    const token = getStoredToken();

    if (token) {
      requestHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  if (!(body instanceof FormData) && body !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers: requestHeaders,
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await parseJsonBody(response);

  if (!response.ok) {
    throw new ApiError(json?.message || response.statusText || "Request failed", response.status, json);
  }

  return json;
};

export const authApi = {
  login: async (payload) => mapAuthSession(await request("/auth/login", { method: "POST", body: payload })),
  register: async (payload) =>
    mapAuthSession(await request("/auth/register", { method: "POST", body: payload })),
  changePassword: async (payload) =>
    request("/auth/changePassword", { method: "POST", body: payload, withAuth: true }),
  logout: async () => request("/auth/logout", { method: "POST", withAuth: true }),
};

export const catalogApi = {
  getCategories: async () => (await request("/categories")).data.map(mapCategory),
  getUniversities: async () => (await request("/universities")).data.map(mapUniversity),
  getUniversityById: async (id) => mapUniversity((await request(`/universities/${id}`)).data),
  getColleges: async () => (await request("/colleges")).data.map(mapCollege),
  getCollegeById: async (id) => mapCollege((await request(`/colleges/${id}`)).data),
  getTuitionFees: async () => (await request("/tuition-fees")).data.map(mapTuitionFee),
};

export const favoritesApi = {
  getFavorites: async () => (await request("/favorites", { withAuth: true })).data.map(mapFavorite),
  addFavorite: async (payload) =>
    mapFavorite((await request("/favorites", { method: "POST", body: payload, withAuth: true })).data),
  removeFavorite: async (id) =>
    request(`/favorites/${id}`, { method: "DELETE", withAuth: true }),
};

export const recommendationsApi = {
  getProfile: async () => {
    try {
      const response = await request("/recommendations/profile", { withAuth: true });
      return mapRecommendationProfile(response.data);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return null;
      }

      throw error;
    }
  },
  saveProfile: async (payload) =>
    mapRecommendationProfile(
      (await request("/recommendations/profile", { method: "PUT", body: payload, withAuth: true })).data,
    ),
  getResults: async (payload) => {
    const response = await request("/recommendations", {
      method: "POST",
      body: payload,
      withAuth: true,
    });

    return {
      profile: mapRecommendationProfile(response.profile),
      results: response.data.map(mapRecommendationResult),
    };
  },
};
