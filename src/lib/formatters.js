export const typeLabels = {
  public: "Public",
  private: "Private",
  national: "National",
  institute: "Institute",
};

export const affordabilityLabels = {
  affordable: "Affordable",
  moderate: "Moderate",
  premium: "Premium",
  unknown: "Tuition pending",
  within_budget: "Within budget",
  slightly_over_budget: "Slightly over budget",
  too_expensive: "Above budget",
  missing_fee: "Fee unavailable",
  unknown_budget: "Budget pending",
};

export const demandLabels = {
  high: "High demand",
  medium: "Steady demand",
  low: "Niche demand",
};

export const formatCurrency = (amount, currency = "EGP") => {
  if (amount == null || Number.isNaN(Number(amount))) {
    return "Tuition pending";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount));
};

export const formatUniversityType = (value) => typeLabels[value] || value || "Unknown";

export const formatAffordability = (value) => affordabilityLabels[value] || value || "Unknown";

export const formatDemand = (value) => demandLabels[value] || "Emerging demand";

export const formatTag = (value) =>
  String(value || "")
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");

export const compactNumber = (value) => {
  if (value == null || Number.isNaN(Number(value))) {
    return "0";
  }

  return new Intl.NumberFormat("en-US", { notation: "compact" }).format(Number(value));
};
