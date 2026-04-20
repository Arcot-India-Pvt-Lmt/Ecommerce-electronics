import { categoryProducts, megaMenuData, topMenuRoutes } from "../storeData";

const slugify = (value = "") =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const categoryNames = [
  ...Object.keys(categoryProducts || {}),
  ...(megaMenuData || [])
    .map((item) => item?.label)
    .filter((label) => label && !["Shop All", "Shop by Brands", "More"].includes(label)),
];

const seen = new Set();

export const categories = categoryNames
  .filter((name) => {
    const slug = slugify(name);
    if (!slug || seen.has(slug)) return false;
    seen.add(slug);
    return true;
  })
  .map((name, index) => ({
    id: `cat_${slugify(name)}`,
    name,
    slug: slugify(name),
    description: `${name} catalog category`,
    image: "",
    icon: "",
    route: topMenuRoutes?.[name] || `/category/${slugify(name)}`,
    sortOrder: (index + 1) * 10,
  }));
