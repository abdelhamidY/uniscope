import { catalogApi } from "./api.js";
import {
  buildUniversityCatalog,
  decorateCollegeDetail,
  decorateUniversityDetail,
} from "./catalog.js";

export const queryKeys = {
  categories: ["categories"],
  browseCatalog: ["browse-catalog"],
  university: (id) => ["university", id],
  college: (id) => ["college", id],
  favorites: ["favorites"],
  recommendationProfile: ["recommendation-profile"],
};

export const getBrowseCatalog = async () => {
  const [universities, colleges, tuitionFees] = await Promise.all([
    catalogApi.getUniversities(),
    catalogApi.getColleges(),
    catalogApi.getTuitionFees(),
  ]);

  return {
    universities,
    colleges,
    tuitionFees,
    catalog: buildUniversityCatalog(universities, colleges, tuitionFees),
  };
};

export const getUniversityPageData = async (id) => {
  const [university, tuitionFees] = await Promise.all([
    catalogApi.getUniversityById(id),
    catalogApi.getTuitionFees(),
  ]);

  return decorateUniversityDetail(university, tuitionFees);
};

export const getCollegePageData = async (id) => {
  const college = await catalogApi.getCollegeById(id);
  const university = await catalogApi.getUniversityById(college.universityId);

  return decorateCollegeDetail(college, university);
};
