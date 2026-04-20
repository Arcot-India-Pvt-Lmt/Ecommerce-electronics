import { brandOrder as legacyBrandOrder, categoryProducts as legacyCategoryProducts, trustedBrandsData as legacyTrustedBrandsData } from "../storeData";
import { brands as localBrands } from "./brands";
import { categories as localCategories } from "./categories";
import { productFamilies as localProductFamilies } from "./productFamilies";
import { products as localProducts } from "./products";
import { subcategories as localSubcategories } from "./subcategories";

const slugify = (value = "") =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalizeBrandLookup = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\([^)]*\)/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const getBrandAliases = (brandName, brandData) => {
  const aliases = [brandName, brandData?.slug];

  if (brandName === "Lauritz Knudsen") aliases.push("Lauritz Knudsen (L&T)", "L&T");
  if (brandName === "LAPP") aliases.push("LAPP Kabel", "Lapp");
  if (brandName === "Schneider Electric") aliases.push("Schneider");

  return aliases.filter(Boolean);
};

const requestedCatalogSource =
  import.meta.env?.VITE_CATALOG_SOURCE ||
  globalThis?.process?.env?.VITE_CATALOG_SOURCE ||
  "";
const legacyGeneratedFlag =
  import.meta.env?.VITE_USE_GENERATED_CATALOG_SAMPLE ||
  globalThis?.process?.env?.VITE_USE_GENERATED_CATALOG_SAMPLE ||
  "";
const normalizedCatalogSource = String(requestedCatalogSource).trim().toLowerCase();
const normalizedLegacyGeneratedFlag = String(legacyGeneratedFlag).trim().toLowerCase();

const useGeneratedCatalogSample = normalizedCatalogSource
  ? ["generated", "generated-sample", "sample", "json"].includes(
      normalizedCatalogSource
    )
  : normalizedLegacyGeneratedFlag
    ? normalizedLegacyGeneratedFlag === "true"
    : true;

const generatedCatalog = useGeneratedCatalogSample
  ? (await import("./generated/catalog.generated.json")).default
  : null;

export const catalogDataSource = {
  useGeneratedSample: useGeneratedCatalogSample,
  sourceName: useGeneratedCatalogSample ? "generated-sample" : "local-normalized",
};

const selectedCatalog = catalogDataSource.useGeneratedSample ? generatedCatalog : null;

export const categories =
  selectedCatalog?.categories?.length ? selectedCatalog.categories : localCategories;
export const subcategories =
  selectedCatalog?.subcategories?.length ? selectedCatalog.subcategories : localSubcategories;
export const productFamilies =
  selectedCatalog?.productFamilies?.length ? selectedCatalog.productFamilies : localProductFamilies;
export const brands =
  selectedCatalog?.brands?.length ? selectedCatalog.brands : localBrands;
export const products =
  selectedCatalog?.products?.length ? selectedCatalog.products : localProducts;

export const catalog = {
  categories,
  subcategories,
  productFamilies,
  brands,
  products,
};

const generatedTrustedBrandsData = brands.reduce((acc, brand) => {
  const brandProducts = products.filter((product) => product.brandId === brand.id);
  const firstProduct = brandProducts[0];
  const firstCategory = firstProduct ? findById(categories, firstProduct.categoryId) : null;
  const firstFamily = firstProduct ? findById(productFamilies, firstProduct.productFamilyId) : null;

  acc[brand.name] = {
    slug: brand.slug,
    banner: brand.banner || brand.image || "",
    logo: brand.logo || "",
    featuredTitle: `Featured ${brand.name} Products`,
    categories: [],
    cards: firstProduct && firstCategory && firstFamily
      ? [
          {
            name: firstFamily.name,
            image: firstProduct.thumbnail || firstProduct.images?.[0] || "",
            discount: firstProduct.discount || "",
            price: formatGeneratedPrice(firstProduct.price) || "Price on request",
            category: firstCategory.name,
            productTitle: firstFamily.name,
            brandName: brand.name,
          },
        ]
      : [],
  };

  return acc;
}, {});

export const brandOrder = catalogDataSource.useGeneratedSample
  ? brands.map((brand) => brand.name)
  : legacyBrandOrder;
export const trustedBrandsData = catalogDataSource.useGeneratedSample
  ? generatedTrustedBrandsData
  : legacyTrustedBrandsData;
export const defaultTrustedBrand = brandOrder[0] || "";

function formatGeneratedPrice(value) {
  if (value === null || value === undefined || value === "") return "";
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return String(value);

  return `₹${numericValue.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function findById(items, id) {
  return items.find((item) => item.id === id) || null;
}

const toGeneratedRelatedProduct = (product) => ({
  ...product,
  code: product.sku || product.id,
  referenceNo: product.sku || product.id,
  image: product.thumbnail || product.images?.[0] || "",
  gallery: product.images || [],
  price: formatGeneratedPrice(product.price),
  oldPrice: formatGeneratedPrice(product.oldPrice),
  stock:
    product.stock === "in_stock"
      ? "In Stock"
      : product.stock === "limited_stock"
        ? "Limited Stock"
        : product.stock === "out_of_stock"
          ? "Out of Stock"
          : "On Request",
  currentRating: product.specifications?.fixed?.currentRating || "",
  noOfPoles: product.specifications?.fixed?.noOfPoles || "",
  breakingCapacity: product.specifications?.fixed?.breakingCapacity || "",
  currentSettingType: product.specifications?.fixed?.currentSettingType || "",
  motorRating: product.specifications?.fixed?.motorRating || "",
  noOfPhase: product.specifications?.fixed?.noOfPhase || "",
  inputVoltage: product.specifications?.fixed?.inputVoltage || "",
  color: product.specifications?.fixed?.color || "",
  brandName: findById(brands, product.brandId)?.name || "",
  categoryName: findById(categories, product.categoryId)?.name || "",
  subcategoryName: findById(subcategories, product.subcategoryId)?.name || "",
  productFamilyName: findById(productFamilies, product.productFamilyId)?.name || "",
  categorySlug: findById(categories, product.categoryId)?.slug || "",
});

const generatedCategoryProducts = (() => {
  if (!catalogDataSource.useGeneratedSample) return {};

  return categories.reduce((acc, category) => {
    const familiesForCategory = productFamilies.filter(
      (family) => family.categoryId === category.id
    );

    acc[category.name] = familiesForCategory.map((family) => {
      const familyProducts = products.filter(
        (product) => product.productFamilyId === family.id
      );
      const brandIds = Array.from(new Set(familyProducts.map((product) => product.brandId)));
      const familySubcategory = findById(subcategories, family.subcategoryId);

      return {
        id: family.id,
        title: family.name,
        slug: family.slug,
        discount: "",
        subcategoryName: familySubcategory?.name || "",
        productFamilyName: family.name,
        categoryName: category.name,
        brands: brandIds.map((brandId) => {
          const brand = findById(brands, brandId);
          const relatedProducts = familyProducts
            .filter((product) => product.brandId === brandId)
            .map(toGeneratedRelatedProduct);

          return {
            name: brand?.name || "Brand",
            logo: brand?.logo || "",
            image: relatedProducts[0]?.image || family.image || "",
            relatedProducts,
          };
        }),
      };
    });

    return acc;
  }, {});
})();

/*
  Catalog hierarchy:
  Category -> Subcategory -> Product Family -> Product/SKU.

  Entity relationships:
  - subcategory.categoryId points to category.id.
  - productFamily.categoryId and productFamily.subcategoryId point upward.
  - product.brandId, product.categoryId, product.subcategoryId, and product.productFamilyId
    connect each buyable SKU to its brand and hierarchy.

  Product schema:
  Products are flat SKU records with stable ids/slugs, pricing, stock, images,
  documents, tags, searchText, and a structured specifications object.

  Filterable fields:
  categoryId, subcategoryId, productFamilyId, brandId, price, stock, rating,
  and product.specifications.fixed fields such as currentRating, noOfPoles,
  breakingCapacity, inputVoltage, motorRating, noOfPhase, color, mountingType,
  series, frequency, material, and protectionType.
*/

export function getProductBySlug(productSlug = "") {
  const normalizedSlug = slugify(productSlug);
  return products.find((product) => product.slug === normalizedSlug) || null;
}

export function getProductsByCategory(categorySlugOrName = "") {
  const category = findCategoryBySlugOrName(categorySlugOrName);
  if (!category) return [];
  return products.filter((product) => product.categoryId === category.id);
}

export function getProductsBySubcategory(subcategorySlugOrId = "") {
  const normalized = slugify(subcategorySlugOrId);
  const subcategory =
    subcategories.find((item) => item.id === subcategorySlugOrId || item.slug === normalized) || null;

  return subcategory
    ? products.filter((product) => product.subcategoryId === subcategory.id)
    : [];
}

export function getProductsByFamily(familySlugOrId = "") {
  const normalized = slugify(familySlugOrId);
  const family =
    productFamilies.find((item) => item.id === familySlugOrId || item.slug === normalized) || null;

  return family
    ? products.filter((product) => product.productFamilyId === family.id)
    : [];
}

export function getProductsByBrand(brandSlugOrName = "") {
  const brand = findBrandBySlugOrName(brandSlugOrName);
  return brand ? products.filter((product) => product.brandId === brand.id) : [];
}

export function getRelatedProducts(productOrSlug, limit = 8) {
  const product =
    typeof productOrSlug === "string" ? getProductBySlug(productOrSlug) : productOrSlug;

  if (!product) return [];

  return products
    .filter(
      (item) =>
        item.id !== product.id &&
        (item.productFamilyId === product.productFamilyId ||
          item.brandId === product.brandId ||
          item.subcategoryId === product.subcategoryId)
    )
    .slice(0, limit);
}

export function searchProducts(query = "") {
  const normalizedQuery = String(query).trim().toLowerCase();
  if (!normalizedQuery) return [];

  return products.filter((product) => product.searchText?.includes(normalizedQuery));
}

export function findCategoryBySlugOrName(value = "") {
  const normalized = slugify(value);
  return (
    categories.find(
      (category) => category.id === value || category.slug === normalized || slugify(category.name) === normalized
    ) || null
  );
}

export function findBrandBySlugOrName(value = "") {
  const normalized = slugify(value);
  const normalizedLookup = normalizeBrandLookup(value);

  return (
    brands.find(
      (brand) =>
        brand.id === value ||
        brand.slug === normalized ||
        normalizeBrandLookup(brand.name) === normalizedLookup
    ) || null
  );
}

export function findCategoryNameBySlug(categorySlug = "") {
  return findCategoryBySlugOrName(categorySlug)?.name || "";
}

export function getCatalogCategoryProducts(categoryName = "") {
  if (catalogDataSource.useGeneratedSample) {
    const generatedDirect = generatedCategoryProducts?.[categoryName];
    if (generatedDirect) return generatedDirect;

    const generatedMatchedName = Object.keys(generatedCategoryProducts || {}).find(
      (name) => slugify(name) === slugify(categoryName)
    );
    if (generatedMatchedName) return generatedCategoryProducts[generatedMatchedName] || [];
  }

  const direct = legacyCategoryProducts?.[categoryName];
  if (direct) return direct;

  const matchedName = Object.keys(legacyCategoryProducts || {}).find(
    (name) => slugify(name) === slugify(categoryName)
  );

  return matchedName ? legacyCategoryProducts[matchedName] || [] : [];
}

export function getAllCatalogCategoryProducts() {
  return catalogDataSource.useGeneratedSample
    ? { ...generatedCategoryProducts, ...legacyCategoryProducts }
    : legacyCategoryProducts;
}

export function getProductFamiliesByCategory(categorySlugOrName = "") {
  const category = findCategoryBySlugOrName(categorySlugOrName);
  if (!category) return [];
  return productFamilies.filter((family) => family.categoryId === category.id);
}

export function findProductFamilyByRoute(categorySlug = "", productSlug = "") {
  return getCatalogCategoryProducts(findCategoryNameBySlug(categorySlug) || categorySlug).find(
    (product) => slugify(product?.title || "") === slugify(productSlug)
  ) || null;
}

export function findRelatedProductByRoute(categorySlug = "", relatedSlug = "") {
  const categoryName = findCategoryNameBySlug(categorySlug) || categorySlug;
  const normalizedRelatedSlug = slugify(relatedSlug);

  for (const family of getCatalogCategoryProducts(categoryName)) {
    for (const brand of family?.brands || []) {
      const product = (brand?.relatedProducts || []).find(
        (item) => slugify(item?.title || "") === normalizedRelatedSlug
      );

      if (product) {
        return {
          product: {
            ...product,
            relatedProducts: (brand.relatedProducts || []).filter(
              (item) => slugify(item?.title || "") !== normalizedRelatedSlug
            ),
          },
          parentProduct: family?.title || "",
          brandName: brand?.name || "",
          categoryName,
        };
      }
    }
  }

  return {
    product: null,
    parentProduct: "",
    brandName: "",
    categoryName,
  };
}

export function getProductsForType(productType = "") {
  const normalizedType = slugify(String(productType || "").replace(/-/g, " "));
  if (!normalizedType) return [];

  if (catalogDataSource.useGeneratedSample) {
    const generatedEntries = Object.entries(generatedCategoryProducts || {}).flatMap(
      ([categoryName, familyItems]) =>
        (familyItems || [])
          .filter(
            (family) =>
              slugify(family?.title || "") === normalizedType ||
              slugify(family?.subcategoryName || "") === normalizedType ||
              slugify(family?.productFamilyName || "") === normalizedType
          )
          .flatMap((family) =>
            (family?.brands || []).map((brand) => ({
              categoryName,
              product: family,
              brand,
            }))
          )
    );

    if (generatedEntries.length) return generatedEntries;
  }

  return Object.entries(legacyCategoryProducts || []).flatMap(([categoryName, familyItems]) =>
    (familyItems || [])
      .filter((family) => slugify(family?.title || "") === normalizedType)
      .flatMap((family) =>
        (family?.brands || []).map((brand) => ({
          categoryName,
          product: family,
          brand,
        }))
      )
  );
}

export function buildSearchEntries() {
  if (catalogDataSource.useGeneratedSample) {
    return Object.entries(generatedCategoryProducts || {}).flatMap(([categoryName, familyItems]) =>
      (familyItems || []).flatMap((family) =>
        (family?.brands || []).map((brand) => ({
          id: `${slugify(categoryName)}-${slugify(family?.title || "")}-${slugify(brand?.name || "")}`,
          categoryName,
          product: family,
          brand,
          searchText: [
            categoryName,
            family?.subcategoryName,
            family?.productFamilyName,
            family?.title,
            brand?.name,
            (brand?.relatedProducts || []).map((item) => item?.searchText || item?.title).join(" "),
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase(),
        }))
      )
    );
  }

  return Object.entries(legacyCategoryProducts || {}).flatMap(([categoryName, familyItems]) =>
    (familyItems || []).flatMap((family) =>
      (family?.brands || []).map((brand) => ({
        id: `${slugify(categoryName)}-${slugify(family?.title || "")}-${slugify(brand?.name || "")}`,
        categoryName,
        product: family,
        brand,
        searchText: [
          categoryName,
          family?.title,
          brand?.name,
          (brand?.relatedProducts || []).map((item) => item?.title).join(" "),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
      }))
    )
  );
}

export function resolveTrustedBrandCard(card) {
  if (!card) return null;

  const product = findProductFamilyByRoute(slugify(card.category || ""), card.productTitle || "");
  const brand =
    product?.brands?.find((item) => slugify(item?.name || "") === slugify(card.brandName || "")) ||
    product?.brands?.[0] ||
    null;

  if (!product || !brand) return null;

  return {
    ...card,
    selectedCategory: card.category,
    product,
    brand,
  };
}

export function getBrandLandingData() {
  if (catalogDataSource.useGeneratedSample) {
    return brands.map((brand) => {
      const brandProducts = products.filter((product) => product.brandId === brand.id);
      const groupedByCategory = brandProducts.reduce((acc, product) => {
        const category = findById(categories, product.categoryId);
        const family = findById(productFamilies, product.productFamilyId);
        const categoryKey = category?.id || "uncategorized";
        const familyKey = family?.id || product.productFamilyId || product.id;

        if (!acc[categoryKey]) {
          acc[categoryKey] = {
            key: `${brand.id}-${categoryKey}`,
            title: category?.name || "Products",
            totalProducts: 0,
            items: [],
            itemMap: new Map(),
          };
        }

        acc[categoryKey].totalProducts += 1;

        if (!acc[categoryKey].itemMap.has(familyKey)) {
          const relatedProducts = brandProducts
            .filter((item) => item.productFamilyId === product.productFamilyId)
            .map(toGeneratedRelatedProduct);
          const firstRelatedProduct = relatedProducts[0] || toGeneratedRelatedProduct(product);

          acc[categoryKey].itemMap.set(familyKey, {
            key: `${brand.id}-${familyKey}`,
            title: family?.name || product.title,
            productTitle: family?.name || product.title,
            category: category?.name || "",
            product: {
              ...(family || {}),
              title: family?.name || product.title,
              brands: [
                {
                  name: brand.name,
                  logo: brand.logo || "",
                  image: firstRelatedProduct.image || "",
                  relatedProducts,
                },
              ],
            },
            brand: {
              name: brand.name,
              logo: brand.logo || "",
              image: firstRelatedProduct.image || "",
              relatedProducts,
            },
          });
        }

        return acc;
      }, {});

      return {
        key: brand.name,
        label: brand.name,
        slug: brand.slug,
        image: brand.banner || brand.image || brand.logo || "",
        logo: brand.logo || "",
        featuredTitle: `Featured ${brand.name} Products`,
        groups: Object.values(groupedByCategory).map(({ itemMap, ...group }) => ({
          ...group,
          items: Array.from(itemMap.values()),
        })),
      };
    });
  }

  const orderedBrandKeys = [
    ...brandOrder.filter((brandName) => trustedBrandsData[brandName]),
    ...Object.keys(trustedBrandsData).filter((brandName) => !brandOrder.includes(brandName)),
  ];

  return orderedBrandKeys.map((brandName) => {
    const brandData = trustedBrandsData[brandName] || {};
    const groups = Array.isArray(brandData.categories)
      ? brandData.categories
          .map((group, groupIndex) => ({
            key: `${brandName}-${group.title}-${groupIndex}`,
            title: group.title,
            totalProducts: group.totalProducts || 0,
            items: Array.isArray(group.subCategories)
              ? group.subCategories
                  .map((item, itemIndex) => {
                    const product = findProductFamilyByRoute(slugify(item.category || ""), item.productTitle);
                    const brand = product
                      ? product.brands?.find((brandItem) =>
                          getBrandAliases(brandName, brandData).some(
                            (alias) => normalizeBrandLookup(alias) === normalizeBrandLookup(brandItem?.name || "")
                          )
                        )
                      : null;

                    return {
                      ...item,
                      key: `${brandName}-${item.title}-${itemIndex}`,
                      product,
                      brand,
                    };
                  })
                  .filter((item) => item.product && item.brand)
              : [],
          }))
          .filter((group) => group.items.length > 0)
      : [];

    return {
      key: brandName,
      label: brandName,
      slug: brandData.slug || slugify(brandName),
      image: brandData.banner || "",
      logo: brands.find((brand) => brand.name === brandName)?.logo || "",
      featuredTitle: brandData.featuredTitle || `Featured ${brandName} Products`,
      groups,
    };
  });
}

export function buildBrandProductNavigation(item) {
  const categoryName = item.category || item.groupTitle || "Products";
  const categorySlug = slugify(categoryName);
  const productSlug = slugify(item.product?.title || item.title || item.productTitle || "product");

  return {
    href: `/category/${categorySlug}/product/${productSlug}`,
    state: {
      selectedCategory: categoryName,
      product: item.product,
      brand: item.brand,
      source: "shop-by-brands-page",
    },
  };
}
