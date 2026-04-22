const asArray = (value) => (Array.isArray(value) ? value : []);
const asNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};
const asString = (value) => (typeof value === "string" ? value : "");

export const splitTags = (value) =>
  asString(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export const mapUniversity = (raw) => ({
  id: raw.id,
  nameAr: asString(raw.name_ar),
  nameEn: asString(raw.name_en),
  type: asString(raw.type),
  description: asString(raw.description),
  accreditationStatus: asString(raw.accreditation_status),
  website: asString(raw.website),
  logo: asString(raw.logo),
  establishedYear: asString(raw.established_year),
  governorateId: asNumber(raw.governorate_id),
  city: asString(raw.city),
  address: asString(raw.address),
  isActive: Boolean(raw.is_active),
  createdAt: raw.createdAt,
  updatedAt: raw.updatedAt,
  colleges: asArray(raw.colleges).map(mapCollege),
});

export const mapCollege = (raw) => ({
  id: raw.id,
  universityId: asNumber(raw.university_id),
  nameAr: asString(raw.name_ar),
  nameEn: asString(raw.name_en),
  category: asString(raw.category),
  description: asString(raw.description),
  durationYears: asNumber(raw.duration_years),
  language: asString(raw.language),
  hasCreditHours: Boolean(raw.has_credit_hours),
  isActive: Boolean(raw.is_active),
  createdAt: raw.createdAt,
  updatedAt: raw.updatedAt,
  departments: asArray(raw.departments).map(mapDepartment),
  tuitionFees: asArray(raw.tuitionFees).map(mapTuitionFee),
});

export const mapDepartment = (raw) => ({
  id: raw.id,
  collegeId: asNumber(raw.college_id),
  nameAr: asString(raw.name_ar),
  nameEn: asString(raw.name_en),
  description: asString(raw.description),
  careerSummary: asString(raw.career_summary),
  marketDemandScore: asString(raw.market_demand_score).toLowerCase(),
  tags: splitTags(raw.tags),
  isActive: Boolean(raw.is_active),
  matchScore: asNumber(raw.match_score),
  matchedTerms: {
    preferredFields: asArray(raw.matched_terms?.preferred_fields),
    skills: asArray(raw.matched_terms?.skills),
    careerGoals: asArray(raw.matched_terms?.career_goals),
  },
});

export const mapTuitionFee = (raw) => ({
  id: raw.id,
  collegeId: asNumber(raw.college_id),
  academicYear: asString(raw.academic_year),
  feeAmount: asNumber(raw.fee_amount),
  currency: asString(raw.currency || "EGP").toUpperCase(),
  notes: asString(raw.notes),
  isActive: Boolean(raw.is_active),
});

export const mapCategory = (raw) => ({
  id: raw.id,
  name: asString(raw.name),
  image: asString(raw.image),
});

export const mapFavorite = (raw) => ({
  id: raw.id,
  createdAt: raw.createdAt,
  university: raw.university ? mapUniversity(raw.university) : null,
  college: raw.college ? mapCollege(raw.college) : null,
  targetType: raw.university ? "university" : "college",
});

export const mapRecommendationProfile = (raw) => ({
  id: raw.id,
  userId: raw.user_id,
  budget: raw.budget
    ? {
        amount: asNumber(raw.budget.amount),
        currency: asString(raw.budget.currency || "EGP").toUpperCase(),
      }
    : null,
  preferredLocations: asArray(raw.preferred_locations),
  preferredFields: asArray(raw.preferred_fields),
  skills: asArray(raw.skills),
  careerGoals: asArray(raw.career_goals),
  educationTrack: raw.education_track || "",
});

export const mapRecommendationResult = (raw) => ({
  college: mapCollege(raw.college || {}),
  university: mapUniversity(raw.university || {}),
  matchedDepartments: asArray(raw.matched_departments).map(mapDepartment),
  tuitionSummary: {
    fee: raw.tuition_summary?.fee ? mapTuitionFee(raw.tuition_summary.fee) : null,
    normalizedAmount: asNumber(raw.tuition_summary?.normalized_amount),
    targetCurrency: asString(raw.tuition_summary?.target_currency || "EGP").toUpperCase(),
    affordabilityStatus: asString(raw.tuition_summary?.affordability_status),
    affordabilityRatio: asNumber(raw.tuition_summary?.affordability_ratio),
  },
  score: asNumber(raw.score) || 0,
  scoreBreakdown: {
    preferredFields: asNumber(raw.score_breakdown?.preferred_fields) || 0,
    skills: asNumber(raw.score_breakdown?.skills) || 0,
    careerGoals: asNumber(raw.score_breakdown?.career_goals) || 0,
    budget: asNumber(raw.score_breakdown?.budget) || 0,
    preferredLocations: asNumber(raw.score_breakdown?.preferred_locations) || 0,
    educationTrack: asNumber(raw.score_breakdown?.education_track) || 0,
  },
  matchReasons: asArray(raw.match_reasons),
});

export const mapAuthSession = (raw) => ({
  token: raw.token,
  user: {
    id: raw.user?.id,
    username: asString(raw.user?.username),
    email: asString(raw.user?.email),
    phoneNumber: asString(raw.user?.phone_number),
    role: asString(raw.user?.role),
  },
});
