import { describe, expect, it } from "vitest";
import {
  buildUniversityCatalog,
  convertCurrency,
  filterUniversities,
  getAffordabilityBand,
  getCheapestFee,
  sortUniversities,
} from "./catalog.js";

const universities = [
  {
    id: 1,
    nameEn: "Cairo University",
    nameAr: "جامعة القاهرة",
    city: "Giza",
    address: "El Gamaa Street",
    type: "public",
    description: "Public campus",
  },
  {
    id: 2,
    nameEn: "AUC",
    nameAr: "الجامعة الأمريكية",
    city: "New Cairo",
    address: "AUC Avenue",
    type: "private",
    description: "Private campus",
  },
];

const colleges = [
  { id: 11, universityId: 1, category: "engineering", language: "Arabic" },
  { id: 12, universityId: 2, category: "business", language: "English" },
];

const fees = [
  { id: 100, collegeId: 11, feeAmount: 65000, currency: "EGP" },
  { id: 101, collegeId: 12, feeAmount: 12000, currency: "USD" },
];

describe("catalog utilities", () => {
  it("converts between EGP and USD", () => {
    expect(convertCurrency(1000, "USD", "EGP")).toBe(50000);
  });

  it("finds the cheapest tuition fee", () => {
    expect(getCheapestFee(fees)?.id).toBe(100);
  });

  it("derives affordability bands", () => {
    expect(getAffordabilityBand(60000)).toBe("affordable");
    expect(getAffordabilityBand(95000)).toBe("moderate");
    expect(getAffordabilityBand(180000)).toBe("premium");
  });

  it("builds the joined university catalog", () => {
    const catalog = buildUniversityCatalog(universities, colleges, fees);

    expect(catalog).toHaveLength(2);
    expect(catalog[0]).toHaveProperty("categories");
    expect(catalog[0]).toHaveProperty("cheapestFee");
  });

  it("filters and sorts university cards", () => {
    const catalog = buildUniversityCatalog(universities, colleges, fees);
    const filtered = filterUniversities(catalog, { search: "giza" });
    const sorted = sortUniversities(catalog, "name");

    expect(filtered).toHaveLength(1);
    expect(sorted[0].nameEn).toBe("AUC");
  });
});
