import {
  brands,
  categories,
  productFamilies,
  products,
  subcategories,
} from "../data/catalog/catalogIndex";

export function buildProductBreadcrumb(productOrId) {
  const product =
    typeof productOrId === "string"
      ? products.find((item) => item.id === productOrId || item.slug === productOrId)
      : productOrId;

  if (!product) return [];

  const category = categories.find((item) => item.id === product.categoryId);
  const subcategory = subcategories.find((item) => item.id === product.subcategoryId);
  const family = productFamilies.find((item) => item.id === product.productFamilyId);
  const brand = brands.find((item) => item.id === product.brandId);

  return [
    category
      ? {
          label: category.name,
          type: "category",
          id: category.id,
          slug: category.slug,
          href: `/category/${category.slug}`,
        }
      : null,
    subcategory && category
      ? {
          label: subcategory.name,
          type: "subcategory",
          id: subcategory.id,
          slug: subcategory.slug,
          href: `/category/${category.slug}?subcategory=${subcategory.slug}`,
        }
      : null,
    family && category
      ? {
          label: family.name,
          type: "family",
          id: family.id,
          slug: family.slug,
          href: `/category/${category.slug}/product/${family.slug}`,
        }
      : null,
    {
      label: product.title,
      type: "product",
      id: product.id,
      slug: product.slug,
      brandLabel: brand?.name || "",
      href: category
        ? `/category/${category.slug}/related/${product.slug}`
        : `/products?query=${encodeURIComponent(product.title)}`,
    },
  ].filter(Boolean);
}
