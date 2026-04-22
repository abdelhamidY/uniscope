export const authStorageKey = "uniscope_web_auth";
export const postAuthRedirectKey = "uniscope_web_redirect";

const canUseStorage = () => typeof window !== "undefined" && Boolean(window.localStorage);

export const getStoredSession = () => {
  if (!canUseStorage()) {
    return null;
  }

  const rawValue = window.localStorage.getItem(authStorageKey);

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue);
  } catch (error) {
    window.localStorage.removeItem(authStorageKey);
    return null;
  }
};

export const getStoredToken = () => getStoredSession()?.token ?? null;

export const getStoredUser = () => getStoredSession()?.user ?? null;

export const setStoredSession = (session) => {
  if (!canUseStorage()) {
    return session;
  }

  window.localStorage.setItem(authStorageKey, JSON.stringify(session));
  return session;
};

export const clearStoredSession = () => {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(authStorageKey);
};

export const storePostAuthRedirect = (path) => {
  if (!canUseStorage() || !path) {
    return;
  }

  window.localStorage.setItem(postAuthRedirectKey, path);
};

export const consumePostAuthRedirect = () => {
  if (!canUseStorage()) {
    return null;
  }

  const path = window.localStorage.getItem(postAuthRedirectKey);
  window.localStorage.removeItem(postAuthRedirectKey);
  return path;
};
