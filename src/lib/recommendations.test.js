import { describe, expect, it } from "vitest";
import {
  buildRecommendationPayload,
  hasRecommendationInput,
  hydrateRecommendationForm,
} from "./recommendations.js";

describe("recommendation helpers", () => {
  it("builds the payload expected by the backend", () => {
    const payload = buildRecommendationPayload({
      budgetAmount: 70000,
      budgetCurrency: "EGP",
      preferredLocations: ["giza"],
      preferredFields: ["engineering"],
      skills: ["problem solving"],
      careerGoals: ["architect"],
      educationTrack: "public",
      limit: 5,
    });

    expect(payload).toEqual({
      budget: { amount: 70000, currency: "EGP" },
      preferred_locations: ["giza"],
      preferred_fields: ["engineering"],
      skills: ["problem solving"],
      career_goals: ["architect"],
      education_track: "public",
      limit: 5,
    });
  });

  it("detects meaningful recommendation input", () => {
    expect(hasRecommendationInput({ preferredFields: [] })).toBe(false);
    expect(hasRecommendationInput({ preferredFields: ["technology"] })).toBe(true);
  });

  it("hydrates the form from a saved profile", () => {
    expect(
      hydrateRecommendationForm({
        budget: { amount: 90000, currency: "EGP" },
        preferredLocations: ["giza"],
      }),
    ).toMatchObject({
      budgetAmount: 90000,
      budgetCurrency: "EGP",
      preferredLocations: ["giza"],
    });
  });
});
