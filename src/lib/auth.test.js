import { afterEach, describe, expect, it } from "vitest";
import {
  authStorageKey,
  clearStoredSession,
  getStoredSession,
  postAuthRedirectKey,
  setStoredSession,
  storePostAuthRedirect,
  consumePostAuthRedirect,
} from "./auth.js";

describe("auth storage helpers", () => {
  afterEach(() => {
    window.localStorage.removeItem(authStorageKey);
    window.localStorage.removeItem(postAuthRedirectKey);
  });

  it("persists and reads the session", () => {
    const session = {
      token: "token-123",
      user: { id: 1, username: "Sara" },
    };

    setStoredSession(session);

    expect(getStoredSession()).toEqual(session);
  });

  it("clears the session", () => {
    setStoredSession({ token: "token-123", user: { id: 1 } });
    clearStoredSession();

    expect(getStoredSession()).toBeNull();
  });

  it("stores and consumes the post-auth redirect", () => {
    storePostAuthRedirect("/recommendations");

    expect(consumePostAuthRedirect()).toBe("/recommendations");
    expect(window.localStorage.getItem(postAuthRedirectKey)).toBeNull();
  });
});
