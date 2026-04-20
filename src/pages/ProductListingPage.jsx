import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowUpDown,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Heart,
  LayoutGrid,
  PackageCheck,
  Truck,
  FileText,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import {
  getAllCatalogCategoryProducts,
  getCatalogCategoryProducts,
  getProductsForType,
} from "../data/catalog/catalogIndex";
import {
  addCartItem,
  addEnquiryItem,
  addWishlistItem,
  slugify,
} from "../data/appCore";
import { normalizePromoText } from "../components/productCardUtils";

const unslugify = (value = "") =>
  value
    .replace(/-/g, " ")
    .replace(/\band\b/g, "&")
    .replace(/\b\w/g, (s) => s.toUpperCase());

function formatPrice(value) {
  if (!value) return "Price on request";
  const text = String(value).trim();
  if (text.toLowerCase().includes("price on request")) return "Price on request";
  return text.startsWith("₹") ? text : `₹${text}`;
}

function parsePrice(value) {
  if (!value) return Number.POSITIVE_INFINITY;

  const numericValue = Number(String(value).replace(/[^\d.]/g, ""));
  return Number.isFinite(numericValue) && numericValue > 0
    ? numericValue
    : Number.POSITIVE_INFINITY;
}

function pickFirst(item, keys) {
  for (const key of keys) {
    const value = item?.[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return String(value).trim();
    }
  }
  return "";
}

function pickSpec(item, keys) {
  return pickFirst(item?.specifications?.fixed || {}, keys) || pickFirst(item, keys);
}

function getUniqueOptions(items, getValue) {
  const counts = new Map();

  items.forEach((item) => {
    const value = getValue(item);
    if (!value) return;

    const key = String(value).trim();
    if (!key) return;

    counts.set(key, (counts.get(key) || 0) + 1);
  });

  return Array.from(counts.entries()).map(([label, count]) => ({
    label,
    count,
  }));
}

function getModelValue(item) {
  return pickFirst(item, [
    "referenceNo",
    "referenceNO",
    "code",
    "model",
    "modelName",
    "title",
  ]);
}

function getMotorRatingValue(item) {
  return pickSpec(item, [
    "motorRating",
    "motorrating",
    "motor_output",
    "motorOutput",
    "powerRating",
    "powerrating",
    "kw",
    "kW",
    "kwRating",
    "kWRating",
    "hp",
    "hpRating",
  ]);
}

function getPhaseValue(item) {
  return pickSpec(item, [
    "noOfPhase",
    "noofphase",
    "phase",
    "phases",
    "noOfPhases",
  ]);
}

function getInputVoltageValue(item) {
  return pickSpec(item, [
    "inputVoltage",
    "inputvoltage",
    "voltage",
    "ratedVoltage",
    "supplyVoltage",
  ]);
}

function getCurrentRatingValue(item) {
  return pickSpec(item, [
    "currentRating",
    "currentrating",
    "ampereRating",
    "ampererating",
    "ratedCurrent",
    "current",
  ]);
}

function getBreakingCapacityValue(item) {
  return pickSpec(item, [
    "breakingCapacity",
    "breakingcapacity",
    "breakingCapacityIcu",
    "icu",
  ]);
}

function getPolesValue(item) {
  return pickSpec(item, [
    "noOfPoles",
    "noofpoles",
    "pole",
    "poles",
  ]);
}

function getProtectionTypeValue(item) {
  return pickSpec(item, [
    "currentSettingType",
    "currentsettingtype",
    "protectionType",
    "protectiontype",
    "tripType",
    "trippingType",
  ]);
}

function getColorValue(item) {
  return pickSpec(item, ["color", "colour"]);
}

function getSubcategoryValue(item) {
  return pickFirst(item, ["subcategoryName", "subcategory", "subCategory"]);
}

function getProductFamilyValue(item) {
  return pickFirst(item, ["productFamilyName", "parentProduct", "familyName"]);
}

function getRatingValue(item) {
  return pickFirst(item, ["rating", "ratings", "reviewScore", "stars"]);
}

function getRatingCountValue(item) {
  return pickFirst(item, ["ratingCount", "ratingsCount", "reviewCount", "reviews"]);
}

function getMobileDiscountLabel(item) {
  if (item.discount) return normalizePromoText(item.discount);
  return "";
}

function ProductImageFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center rounded-[12px] border border-dashed border-[#d1d5db] bg-white px-3 text-center text-[12px] font-semibold text-[#94a3b8]">
      No Image
    </div>
  );
}

function compareTextValues(left, right) {
  if (!left && !right) return 0;
  if (!left) return 1;
  if (!right) return -1;
  return left.localeCompare(right, undefined, { sensitivity: "base" });
}

function getPopularityRank(item) {
  const badge = String(item?.badge || "").trim().toLowerCase();

  if (badge === "best seller") return 0;
  if (badge === "popular") return 1;
  if (badge) return 2;
  return 3;
}

function sortProducts(items, sortBy, sortOrder, fallbackBrandName = "") {
  const decoratedItems = items.map((item, index) => ({
    item,
    index: item.originalIndex ?? index,
  }));

  const sortedItems = [...decoratedItems].sort((left, right) => {
    const direction = sortOrder === "desc" ? -1 : 1;

    if (sortBy === "position") {
      return (left.index - right.index) * direction;
    }

    if (sortBy === "price") {
      const priceDifference = parsePrice(left.item.price) - parsePrice(right.item.price);
      return priceDifference ? priceDifference * direction : left.index - right.index;
    }

    if (sortBy === "brand") {
      const brandComparison = compareTextValues(
        left.item.brandName || fallbackBrandName,
        right.item.brandName || fallbackBrandName
      );
      return brandComparison ? brandComparison * direction : left.index - right.index;
    }

    if (sortBy === "color") {
      const colorComparison = compareTextValues(
        left.item.color,
        right.item.color
      );
      return colorComparison ? colorComparison * direction : left.index - right.index;
    }

    if (sortBy === "popularity") {
      const popularityDifference =
        getPopularityRank(left.item) - getPopularityRank(right.item);
      return popularityDifference
        ? popularityDifference * direction
        : left.index - right.index;
    }

    return (left.index - right.index) * direction;
  });

  return sortedItems.map(({ item }) => item);
}

const SORT_OPTIONS = [
  { value: "position", label: "Position" },
  { value: "price", label: "Price" },
  { value: "brand", label: "Brand" },
  { value: "color", label: "Color" },
  { value: "popularity", label: "Popularity" },
];

const SORT_ORDER_OPTIONS = [
  { value: "asc", label: "Ascending" },
  { value: "desc", label: "Descending" },
];

const PRODUCTS_PER_PAGE = 10;

function findMatchingProduct(items, value) {
  if (!value) return null;

  const normalizedValue = slugify(value);

  return (
    items.find((item) => slugify(item?.title || "") === normalizedValue) || null
  );
}

function findMatchingBrand(product, value) {
  if (!product?.brands?.length || !value) return null;

  const aliases = {
    "schneider-electric": ["schneider"],
    lapp: ["lapp"],
  };

  const normalizedValue = slugify(value);
  const allowedValues = [normalizedValue, ...(aliases[normalizedValue] || [])];

  return (
    product.brands.find((brand) => allowedValues.includes(slugify(brand?.name || ""))) ||
    null
  );
}

function toListingProducts(product, brand) {
  const related = Array.isArray(brand?.relatedProducts) ? brand.relatedProducts : [];

  if (related.length) {
    return related.map((item, index) => ({
      id: `${slugify(item.title || "item")}-${index}`,
      title: item.title || product?.title || "Product",
      code: getModelValue(item) || "—",
      image: item.image || brand?.image || "",
      discount: item.discount || "",
      taxPrice: item.taxPrice || item.price || "Price on request",
      price: item.price || "Price on request",
      gst: item.gst || "As applicable",
      oldPrice: item.oldPrice || "",
      off: item.save || item.discount || "",
      stock: item.stock || "In Stock",
      stockColor:
        (item.stock || "").toLowerCase().includes("out")
          ? "text-[#111111]"
          : "text-[#374151]",
      dispatch:
        item.dispatch ||
        "Dispatch by Today From Yeshwanthpur Warehouse, Bangalore",
      dispatchColor:
        (item.stock || "").toLowerCase().includes("out")
          ? "text-[#0f766e]"
          : "text-[#334155]",
      selectors: [
        getMotorRatingValue(item)
          ? `Motor Rating | ${getMotorRatingValue(item)}`
          : null,
        getPhaseValue(item)
          ? `No. Of Phase | ${getPhaseValue(item)}`
          : null,
        getInputVoltageValue(item)
          ? `Input Voltage | ${getInputVoltageValue(item)}`
          : null,
        getCurrentRatingValue(item)
          ? `Ampere/Current Rating | ${getCurrentRatingValue(item)}`
          : null,
        getPolesValue(item)
          ? `No. Of Poles | ${getPolesValue(item)}`
          : null,
        getBreakingCapacityValue(item)
          ? `Breaking Capacity Icu | ${getBreakingCapacityValue(item)}`
          : null,
        getProtectionTypeValue(item)
          ? `Protection Type | ${getProtectionTypeValue(item)}`
          : null,
      ].filter(Boolean),
      referenceNo: getModelValue(item) || "—",
      gallery: item.gallery || item.images || [],
      images: item.images || item.gallery || [],
      documents: Array.isArray(item.documents) ? item.documents : [],
      pdfUrl:
        item.pdfUrl ||
        item.pdf ||
        item.datasheetUrl ||
        item.datasheet ||
        (Array.isArray(item.documents)
          ? item.documents.find((document) => document?.url)?.url
          : "") ||
        "",
      currentRating: getCurrentRatingValue(item),
      noOfPoles: getPolesValue(item),
      breakingCapacity: getBreakingCapacityValue(item),
      currentSettingType: getProtectionTypeValue(item),
      motorRating: getMotorRatingValue(item),
      noOfPhase: getPhaseValue(item),
      inputVoltage: getInputVoltageValue(item),
      rating: getRatingValue(item),
      ratingCount: getRatingCountValue(item),
      color: getColorValue(item),
      specifications: {
        fixed: {
          currentRating: getCurrentRatingValue(item),
          noOfPoles: getPolesValue(item),
          breakingCapacity: getBreakingCapacityValue(item),
          currentSettingType: getProtectionTypeValue(item),
          motorRating: getMotorRatingValue(item),
          noOfPhase: getPhaseValue(item),
          inputVoltage: getInputVoltageValue(item),
          color: getColorValue(item),
        },
        attributes: item.specifications?.attributes || {},
      },
      save: item.save || "",
      badge: item.badge || "",
      relatedProducts: related,
    }));
  }

  return [
    {
      id: slugify(product?.title || "product"),
      title: product?.title || "Product",
      code: brand?.name || "—",
      image: brand?.image || "",
      discount: product?.discount || "",
      taxPrice: "Price on request",
      price: "Price on request",
      gst: "As applicable",
      oldPrice: "",
      off: "",
      stock: "In Stock",
      stockColor: "text-[#374151]",
      dispatch: "Dispatch by Today From Yeshwanthpur Warehouse, Bangalore",
      dispatchColor: "text-[#334155]",
      selectors: [
        brand?.name ? `Brand | ${brand.name}` : null,
        product?.title ? `Product | ${product.title}` : null,
      ].filter(Boolean),
      referenceNo: brand?.name || "—",
      gallery: [],
      images: [],
      documents: [],
      pdfUrl: "",
      currentRating: "",
      noOfPoles: "",
      breakingCapacity: "",
      currentSettingType: "",
      motorRating: "",
      noOfPhase: "",
      inputVoltage: "",
      rating: getRatingValue(product),
      ratingCount: getRatingCountValue(product),
      color: getColorValue(product),
      specifications: {
        fixed: {
          currentRating: "",
          noOfPoles: "",
          breakingCapacity: "",
          currentSettingType: "",
          motorRating: "",
          noOfPhase: "",
          inputVoltage: "",
          color: getColorValue(product),
        },
        attributes: product?.specifications?.attributes || {},
      },
      save: "",
      badge: "",
      relatedProducts: [],
    },
  ];
}

function buildProductTypeListing(entries = []) {
  return entries.flatMap(({ categoryName, product, brand }, entryIndex) =>
    toListingProducts(product, brand).map((item, itemIndex) => ({
      ...item,
      id: `${slugify(categoryName || "category")}-${slugify(product?.title || "product")}-${slugify(
        brand?.name || "brand"
      )}-${slugify(item.title || item.code || "item")}-${entryIndex}-${itemIndex}`,
      categoryName,
      brandName: brand?.name || "Brand",
      parentProduct: product?.title || "",
      subcategoryName: item.subcategoryName || product?.subcategoryName || "",
      productFamilyName:
        item.productFamilyName || product?.productFamilyName || product?.title || "",
      categorySlug: slugify(categoryName),
    }))
  );
}

function buildListingProductsForProduct(
  product,
  {
    selectedBrand = null,
    includeAllBrands = false,
    categoryName = "",
  } = {}
) {
  if (!product) return [];

  const allBrands = Array.isArray(product?.brands) ? product.brands : [];
  const brandsToUse =
    includeAllBrands && !selectedBrand
      ? allBrands
      : [selectedBrand || allBrands[0]].filter(Boolean);

  return brandsToUse.flatMap((brand, brandIndex) =>
    toListingProducts(product, brand).map((item, index) => ({
      ...item,
      id: `${slugify(categoryName || "category")}-${slugify(product?.title || "product")}-${slugify(
        brand?.name || `brand-${brandIndex}`
      )}-${slugify(item.title || item.code || "item")}-${index}`,
      categoryName: item.categoryName || categoryName,
      brandName: item.brandName || brand?.name || "Brand",
      parentProduct: item.parentProduct || product?.title || "",
      subcategoryName: item.subcategoryName || product?.subcategoryName || "",
      productFamilyName:
        item.productFamilyName || product?.productFamilyName || product?.title || "",
      categorySlug: item.categorySlug || slugify(categoryName || ""),
    }))
  );
}

function buildListingProductsForCategory(products = [], categoryName = "") {
  return products.flatMap((product) =>
    buildListingProductsForProduct(product, {
      includeAllBrands: true,
      categoryName,
    })
  );
}

function buildFilterSection(title, options = []) {
  const filteredOptions = options.filter((option) => option.label);
  return filteredOptions.length ? { title, options: filteredOptions } : null;
}

function buildVisibleFilterSections(items = [], fallbackCategory = "") {
  if (!items.length) return [];

  return [
    buildFilterSection(
      "Category",
      getUniqueOptions(items, (item) => item.categoryName || fallbackCategory)
    ),
    buildFilterSection(
      "Subcategory",
      getUniqueOptions(items, (item) => getSubcategoryValue(item))
    ),
    buildFilterSection(
      "Product Family",
      getUniqueOptions(items, (item) => getProductFamilyValue(item))
    ),
    buildFilterSection(
      "Product",
      getUniqueOptions(items, (item) => item.parentProduct || item.title)
    ),
    buildFilterSection("Brand", getUniqueOptions(items, (item) => item.brandName)),
    buildFilterSection("Model", getUniqueOptions(items, (item) => item.code || item.title)),
    buildFilterSection("Color", getUniqueOptions(items, (item) => item.color)),
    buildFilterSection("Rating", getUniqueOptions(items, (item) => item.rating)),
    buildFilterSection("Availability", getUniqueOptions(items, (item) => item.stock)),
    buildFilterSection(
      "Motor Rating",
      getUniqueOptions(items, (item) => item.motorRating)
    ),
    buildFilterSection(
      "No. Of Phase",
      getUniqueOptions(items, (item) => item.noOfPhase)
    ),
    buildFilterSection(
      "Input Voltage",
      getUniqueOptions(items, (item) => item.inputVoltage)
    ),
    buildFilterSection(
      "Ampere/Current Rating",
      getUniqueOptions(items, (item) => item.currentRating)
    ),
    buildFilterSection(
      "Breaking Capacity Icu",
      getUniqueOptions(items, (item) => item.breakingCapacity)
    ),
    buildFilterSection(
      "No. Of Poles",
      getUniqueOptions(items, (item) => item.noOfPoles)
    ),
    buildFilterSection(
      "Protection Type",
      getUniqueOptions(items, (item) => item.currentSettingType)
    ),
  ].filter(Boolean);
}

function doesItemMatchFilter(sectionTitle, item, optionLabel, fallbackCategory = "") {
  const valueBySection = {
    Category: item.categoryName || fallbackCategory,
    Subcategory: getSubcategoryValue(item),
    "Product Family": getProductFamilyValue(item),
    Product: item.parentProduct || item.title,
    Brand: item.brandName,
    Model: item.code || item.title,
    Color: item.color,
    Rating: item.rating,
    Availability: item.stock,
    "Motor Rating": item.motorRating,
    "No. Of Phase": item.noOfPhase,
    "Input Voltage": item.inputVoltage,
    "Ampere/Current Rating": item.currentRating,
    "Breaking Capacity Icu": item.breakingCapacity,
    "No. Of Poles": item.noOfPoles,
    "Protection Type": item.currentSettingType,
  };

  return String(valueBySection[sectionTitle] || "") === optionLabel;
}

function ProductRow({
  item,
  categorySlug,
  parentProduct,
  brandName,
  onAddToCart,
  onAddToEnquiry,
  onAddToWishlist,
}) {
  const navigate = useNavigate();

  const handleRedirect = () => {
    navigate(`/slider-inner/${categorySlug || "products"}/${slugify(item.title || item.code || "product")}`, {
      state: {
        product: item,
        parentProduct,
        brandName,
      },
    });
  };

  const ratingText = item.rating ? String(item.rating) : "";
  const ratingCount = item.ratingCount ? String(item.ratingCount) : "";
  const mobileDiscountLabel = getMobileDiscountLabel(item);
  const title = item.title || item.code || "Product";
  const selectors = Array.isArray(item.selectors) ? item.selectors : [];

  return (
    <>
      <article
        onClick={handleRedirect}
        className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[16px] border border-[#ece7de] bg-white shadow-[0_8px_20px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 md:hidden"
      >
        <div className="relative overflow-hidden bg-[#f7f1e8]">
          {mobileDiscountLabel ? (
            <div className="absolute left-2 top-2 z-10 rounded-full bg-[#111111] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-white">
              {mobileDiscountLabel}
            </div>
          ) : null}

          <button
            type="button"
            aria-label="Save to wishlist"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAddToWishlist(item);
            }}
            className="absolute right-2 top-2 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#e5ded1] bg-white/95 text-[#6b7280] shadow-sm transition hover:text-[#111111]"
          >
            <Heart size={15} />
          </button>

          <div className="flex aspect-[0.8] items-center justify-center px-2.5 py-3">
            {item.image ? (
              <img
                src={item.image}
                alt={title}
                className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.02]"
              />
            ) : (
              <ProductImageFallback />
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col px-3 pb-3 pt-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6b7280]">
            {brandName || item.brandName || item.code || "Brand"}
          </p>

          <h3 className="mt-1 line-clamp-2 min-h-[34px] text-[12px] font-semibold leading-[1.35] text-[#111827]">
            {title}
          </h3>

          {ratingText ? (
            <div className="mt-1 flex items-center gap-1 text-[10px] text-[#4b5563]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#f6efe3] px-1.5 py-0.5 font-semibold text-[#7a4b16]">
                <Star size={11} className="fill-current" />
                {ratingText}
              </span>
              {ratingCount ? <span>{ratingCount}</span> : null}
            </div>
          ) : null}

          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1 gap-y-0.5">
            <span className="text-[14px] font-bold leading-none text-[#111111]">
              {formatPrice(item.price)}
            </span>
            {item.oldPrice ? (
              <span className="text-[10px] font-medium text-[#9ca3af] line-through">
                {formatPrice(item.oldPrice)}
              </span>
            ) : null}
          </div>

          {item.taxPrice && item.taxPrice !== item.price ? (
            <div className="mt-0.5 text-[10px] font-medium text-[#047857]">
              Offer price {formatPrice(item.taxPrice)}
            </div>
          ) : null}

          {!item.taxPrice || item.taxPrice === item.price ? (
            <div className="mt-0.5 text-[10px] font-medium text-[#6b7280]">
              GST {item.gst}
            </div>
          ) : null}

          {item.badge ? (
            <div className="mt-1 text-[10px] font-semibold text-[#0f766e]">
              {normalizePromoText(item.badge)}
            </div>
          ) : null}

        </div>
      </article>

      <div
        onClick={handleRedirect}
        className="hidden cursor-pointer grid-cols-12 gap-3 border-b border-[#e5e7eb] py-3.5 transition hover:bg-[#fafcff] md:grid lg:gap-4 lg:py-4"
      >
        <div className="col-span-12 md:col-span-3">
          <div className="relative flex min-h-[128px] items-center justify-center rounded-[10px] bg-white sm:min-h-[156px] md:min-h-[170px]">
            {item.discount ? (
              <div className="absolute left-3 top-3 rounded-full bg-[#19c53a] px-3 py-1.5 text-[11px] font-semibold text-white">
                {normalizePromoText(item.discount)}
              </div>
            ) : null}

            {item.image ? (
              <img
                src={item.image}
                alt={title}
                className="max-h-[128px] w-auto object-contain transition duration-300 hover:scale-[1.02] sm:max-h-[150px] md:max-h-[170px]"
              />
            ) : (
              <div className="h-[128px] w-full max-w-[164px] sm:h-[150px] md:h-[170px]">
                <ProductImageFallback />
              </div>
            )}

            <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-[#f45d4c] px-2.5 py-1.5 text-[10px] font-semibold text-white">
              <FileText size={12} />
              PDF
            </div>
          </div>
        </div>

        <div className="col-span-12 md:col-span-6">
          <h3 className="text-[14px] font-semibold leading-[1.3] text-[#111827] sm:text-[15px]">
            {title}
          </h3>

          <p className="mt-1 text-[13px] font-semibold text-[#5b21b6] sm:text-[14px]">
            | {item.code}
          </p>

          <div className="mt-2 text-[13px] font-semibold text-[#6b7280]">
            {formatPrice(item.taxPrice)} Incl. of Taxes
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span className="text-[19px] font-bold leading-none text-[#000] sm:text-[20px]">
              {formatPrice(item.price)}
            </span>
            <span className="text-[12px] font-semibold text-[#1f2147]">
              Each + GST {item.gst}
            </span>
            {item.oldPrice ? <span className="text-[16px] text-[#9ca3af]">|</span> : null}
            {item.oldPrice ? (
              <span className="text-[12px] font-semibold text-[#8b8b8b] line-through">
                {formatPrice(item.oldPrice)}
              </span>
            ) : null}
            {item.off ? (
              <span className="text-[12px] font-semibold text-[#ff1f1f]">
                {item.off}
              </span>
            ) : null}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {selectors.map((option, index) => (
              <button
                key={index}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                className="flex h-[40px] items-center justify-between rounded-[8px] border border-[#d1d5db] bg-white px-3 text-left text-[12px] font-medium text-[#555] transition hover:border-[#b8c1cc]"
              >
                <span className="truncate">{option}</span>
                <ChevronDown size={17} className="text-[#666]" />
              </button>
            ))}
          </div>
        </div>

        <div className="col-span-12 md:col-span-3">
          <div className="rounded-[12px] bg-[#f5f5f5] p-4">
            <div
              className={`flex items-center gap-2 text-[13px] font-bold ${item.stockColor}`}
            >
              <PackageCheck size={18} />
              <span>{item.stock}</span>
            </div>

            <div
              className={`mt-3 flex items-start gap-2.5 text-[12px] leading-[1.35] ${item.dispatchColor}`}
            >
              <Truck size={17} className="mt-0.5 shrink-0 text-[#7c8798]" />
              <span>{item.dispatch}</span>
            </div>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onAddToCart(item);
                }}
              className="mt-4 h-[40px] w-full rounded-[10px] bg-[#111111] text-[13px] font-semibold text-white transition hover:bg-[#183d70]"
            >
              Add to Cart
            </button>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onAddToEnquiry(item);
                }}
              className="mt-2.5 h-[40px] w-full rounded-[10px] border border-[#111111] bg-white text-[13px] font-semibold text-[#111111] transition hover:bg-[#fafafa]"
            >
              Add to Enquiry
            </button>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onAddToWishlist(item);
                }}
              className="mt-2.5 h-[36px] w-full rounded-[10px] border border-[#d1d5db] bg-[#f8fafc] text-[12px] font-semibold text-[#374151] transition hover:bg-white"
            >
              Save to Wishlist
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}) {
  if (!totalItems) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);
  const visiblePageNumbers =
    totalPages <= 5
      ? pageNumbers
      : pageNumbers.filter((page) => {
          const isBoundaryPage = page === 1 || page === totalPages;
          const isNearCurrentPage = Math.abs(page - currentPage) <= 1;
          return isBoundaryPage || isNearCurrentPage;
        });

  return (
      <div className="pt-6 max-[1439px]:pt-6">
      <div className="text-center text-[12px] font-medium text-[#666] sm:text-[15px]">
        Showing {startItem}-{endItem} of {totalItems} Products
      </div>

      <div className="mt-4 overflow-x-auto pb-1">
        <div className="mx-auto flex w-max min-w-full max-w-[500px] items-center justify-center gap-1 rounded-[16px] border border-[#e5e7eb] bg-white p-1">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="flex h-10 w-10 items-center justify-center rounded-[10px] text-[#6b7280] transition hover:bg-[#f8f8f8] disabled:cursor-not-allowed disabled:opacity-40 sm:h-[52px] sm:w-[76px]"
          >
            <ChevronLeft size={20} />
          </button>

          {visiblePageNumbers.map((page, index) => {
            const previousPage = visiblePageNumbers[index - 1];
            const showGap = previousPage && page - previousPage > 1;

            return (
              <div key={page} className="flex items-center">
                {showGap ? (
                  <span className="flex h-10 w-7 items-center justify-center text-[12px] font-medium text-[#9ca3af] sm:h-[52px]">
                    ...
                  </span>
                ) : null}

                <button
                  type="button"
                  onClick={() => onPageChange(page)}
                  className={`flex h-10 min-w-[38px] items-center justify-center rounded-[10px] px-2 text-[12px] font-semibold transition sm:h-[52px] sm:w-[56px] sm:text-[15px] ${
                    currentPage === page
                      ? "bg-[#111111] text-white"
                      : "text-[#374151] hover:bg-[#f8f8f8]"
                  }`}
                >
                  {page}
                </button>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="flex h-10 w-10 items-center justify-center rounded-[10px] text-[#6b7280] transition hover:bg-[#f8f8f8] disabled:cursor-not-allowed disabled:opacity-40 sm:h-[52px] sm:w-[76px]"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductListingPage() {
  const { categorySlug, productSlug } = useParams();
  const { state } = useLocation();
  const [searchParams] = useSearchParams();
  const [openFilter, setOpenFilter] = useState("Brand");
  const [selectedFilters, setSelectedFilters] = useState({});
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showMobileSort, setShowMobileSort] = useState(false);
  const [sortBy, setSortBy] = useState("position");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);

  const bannerSource = state?.source || searchParams.get("source") || "";
  const incomingFilterType = state?.filterType || searchParams.get("filterType") || "";
  const incomingFilterValue = state?.filterValue || searchParams.get("filterValue") || "";
  const incomingProductTitle = state?.productTitle || searchParams.get("productTitle") || "";
  const incomingProductType = state?.productType || searchParams.get("category") || "";
  const incomingSelectedCategory =
    state?.selectedCategory || searchParams.get("selectedCategory") || "";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [categorySlug, productSlug, incomingProductType]);

  useEffect(() => {
    setSortBy("position");
    setSortOrder("asc");
  }, [categorySlug, productSlug, incomingProductType, incomingFilterValue, incomingProductTitle]);

  useEffect(() => {
    if (!showMobileFilters && !showMobileSort) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showMobileFilters, showMobileSort]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setShowMobileFilters(false);
        setShowMobileSort(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isTrustedBrandsFlow = bannerSource === "trusted-brands";
  const isHeroBannerFlow = bannerSource === "heroBanner";
  const isProductTypeListingFlow = !categorySlug && !productSlug;

  const productTypeEntries = useMemo(() => {
    if (!isProductTypeListingFlow) return [];
    return getProductsForType(incomingProductType);
  }, [isProductTypeListingFlow, incomingProductType]);

  const productTypeProductsList = useMemo(() => {
    if (!isProductTypeListingFlow) return [];
    return buildProductTypeListing(productTypeEntries);
  }, [isProductTypeListingFlow, productTypeEntries]);

  const normalizedCategory = useMemo(() => {
    if (incomingSelectedCategory) return incomingSelectedCategory;
    if (state?.selectedCategory) return state.selectedCategory;

    const match = Object.keys(getAllCatalogCategoryProducts()).find(
      (key) => slugify(key) === categorySlug
    );

    return match || unslugify(categorySlug || "");
  }, [incomingSelectedCategory, state, categorySlug]);

  const currentCategoryProducts = useMemo(() => {
    return getCatalogCategoryProducts(normalizedCategory);
  }, [normalizedCategory]);

  const categoryWideProductsList = useMemo(
    () => buildListingProductsForCategory(currentCategoryProducts, normalizedCategory),
    [currentCategoryProducts, normalizedCategory]
  );

  const fallbackProductMatch = useMemo(() => {
    const searchableValue = incomingProductTitle || productSlug;

    if (!searchableValue) return null;

    return (
      Object.values(getAllCatalogCategoryProducts())
        .flat()
        .find((item) => slugify(item?.title || "") === slugify(searchableValue)) ||
      null
    );
  }, [incomingProductTitle, productSlug]);

  const currentProduct = useMemo(() => {
    if (state?.product) return state.product;

    return (
      findMatchingProduct(currentCategoryProducts, incomingProductTitle) ||
      findMatchingProduct(currentCategoryProducts, productSlug) ||
      fallbackProductMatch
    );
  }, [state, currentCategoryProducts, incomingProductTitle, productSlug, fallbackProductMatch]);

  const currentBrand = useMemo(() => {
    if (state?.brand) return state.brand;

    if (isHeroBannerFlow && incomingFilterType === "brand") {
      return (
        findMatchingBrand(currentProduct, incomingFilterValue) ||
        currentProduct?.brands?.[0] ||
        null
      );
    }

    return currentProduct?.brands?.[0] || null;
  }, [state, currentProduct, isHeroBannerFlow, incomingFilterType, incomingFilterValue]);

  useEffect(() => {
    const nextFilters = {};

    if (!isProductTypeListingFlow && (currentProduct?.title || incomingProductTitle)) {
      nextFilters.Product = [currentProduct?.title || incomingProductTitle];
    }

    if (incomingFilterType === "brand" && (currentBrand?.name || incomingFilterValue)) {
      nextFilters.Brand = [currentBrand?.name || incomingFilterValue];
    }

    if (incomingFilterType === "category" && incomingFilterValue) {
      nextFilters.Category = [incomingFilterValue];
    }

    setSelectedFilters(nextFilters);
  }, [
    categorySlug,
    productSlug,
    incomingProductType,
    incomingFilterType,
    incomingFilterValue,
    incomingProductTitle,
    isProductTypeListingFlow,
    state,
    currentBrand,
    currentProduct,
  ]);

  const baseProductsList = useMemo(() => {
    if (isProductTypeListingFlow) {
      return productTypeProductsList;
    }

    if (categoryWideProductsList.length) {
      return categoryWideProductsList;
    }

    if (isTrustedBrandsFlow && state?.product && state?.brand) {
      return toListingProducts(state.product, state.brand);
    }

    const shouldUseSingleBrand =
      Boolean(state?.brand) || (isHeroBannerFlow && incomingFilterType === "brand");

    return buildListingProductsForProduct(currentProduct, {
      selectedBrand: shouldUseSingleBrand ? currentBrand : null,
      includeAllBrands: !shouldUseSingleBrand,
      categoryName: normalizedCategory,
    });
  }, [
    isProductTypeListingFlow,
    productTypeProductsList,
    isTrustedBrandsFlow,
    state,
    currentProduct,
    currentBrand,
    categoryWideProductsList,
    isHeroBannerFlow,
    incomingFilterType,
    normalizedCategory,
  ]);

  const indexedProductsList = useMemo(
    () => baseProductsList.map((item, index) => ({ ...item, originalIndex: index })),
    [baseProductsList]
  );

  const visibleFilterSections = useMemo(
    () => buildVisibleFilterSections(indexedProductsList, normalizedCategory),
    [indexedProductsList, normalizedCategory]
  );

  const filteredProductsList = useMemo(() => {
    const activeFilters = Object.entries(selectedFilters).filter(([, values]) => values?.length);

    if (!activeFilters.length) return indexedProductsList;

    return indexedProductsList.filter((item) =>
      activeFilters.every(([sectionTitle, values]) =>
        values.some((value) =>
          doesItemMatchFilter(sectionTitle, item, value, normalizedCategory)
        )
      )
    );
  }, [indexedProductsList, normalizedCategory, selectedFilters]);

  const sortedProductsList = useMemo(
    () => sortProducts(filteredProductsList, sortBy, sortOrder, currentBrand?.name || ""),
    [currentBrand, filteredProductsList, sortBy, sortOrder]
  );

  const totalResults = sortedProductsList.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / PRODUCTS_PER_PAGE));

  const paginatedProductsList = useMemo(() => {
    const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return sortedProductsList.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);
  }, [currentPage, sortedProductsList]);

  const activeFilterCount = useMemo(
    () => Object.values(selectedFilters).reduce((sum, values) => sum + values.length, 0),
    [selectedFilters]
  );

  const selectedCategoryValues = selectedFilters.Category || [];
  const selectedBrandValues = selectedFilters.Brand || [];
  const selectedModelValues = selectedFilters.Model || [];
  const mobileProductCountLabel = `${totalResults} Product${
    totalResults === 1 ? "" : "s"
  }`;
  const currentSortLabel =
    SORT_OPTIONS.find((option) => option.value === sortBy)?.label || "Position";

  const openMobileFilterDrawer = (sectionTitle = "Brand") => {
    setOpenFilter(sectionTitle);
    setShowMobileFilters(true);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedFilters,
    sortBy,
    sortOrder,
    categorySlug,
    productSlug,
    incomingProductType,
    incomingFilterValue,
    incomingProductTitle,
    incomingSelectedCategory,
    baseProductsList,
  ]);

  useEffect(() => {
    if (currentPage <= totalPages) return;
    setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const heading = useMemo(() => {
    if (isProductTypeListingFlow && incomingProductType) {
      return `${incomingProductType.replace(/-/g, " ").toUpperCase()} Products`;
    }

    if (isProductTypeListingFlow) {
      return "All Products";
    }

    if (isHeroBannerFlow && currentProduct?.title && incomingFilterType !== "brand") {
      return `${currentProduct.title} Products`;
    }

    if (isHeroBannerFlow && currentProduct?.title && currentBrand?.name && incomingFilterType === "brand") {
      return `${currentProduct.title} - ${currentBrand.name} Products`;
    }

    if (currentProduct?.title && currentBrand?.name) {
      return `${currentProduct.title} - ${currentBrand.name} Products`;
    }

    if (currentProduct?.title) {
      return `${currentProduct.title} Products`;
    }

    if (productSlug) {
      return `${productSlug.replace(/-/g, " ").toUpperCase()} Products`;
    }

    return "Products";
  }, [
    isProductTypeListingFlow,
    incomingProductType,
    isHeroBannerFlow,
    currentProduct,
    currentBrand,
    incomingFilterType,
    productSlug,
  ]);

  const handleAddToCart = (item) => {
    const payload = {
      product: item,
      qty: 1,
      brandName: item.brandName || currentBrand?.name || "Brand",
      parentProduct: item.parentProduct || currentProduct?.title || "",
      categorySlug: item.categorySlug || categorySlug || slugify(incomingSelectedCategory || ""),
    };

    addCartItem(payload);
  };

  const handleAddToEnquiry = (item) => {
    const payload = {
      product: item,
      qty: 1,
      brandName: item.brandName || currentBrand?.name || "Brand",
      parentProduct: item.parentProduct || currentProduct?.title || "",
      categorySlug: item.categorySlug || categorySlug || slugify(incomingSelectedCategory || ""),
    };

    addEnquiryItem(payload);
  };

  const handleAddToWishlist = (item) => {
    const payload = {
      product: item,
      brandName: item.brandName || currentBrand?.name || "Brand",
      parentProduct: item.parentProduct || currentProduct?.title || "",
      categorySlug: item.categorySlug || categorySlug || slugify(incomingSelectedCategory || ""),
      relatedSlug: slugify(item.title || ""),
    };

    addWishlistItem(payload);
  };

  const toggleFilter = (sectionTitle, optionLabel) => {
    setSelectedFilters((current) => {
      const existingValues = current[sectionTitle] || [];
      const nextValues = existingValues.includes(optionLabel)
        ? existingValues.filter((value) => value !== optionLabel)
        : [...existingValues, optionLabel];

      if (!nextValues.length) {
        const { [sectionTitle]: removedSection, ...rest } = current;
        void removedSection;
        return rest;
      }

      return {
        ...current,
        [sectionTitle]: nextValues,
      };
    });
  };

  const filterPanel = (
    <div className="rounded-[14px] border border-[#e5e7eb] bg-white p-3.5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-bold text-[#111827] sm:text-[19px]">Filters</h2>
        {activeFilterCount > 0 ? (
          <button
            type="button"
            onClick={() => setSelectedFilters({})}
            className="text-[13px] font-semibold text-[#111111] underline"
          >
            Clear all
          </button>
        ) : null}
      </div>

      <div className="mt-4 border-t border-[#e5e7eb]">
        {visibleFilterSections.length > 0 ? visibleFilterSections.map((section) => {
          const isOpen = openFilter === section.title;

          return (
            <div key={section.title} className="border-b border-[#e5e7eb]">
              <button
                type="button"
                onClick={() => setOpenFilter(isOpen ? "" : section.title)}
                className="flex w-full items-center justify-between py-3 text-left"
              >
                <span className="text-[14px] font-semibold text-[#1f2940]">
                  {section.title}
                </span>

                {isOpen ? (
                  <ChevronDown size={18} className="text-[#6b7280]" />
                ) : (
                  <ChevronRight size={18} className="text-[#6b7280]" />
                )}
              </button>

              {isOpen && (
                <div className="pb-3">
                  <div>
                    {section.options.length > 0 ? (
                      section.options.map((option) => (
                        <label
                          key={`${section.title}-${option.label}`}
                          className="flex cursor-pointer items-center justify-between gap-2 py-1"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <input
                              type="checkbox"
                              checked={(selectedFilters[section.title] || []).includes(
                                option.label
                              )}
                              onChange={() => toggleFilter(section.title, option.label)}
                              className="h-4 w-4 shrink-0 border-[#cfd8e3]"
                            />
                            <span className="block max-w-[170px] overflow-hidden text-ellipsis whitespace-nowrap text-[11px] text-[#334155] sm:max-w-[210px]">
                              {option.label}
                            </span>
                          </div>

                          <span className="shrink-0 text-[10px] font-medium text-[#94a3b8]">
                            {option.count}
                          </span>
                        </label>
                      ))
                    ) : (
                      <div className="py-2 text-[12px] text-[#94a3b8]">
                        No options available
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        }) : (
          <div className="py-3 text-[12px] text-[#64748b]">
            No filters available for this result.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section className="min-h-screen overflow-x-hidden bg-[#fcfbf8] px-3 py-3 pb-24 sm:px-4 sm:py-4 sm:pb-20 lg:h-[calc(100vh-126px)] lg:min-h-0 lg:overflow-hidden lg:bg-white lg:px-5 lg:py-5">
      <div className="page-shell lg:h-full">
        <div className="grid grid-cols-12 items-start gap-4 lg:h-full lg:gap-5">
          <aside className="col-span-12 hidden self-start lg:col-span-3 lg:block lg:h-full lg:overflow-y-auto lg:pr-1 xl:col-span-3 2xl:col-span-2">
              {filterPanel}
          </aside>

          <div className="col-span-12 lg:col-span-9 lg:h-full lg:overflow-y-auto lg:pr-1 xl:col-span-9 2xl:col-span-10">
            <div>
              <div className="mb-4 rounded-[18px] border border-[#efe7db] bg-white px-3.5 py-3.5 shadow-[0_12px_24px_rgba(15,23,42,0.04)] md:hidden">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h1 className="text-[16px] font-bold leading-tight text-[#111111]">
                      {heading}
                    </h1>
                    <p className="mt-1 text-[11px] font-medium text-[#6b7280]">
                      {mobileProductCountLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e7dfd3] bg-[#faf6ef] text-[#44403c]"
                    aria-label="Scroll to top"
                    onClick={() =>
                      window.scrollTo({ top: 0, behavior: "smooth" })
                    }
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 19V5" />
                      <path d="m5 12 7-7 7 7" />
                    </svg>
                  </button>
                </div>

                <div className="mt-3 flex gap-2 overflow-x-auto pb-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <button
                    type="button"
                    onClick={() => openMobileFilterDrawer("Brand")}
                    className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] border border-[#e5ddd0] bg-[#faf6ef] px-3.5 text-[11px] font-semibold leading-none text-[#111111] shadow-[0_1px_0_rgba(255,255,255,0.7)_inset]"
                  >
                    <SlidersHorizontal size={15} />
                    Filters
                    {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                  </button>

                  <button
                    type="button"
                    onClick={() => openMobileFilterDrawer("Category")}
                    className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] border border-[#ece7de] bg-white px-3.5 text-[11px] font-medium leading-none text-[#374151]"
                  >
                    <LayoutGrid size={15} />
                    <span className="max-w-[112px] truncate">{selectedCategoryValues[0] || "Category"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openMobileFilterDrawer("Brand")}
                    className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] border border-[#ece7de] bg-white px-3.5 text-[11px] font-medium leading-none text-[#374151]"
                  >
                    <span className="max-w-[112px] truncate">{selectedBrandValues[0] || "Brand"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowMobileSort(true)}
                    className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] border border-[#ece7de] bg-white px-3.5 text-[11px] font-medium leading-none text-[#374151]"
                  >
                    <ArrowUpDown size={15} />
                    Price
                  </button>

                  {visibleFilterSections.some((section) => section.title === "Model") ? (
                    <button
                      type="button"
                      onClick={() => openMobileFilterDrawer("Model")}
                       className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] border border-[#ece7de] bg-white px-3.5 text-[11px] font-medium leading-none text-[#374151]"
                    >
                      <span className="max-w-[112px] truncate">{selectedModelValues[0] || "Model"}</span>
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="hidden flex-col gap-4 md:flex md:flex-row md:items-start md:justify-between">
                <h1 className="text-[19px] font-bold leading-tight text-[#000] md:text-[22px] xl:text-[24px]">
                  {heading}
                </h1>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start">
                  <button
                    type="button"
                    onClick={() => setShowMobileFilters(true)}
                    className="inline-flex h-[40px] items-center justify-center gap-2 rounded-[10px] border border-[#d7d7d7] bg-white px-3.5 text-[12px] font-semibold text-[#111111] transition hover:bg-[#fafafa] lg:hidden"
                  >
                    <SlidersHorizontal size={17} />
                    Filters
                    {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                  </button>

                  <label className="relative min-w-0 sm:min-w-[176px]">
                    <span className="mb-1 block text-[12px] text-[#777]">Sort By</span>
                    <select
                      aria-label="Sort products"
                      value={sortBy}
                      onChange={(event) => setSortBy(event.target.value)}
                      className="h-[40px] w-full appearance-none rounded-[8px] border border-[#d7d7d7] bg-white px-3.5 pr-9 text-[13px] font-medium text-[#111111] outline-none transition focus:border-[#111111]"
                    >
                      {SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute right-3 top-[31px] text-[#444444]"
                    />
                  </label>

                  <label className="relative min-w-0 sm:min-w-[176px]">
                    <span className="mb-1 block text-[12px] text-[#777]">Order</span>
                    <select
                      aria-label="Sort order"
                      value={sortOrder}
                      onChange={(event) => setSortOrder(event.target.value)}
                      className="h-[40px] w-full appearance-none rounded-[8px] border border-[#d7d7d7] bg-white px-3.5 pr-9 text-[13px] font-medium text-[#111111] outline-none transition focus:border-[#111111]"
                    >
                      {SORT_ORDER_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute right-3 top-[31px] text-[#444444]"
                    />
                  </label>

                  <button
                    type="button"
                    className="self-end text-[#888] transition hover:text-black sm:mt-4"
                    aria-label="Scroll to top"
                    onClick={() =>
                      window.scrollTo({ top: 0, behavior: "smooth" })
                    }
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 19V5" />
                      <path d="m5 12 7-7 7 7" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="mt-4 sm:mt-5">
                {paginatedProductsList.length > 0 ? (
                  <div className="grid grid-cols-2 gap-x-2.5 gap-y-3 md:block">
                    {paginatedProductsList.map((item) => (
                      <ProductRow
                        key={item.id}
                        item={item}
                        categorySlug={item.categorySlug || categorySlug || "products"}
                        parentProduct={item.parentProduct || currentProduct?.title || ""}
                        brandName={item.brandName || currentBrand?.name || "Brand"}
                        onAddToCart={handleAddToCart}
                        onAddToEnquiry={handleAddToEnquiry}
                        onAddToWishlist={handleAddToWishlist}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[14px] border border-[#e5e7eb] bg-[#fafafa] px-5 py-8 text-center text-[14px] font-medium text-[#475569]">
                    {activeFilterCount > 0
                      ? "No products matched the selected filters."
                      : isProductTypeListingFlow
                        ? "No products matched this product type."
                        : "No products matched this banner filter."}
                  </div>
                )}
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalResults}
                itemsPerPage={PRODUCTS_PER_PAGE}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {showMobileFilters ? (
        <div className="fixed inset-0 z-[90] bg-black/40 lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setShowMobileFilters(false)}
            className="absolute inset-0"
          />
          <div className="absolute inset-y-0 left-0 w-full max-w-[340px] bg-[#f8fafc] p-3.5 shadow-[0_18px_45px_rgba(15,23,42,0.22)] sm:max-w-[360px]">
            <div className="mb-3.5 flex items-center justify-between gap-3">
              <h2 className="text-[16px] font-semibold text-[#111827]">Filters</h2>
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500"
              >
                <X size={18} />
              </button>
            </div>
            <div className="h-[calc(100vh-88px)] overflow-y-auto pr-1 pb-3">
              {filterPanel}
            </div>
          </div>
        </div>
      ) : null}

      {showMobileSort ? (
        <div className="fixed inset-0 z-[95] bg-black/40 lg:hidden">
          <button
            type="button"
            aria-label="Close sort controls"
            onClick={() => setShowMobileSort(false)}
            className="absolute inset-0"
          />
          <div className="absolute inset-x-0 bottom-0 rounded-t-[20px] bg-white px-3.5 pb-5 pt-4.5 shadow-[0_-18px_45px_rgba(15,23,42,0.18)]">
            <div className="mx-auto mb-3.5 h-1.5 w-12 rounded-full bg-[#d6d3d1]" />

            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-[#111827]">Sort Products</h2>
                <p className="text-[11px] text-[#6b7280]">
                  Update the real listing order for these results.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileSort(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6b7280]">
                Sort By
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {SORT_OPTIONS.map((option) => {
                  const isActive = option.value === sortBy;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setSortBy(option.value)}
                      className={`flex min-h-[40px] items-center rounded-[12px] border px-2.5 py-2.5 text-left text-[12px] font-semibold leading-[1.2] transition ${
                        isActive
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[#e7e5e4] bg-[#fafaf9] text-[#1f2937]"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6b7280]">
                Order
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {SORT_ORDER_OPTIONS.map((option) => {
                  const isActive = option.value === sortOrder;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setSortOrder(option.value)}
                      className={`flex min-h-[40px] items-center rounded-[12px] border px-2.5 py-2.5 text-left text-[12px] font-semibold leading-[1.2] transition ${
                        isActive
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[#e7e5e4] bg-[#fafaf9] text-[#1f2937]"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMobileSort(false)}
              className="mt-5 h-10 w-full rounded-full bg-[#111111] text-[13px] font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      ) : null}

      <div className="fixed inset-x-0 bottom-0 z-[80] border-t border-[#d6d3d1] bg-[#111111] px-2 pb-[calc(env(safe-area-inset-bottom)+8px)] pt-1.5 shadow-[0_-10px_30px_rgba(15,23,42,0.18)] lg:hidden">
        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => setShowMobileSort(true)}
            className="flex min-h-[42px] flex-col items-center justify-center gap-1 rounded-[10px] px-2 py-1 text-center text-[9px] font-semibold uppercase tracking-[0.08em] text-white/95 transition hover:bg-white/10"
          >
            <ArrowUpDown size={16} />
            <span>Sort By</span>
          </button>

          <button
            type="button"
            onClick={() => openMobileFilterDrawer("Category")}
            className="flex min-h-[42px] flex-col items-center justify-center gap-1 rounded-[10px] px-2 py-1 text-center text-[9px] font-semibold uppercase tracking-[0.08em] text-white/95 transition hover:bg-white/10"
          >
            <LayoutGrid size={16} />
            <span>Category</span>
          </button>

          <button
            type="button"
            onClick={() => openMobileFilterDrawer(openFilter || "Brand")}
            className="flex min-h-[42px] flex-col items-center justify-center gap-1 rounded-[10px] px-2 py-1 text-center text-[9px] font-semibold uppercase tracking-[0.08em] text-white/95 transition hover:bg-white/10"
          >
            <SlidersHorizontal size={16} />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
          </button>
        </div>
        <div className="mt-1 text-center text-[9px] font-medium text-white/60">
          {currentSortLabel} • {sortOrder === "asc" ? "Ascending" : "Descending"}
        </div>
      </div>
    </section>
  );
}

