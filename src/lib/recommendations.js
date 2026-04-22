const hasValue = (value) =>
  value !== undefined &&
  value !== null &&
  !(typeof value === "string" && value.trim() === "") &&
  !(Array.isArray(value) && value.length === 0);

export const recommendationFormInitialValues = {
  budgetAmount: "",
  budgetCurrency: "EGP",
  preferredLocations: [],
  preferredFields: [],
  skills: [],
  careerGoals: [],
  educationTrack: "",
  limit: 6,
};

export const buildRecommendationPayload = (values, { includeLimit = true } = {}) => {
  const payload = {};

  if (hasValue(values.budgetAmount)) {
    payload.budget = {
      amount: Number(values.budgetAmount),
      currency: values.budgetCurrency || "EGP",
    };
  }

  if (hasValue(values.preferredLocations)) {
    payload.preferred_locations = values.preferredLocations;
  }

  if (hasValue(values.preferredFields)) {
    payload.preferred_fields = values.preferredFields;
  }

  if (hasValue(values.skills)) {
    payload.skills = values.skills;
  }

  if (hasValue(values.careerGoals)) {
    payload.career_goals = values.careerGoals;
  }

  if (hasValue(values.educationTrack)) {
    payload.education_track = values.educationTrack;
  }

  if (includeLimit && hasValue(values.limit)) {
    payload.limit = Number(values.limit);
  }

  return payload;
};

export const hasRecommendationInput = (values) =>
  Object.keys(buildRecommendationPayload(values, { includeLimit: false })).length > 0;

export const hydrateRecommendationForm = (profile) => ({
  ...recommendationFormInitialValues,
  budgetAmount: profile?.budget?.amount ?? "",
  budgetCurrency: profile?.budget?.currency ?? "EGP",
  preferredLocations: profile?.preferredLocations ?? [],
  preferredFields: profile?.preferredFields ?? [],
  skills: profile?.skills ?? [],
  careerGoals: profile?.careerGoals ?? [],
  educationTrack: profile?.educationTrack ?? "",
});
