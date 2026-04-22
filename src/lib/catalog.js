import { formatTag } from "./formatters.js";

const exchangeRates = {
  EGP: {
    EGP: 1,
    USD: 1 / 50,
  },
  USD: {
    USD: 1,
    EGP: 50,
  },
};

const sortAlpha = (left, right) => left.localeCompare(right);

export const normalizeText = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

export const convertCurrency = (amount, sourceCurrency, targetCurrency = "EGP") => {
  if (amount == null) {
    return null;
  }

  const rate = exchangeRates[sourceCurrency]?.[targetCurrency];
  return rate ? Math.round(amount * rate) : null;
};

export const getCheapestFee = (fees, targetCurrency = "EGP") => {
  const normalizedFees = fees
    .map((fee) => ({
      ...fee,
      normalizedAmount: convertCurrency(fee.feeAmount, fee.currency, targetCurrency),
    }))
    .filter((fee) => fee.normalizedAmount != null)
    .sort((left, right) => left.normalizedAmount - right.normalizedAmount);

  if (!normalizedFees.length) {
    return null;
  }

  return normalizedFees[0];
};

export const getAffordabilityBand = (normalizedAmount) => {
  if (normalizedAmount == null) {
    return "unknown";
  }

  if (normalizedAmount <= 70000) {
    return "affordable";
  }

  if (normalizedAmount <= 120000) {
    return "moderate";
  }

  return "premium";
};

export const buildUniversityCatalog = (universities, colleges, tuitionFees) => {
  return universities
    .map((university) => {
      const universityColleges = colleges.filter((college) => college.universityId === university.id);
      const collegeIds = new Set(universityColleges.map((college) => college.id));
      const universityFees = tuitionFees.filter((fee) => collegeIds.has(fee.collegeId));
      const cheapestFee = getCheapestFee(universityFees);
      const categories = [...new Set(universityColleges.map((college) => college.category).filter(Boolean))].sort(
        sortAlpha,
      );
      const languages = [...new Set(universityColleges.map((college) => college.language).filter(Boolean))].sort(
        sortAlpha,
      );
      const tags = [...new Set(categories.map((category) => formatTag(category)))];
      const featuredScore =
        universityColleges.length * 3 +
        (cheapestFee ? Math.max(0, 140000 - cheapestFee.normalizedAmount) / 10000 : 1);

      return {
        ...university,
        colleges: universityColleges,
        collegeCount: universityColleges.length,
        categories,
        languages,
        tags,
        featuredScore,
        cheapestFee,
        affordabilityBand: getAffordabilityBand(cheapestFee?.normalizedAmount ?? null),
      };
    })
    .sort((left, right) => right.featuredScore - left.featuredScore);
};

export const decorateUniversityDetail = (university, tuitionFees) => {
  const decoratedColleges = university.colleges.map((college) => {
    const collegeFees = tuitionFees.filter((fee) => fee.collegeId === college.id);
    const cheapestFee = getCheapestFee(collegeFees);

    return {
      ...college,
      tuitionFees: collegeFees,
      cheapestFee,
      affordabilityBand: getAffordabilityBand(cheapestFee?.normalizedAmount ?? null),
    };
  });
  const universityCheapestFee = getCheapestFee(
    decoratedColleges.flatMap((college) => college.tuitionFees || []),
  );

  return {
    ...university,
    colleges: decoratedColleges,
    collegeCount: decoratedColleges.length,
    categories: [...new Set(decoratedColleges.map((college) => college.category).filter(Boolean))],
    languages: [...new Set(decoratedColleges.map((college) => college.language).filter(Boolean))],
    cheapestFee: universityCheapestFee,
    affordabilityBand: getAffordabilityBand(universityCheapestFee?.normalizedAmount ?? null),
  };
};

export const decorateCollegeDetail = (college, university) => {
  const cheapestFee = getCheapestFee(college.tuitionFees || []);

  return {
    ...college,
    university,
    cheapestFee,
    affordabilityBand: getAffordabilityBand(cheapestFee?.normalizedAmount ?? null),
  };
};

export const filterUniversities = (items, filters) => {
  return items.filter((item) => {
    const matchesSearch =
      !filters.search ||
      [item.nameEn, item.nameAr, item.city, item.address, ...item.tags]
        .filter(Boolean)
        .some((value) => normalizeText(value).includes(normalizeText(filters.search)));

    const matchesType = !filters.type || item.type === filters.type;
    const matchesCity = !filters.city || item.city === filters.city;
    const matchesCategory =
      !filters.category || item.categories.some((category) => normalizeText(category) === normalizeText(filters.category));
    const matchesLanguage =
      !filters.language ||
      item.languages.some((language) => normalizeText(language) === normalizeText(filters.language));
    const matchesAffordability =
      !filters.affordability || item.affordabilityBand === filters.affordability;

    return (
      matchesSearch &&
      matchesType &&
      matchesCity &&
      matchesCategory &&
      matchesLanguage &&
      matchesAffordability
    );
  });
};

export const sortUniversities = (items, sort) => {
  const records = [...items];

  if (sort === "name") {
    return records.sort((left, right) => left.nameEn.localeCompare(right.nameEn));
  }

  if (sort === "tuition") {
    return records.sort(
      (left, right) =>
        (left.cheapestFee?.normalizedAmount ?? Number.MAX_SAFE_INTEGER) -
        (right.cheapestFee?.normalizedAmount ?? Number.MAX_SAFE_INTEGER),
    );
  }

  if (sort === "established") {
    return records.sort((left, right) => Number(left.establishedYear) - Number(right.establishedYear));
  }

  return records.sort((left, right) => right.featuredScore - left.featuredScore);
};

export const enrichFavorites = (favorites, universities) => {
  const universitiesById = new Map(universities.map((university) => [university.id, university]));

  return favorites.map((favorite) => {
    if (favorite.university) {
      return favorite;
    }

    if (!favorite.college) {
      return favorite;
    }

    return {
      ...favorite,
      relatedUniversity: universitiesById.get(favorite.college.universityId) || null,
    };
  });
};
