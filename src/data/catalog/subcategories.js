import { categoryProducts, megaMenuData } from "../storeData";

const slugify = (value = "") =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalizeProductType = (link = "") =>
  String(link).includes(" - ") ? String(link).split(" - ")[0].trim() : String(link).trim();

const subcategoryMap = new Map();

Object.entries(categoryProducts || {}).forEach(([categoryName, familyItems]) => {
  (familyItems || []).forEach((family, index) => {
    const name = family?.title || "Products";
    const slug = slugify(name);
    const categorySlug = slugify(categoryName);
    const key = `${categorySlug}_${slug}`;

    if (!subcategoryMap.has(key)) {
      subcategoryMap.set(key, {
        id: `subcat_${categorySlug}_${slug}`,
        categoryId: `cat_${categorySlug}`,
        name,
        slug,
        description: `${name} products`,
        image: family?.brands?.[0]?.image || "",
        sortOrder: (index + 1) * 10,
      });
    }
  });
});

(megaMenuData || []).forEach((category, categoryIndex) => {
  const categorySlug = slugify(category?.label || "");
  if (!categorySlug || ["shop-all", "shop-by-brands", "more"].includes(categorySlug)) return;

  (category.sections || [])
    .flatMap((section) => section.links || [])
    .filter((link) => link && String(link).toLowerCase() !== "see more")
    .forEach((link, index) => {
      const name = normalizeProductType(link);
      const slug = slugify(name);
      const key = `${categorySlug}_${slug}`;

      if (!subcategoryMap.has(key)) {
        subcategoryMap.set(key, {
          id: `subcat_${categorySlug}_${slug}`,
          categoryId: `cat_${categorySlug}`,
          name,
          slug,
          description: link,
          image: "",
          sortOrder: categoryIndex * 100 + index + 1,
        });
      }
    });
});

export const subcategories = Array.from(subcategoryMap.values());
