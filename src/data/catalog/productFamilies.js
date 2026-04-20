import { categoryProducts } from "../storeData";

const slugify = (value = "") =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const productFamilies = Object.entries(categoryProducts || {}).flatMap(
  ([categoryName, familyItems]) =>
    (familyItems || []).map((family, index) => {
      const categorySlug = slugify(categoryName);
      const familySlug = slugify(family?.title || `family-${index}`);

      return {
        id: `family_${categorySlug}_${familySlug}`,
        categoryId: `cat_${categorySlug}`,
        subcategoryId: `subcat_${categorySlug}_${familySlug}`,
        name: family?.title || "Product Family",
        slug: familySlug,
        description: `${family?.title || "Product"} family`,
        image: family?.brands?.[0]?.image || "",
        brandIds: (family?.brands || []).map((brand) => `brand_${slugify(brand?.name || "")}`),
        featured: true,
        tags: [categoryName, family?.title].filter(Boolean).map((item) => String(item).toLowerCase()),
        legacyProduct: family,
      };
    })
);
