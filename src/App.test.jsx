import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "./App.jsx";

const jsonResponse = (payload) => ({
  ok: true,
  headers: {
    get: () => "application/json",
  },
  json: async () => payload,
});

describe("app routes", () => {
  beforeEach(() => {
    window.localStorage.clear();
    global.fetch = vi.fn((url) => {
      if (String(url).includes("/categories")) {
        return Promise.resolve(jsonResponse({ data: [] }));
      }

      if (String(url).includes("/universities")) {
        return Promise.resolve(jsonResponse({ data: [] }));
      }

      if (String(url).includes("/colleges")) {
        return Promise.resolve(jsonResponse({ data: [] }));
      }

      if (String(url).includes("/tuition-fees")) {
        return Promise.resolve(jsonResponse({ data: [] }));
      }

      return Promise.resolve(jsonResponse({ data: [] }));
    });
  });

  it("renders the login route", async () => {
    window.history.pushState({}, "", "/auth/login");

    render(<App />);

    expect(await screen.findByText(/welcome back/i)).toBeInTheDocument();
  });

  it("renders the not found route", async () => {
    window.history.pushState({}, "", "/missing-page");

    render(<App />);

    expect(await screen.findByText(/this page does not exist/i)).toBeInTheDocument();
  });
});
