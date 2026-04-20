import { brandOrder, categoryProducts, trustedBrandsData } from "../storeData";

const slugify = (value = "") =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const brandMap = new Map();

Object.entries(trustedBrandsData || {}).forEach(([name, data]) => {
  const slug = data?.slug || slugify(name);
  brandMap.set(slug, {
    id: `brand_${slug}`,
    name,
    slug,
    logo: data?.logo || "",
    banner: data?.banner || data?.image || "",
    image: data?.banner || data?.image || "",
    description: `${name} products`,
    categoryIds: [],
    featuredTitle: data?.featuredTitle || `Featured ${name} Products`,
    trustedBrandData: data,
  });
});

Object.entries(categoryProducts || {}).forEach(([categoryName, familyItems]) => {
  const categoryId = `cat_${slugify(categoryName)}`;

  (familyItems || []).forEach((family) => {
    (family?.brands || []).forEach((brand) => {
      const slug = slugify(brand?.name || "");
      if (!slug) return;

      const current = brandMap.get(slug) || {
        id: `brand_${slug}`,
        name: brand.name,
        slug,
        logo: brand.logo || "",
        banner: "",
        image: brand.image || "",
        description: `${brand.name} products`,
        categoryIds: [],
        featuredTitle: `Featured ${brand.name} Products`,
      };

      brandMap.set(slug, {
        ...current,
        logo: current.logo || brand.logo || "",
        image: current.image || brand.image || "",
        categoryIds: Array.from(new Set([...(current.categoryIds || []), categoryId])),
      });
    });
  });
});

export const brands = [
  ...(brandOrder || [])
    .map((name) => brandMap.get(slugify(name)))
    .filter(Boolean),
  ...Array.from(brandMap.values()).filter(
    (brand) => !(brandOrder || []).some((name) => slugify(name) === brand.slug)
  ),
];
