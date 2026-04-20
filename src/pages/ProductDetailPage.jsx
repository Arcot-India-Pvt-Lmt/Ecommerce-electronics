import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  addCartItem,
  addEnquiryItem,
  addWishlistItem,
  slugify,
} from "../data/appCore";
import { findRelatedProductByRoute } from "../data/catalog/catalogIndex";
import ProductTileCard from "../components/ProductTileCard";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Minus,
  Plus,
  PackageCheck,
  Truck,
  BadgeCheck,
  ShieldCheck,
} from "lucide-react";

const SPEC_DEFINITIONS = [
  ["currentRating", "Ampere/Current Rating"],
  ["noOfPoles", "No. Of Poles"],
  ["breakingCapacity", "Breaking Capacity Icu"],
  ["currentSettingType", "Current Setting Type"],
  ["motorRating", "Motor Rating"],
  ["inputVoltage", "Input Voltage"],
  ["noOfPhase", "No. Of Phase"],
  ["color", "Color"],
  ["mountingType", "Mounting Type"],
  ["series", "Series"],
  ["frequency", "Frequency"],
  ["material", "Material"],
  ["protectionType", "Protection Type"],
];

function formatPrice(value) {
  if (!value) return "";
  const text = String(value).trim();
  return text.startsWith("₹") ? text : `₹${text}`;
}

function extractNumber(value) {
  const num = Number(String(value || "").replace(/[^\d.]/g, ""));
  return Number.isFinite(num) ? num : 0;
}

function getFixedSpecValue(product, key) {
  return product?.specifications?.fixed?.[key] || "";
}

function extractSpec(product = {}) {
  const title = product?.title || "";
  const text = String(title);

  const ampMatch = text.match(/(?:^|[^a-z0-9])(\d+(\.\d+)?\s+A)\b/i);
  const poleMatch = text.match(/(\d+\s*Pole)/i);
  const kaMatch = text.match(/(?:^|[^a-z0-9])(\d+(\.\d+)?\s+kA)\b/i);

  let settingType = "";
  if (/Fixed/i.test(text)) settingType = "Fixed";
  else if (/Adjustable/i.test(text)) settingType = "Adjustable";

  return {
    currentRating: getFixedSpecValue(product, "currentRating") || (ampMatch ? ampMatch[1] : ""),
    noOfPoles: getFixedSpecValue(product, "noOfPoles") || (poleMatch ? poleMatch[1] : ""),
    breakingCapacity: getFixedSpecValue(product, "breakingCapacity") || (kaMatch ? kaMatch[1] : ""),
    currentSettingType:
      getFixedSpecValue(product, "currentSettingType") ||
      getFixedSpecValue(product, "protectionType") ||
      settingType,
    motorRating: getFixedSpecValue(product, "motorRating"),
    inputVoltage: getFixedSpecValue(product, "inputVoltage"),
    noOfPhase: getFixedSpecValue(product, "noOfPhase"),
    color: getFixedSpecValue(product, "color"),
    mountingType: getFixedSpecValue(product, "mountingType"),
    series: getFixedSpecValue(product, "series"),
    frequency: getFixedSpecValue(product, "frequency"),
    material: getFixedSpecValue(product, "material"),
    protectionType: getFixedSpecValue(product, "protectionType"),
  };
}

function cleanUrl(url = "") {
  return String(url).replace(/&amp;/g, "&").split("?")[0];
}

function toMainImage(url) {
  const base = cleanUrl(url);
  return `${base}?width=600&height=720&store=default&image-type=image`;
}

function toThumbImage(url) {
  const base = cleanUrl(url);
  return `${base}?width=88&height=110&store=default&image-type=thumbnail`;
}

function buildGallery(product) {
  const productImages = [];
  if (product?.image) productImages.push(product.image);
  if (Array.isArray(product?.gallery)) productImages.push(...product.gallery);
  if (Array.isArray(product?.images)) productImages.push(...product.images);

  const unique = [...new Set(productImages.filter(Boolean).map(cleanUrl))];

  return unique.slice(0, 6);
}

function buildPdfDownloadName(title = "") {
  const base = String(title || "product-pdf")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${base || "product-pdf"}.pdf`;
}

function displaySpecValue(value) {
  return value || "Not specified";
}

function getDocumentLabel(document, index) {
  return document?.label || document?.name || document?.type || `Document ${index + 1}`;
}

function getProductDocuments(product = {}) {
  const documents = Array.isArray(product?.documents)
    ? product.documents
        .filter((document) => document?.url)
        .map((document, index) => ({
          ...document,
          label: getDocumentLabel(document, index),
        }))
    : [];

  const directDocumentUrl =
    product?.pdfUrl || product?.pdf || product?.datasheetUrl || product?.datasheet || "";

  if (!directDocumentUrl || documents.some((document) => document.url === directDocumentUrl)) {
    return documents;
  }

  return [{ label: "Product PDF", url: directDocumentUrl }, ...documents];
}

function getProductIdentityValues(product = {}) {
  return [product.id, product.sku, product.slug, product.referenceNo, product.code, product.title]
    .filter(Boolean)
    .map((value) => slugify(value));
}

function isSameProduct(left, right) {
  const leftValues = new Set(getProductIdentityValues(left));
  return getProductIdentityValues(right).some((value) => leftValues.has(value));
}

function InfoRow({ label, value }) {
  if (!value) return null;

  return (
    <tr className="border-b border-[#e9edf3] last:border-b-0">
      <th className="w-[150px] bg-[#fafafa] px-3 py-3 text-left text-[11px] font-semibold text-[#1f2937] sm:w-[200px] sm:px-4 sm:text-[12px] md:w-[230px]">
        {label}
      </th>
      <td className="px-3 py-3 text-[11px] leading-[1.6] text-[#475569] sm:px-4 sm:text-[12px]">
        {value}
      </td>
    </tr>
  );
}

function ProductImageFallback() {
  return (
    <div className="flex h-full min-h-[150px] w-full flex-col items-center justify-center rounded-[12px] border border-dashed border-[#d1d5db] bg-white px-4 py-6 text-center">
      <PackageCheck size={20} className="text-[#94a3b8]" />
      <p className="mt-2.5 text-[13px] font-semibold text-[#64748b]">
        Product image unavailable
      </p>
      <p className="mt-1 text-[11px] leading-[1.45] text-[#94a3b8]">
        The catalog can still be used for specs, pricing, and documents.
      </p>
    </div>
  );
}

function SpecOptionControl({ label, value, iconSize = 16, onClick }) {
  return (
    <div>
      <label className="mb-1 block text-[10px] font-semibold text-[#111827] md:mb-1.5 md:text-[12px]">
        {label}
      </label>
      <button
        type="button"
        onClick={onClick}
        aria-label={`View all specifications for ${label}`}
        className="flex h-[38px] w-full items-center justify-between rounded-[10px] border border-[#d7dde5] bg-white px-3 text-left text-[11px] text-[#111827] shadow-sm transition hover:border-[#b8c4d6] hover:bg-[#fafafa] md:h-[42px] md:rounded-[11px] md:px-3.5 md:text-[12px]"
      >
        <span className="truncate">{displaySpecValue(value)}</span>
        <ChevronDown size={iconSize} className="shrink-0 text-[#64748b]" />
      </button>
    </div>
  );
}

function RelatedCard({ item, onClick }) {
  return (
    <ProductTileCard
      onClick={onClick}
      title={item?.title}
      image={item?.image}
      imageAlt={item?.title}
      price={item?.price ? formatPrice(item.price) : ""}
      oldPrice={item?.oldPrice ? formatPrice(item.oldPrice) : ""}
      savingsText={item?.save || ""}
      secondaryBadge={item?.discount || ""}
      eyebrow={item?.brandName || item?.subcategoryName || ""}
      meta={item?.sku || item?.referenceNo || item?.code || ""}
      imageWrapClassName="h-[150px]"
      titleClassName="text-[13px]"
      className="p-3.5"
    />
  );
}

export default function ProductDetailPage() {
  const navigate = useNavigate();
  const { categorySlug, relatedSlug } = useParams();
  const { state } = useLocation();

  const routeProductData = useMemo(
    () => findRelatedProductByRoute(categorySlug, relatedSlug),
    [categorySlug, relatedSlug]
  );
  const product = useMemo(
    () => state?.product || routeProductData.product || null,
    [routeProductData.product, state]
  );
  const parentProduct =
    state?.parentProduct || routeProductData.parentProduct || "";
  const brandName =
    state?.brandName || state?.brand?.name || routeProductData.brandName || "";
  const notFound = !product;

  const gallery = useMemo(() => buildGallery(product), [product]);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState("details");
  const [showSpecifications, setShowSpecifications] = useState(false);
  const [showProductPdf, setShowProductPdf] = useState(false);
  const hasGallery = gallery.length > 0;
  const hasMultipleImages = gallery.length > 1;
  const activeGalleryIndex = hasGallery
    ? Math.min(activeImage, gallery.length - 1)
    : 0;

  const thumbsRef = useRef(null);
  const specsRef = useRef(null);
  const pdfRef = useRef(null);

  useEffect(() => {
    const container = thumbsRef.current;
    if (!container) return;

    const activeThumb = container.querySelector(
      `[data-thumb-index="${activeGalleryIndex}"]`
    );

    if (activeThumb) {
      activeThumb.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeGalleryIndex]);

  const specs = useMemo(() => extractSpec(product), [product]);
  const specRows = useMemo(
    () => SPEC_DEFINITIONS.map(([key, label]) => [label, specs[key]]).filter(([, value]) => value),
    [specs]
  );
  const productDocuments = useMemo(() => getProductDocuments(product), [product]);
  const productPdfUrl = productDocuments[0]?.url || "";
  const productPdfDownloadName = useMemo(() => buildPdfDownloadName(product?.title), [product?.title]);

  const title =
    product?.title ||
    "Product";

  const code = product?.referenceNo || product?.code || "—";

  const basePriceText = product?.price || "";
  const price = formatPrice(basePriceText) || "Price on request";
  const numericPrice = extractNumber(basePriceText);

  const approxTax = numericPrice
    ? `₹${(numericPrice * 1.18).toFixed(2)}`
    : "Price on request";

  const gstValue = numericPrice
    ? `₹${(numericPrice * 0.18).toFixed(2)}`
    : "As applicable";

  const oldPrice = formatPrice(product?.oldPrice || "");
  const hasOldPrice = Boolean(oldPrice);
  const discount = product?.discount || "";
  const stock = "IN STOCK";
  const dispatchText = product?.dispatch || "From Yeshwanthpur Warehouse , Bangalore";

  const moreInfo = [
    ["Brand", brandName || "—"],
    ["Category", categorySlug?.replace(/-/g, " ") || "Product"],
    ["Parent Product", parentProduct || "—"],
    ["Related Product", relatedSlug?.replace(/-/g, " ") || "—"],
    ["Reference No", code],
    ...specRows,
    ["Discount", discount || "—"],
    ["Price", price],
    ["Old Price", oldPrice || "—"],
    ["Savings", product?.save || "—"],
    ["Badge", product?.badge || "—"],
  ];

  const keyFeatures = [
    brandName ? `${brandName} product` : null,
    ...specRows.slice(0, 5).map(([label, value]) => `${label}: ${value}`),
    product?.badge ? `${product.badge} tagged product` : null,
  ].filter(Boolean);
  const visibleKeyFeatures = keyFeatures.length
    ? keyFeatures
    : ["Structured specifications are not available for this product yet."];
  const detailIntro = [
    brandName,
    title,
    "is shown here using the selected product data. Pricing, discount, title, images, and derived specifications are based on the clicked product.",
  ]
    .filter(Boolean)
    .join(" ");

  const relatedProducts = useMemo(() => {
    const rawRelatedProducts = Array.isArray(product?.relatedProducts)
      ? product.relatedProducts
      : [];

    return rawRelatedProducts.filter((item) => !isSameProduct(product, item));
  }, [product]);
  if (notFound) {
    return (
      <section className="min-h-screen bg-[linear-gradient(180deg,#ffffff_0%,#fafafa_100%)] px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[960px] rounded-[18px] border border-[#e5e7eb] bg-white p-8 text-center shadow-sm">
          <h1 className="text-[26px] font-bold text-[#111827]">Product not found</h1>
          <p className="mt-3 text-[15px] text-[#475569]">
            This product link is no longer available or the URL is incomplete.
          </p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-6 inline-flex rounded-[12px] bg-[#111111] px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-[#000000]"
          >
            Go Back
          </button>
        </div>
      </section>
    );
  }

  const showPrevImage = () => {
    if (!hasMultipleImages) return;
    setActiveImage((prev) => {
      const safePrevious = Math.min(prev, gallery.length - 1);
      return safePrevious === 0 ? gallery.length - 1 : safePrevious - 1;
    });
  };

  const showNextImage = () => {
    if (!hasMultipleImages) return;
    setActiveImage((prev) => (Math.min(prev, gallery.length - 1) + 1) % gallery.length);
  };

  const scrollThumbsLeft = () => {
    thumbsRef.current?.scrollBy({ left: -220, behavior: "smooth" });
  };

  const scrollThumbsRight = () => {
    thumbsRef.current?.scrollBy({ left: 220, behavior: "smooth" });
  };

  const handleViewAllSpecifications = () => {
    setShowSpecifications((prev) => {
      const next = !prev;

      if (next) {
        setActiveTab("details");

        setTimeout(() => {
          specsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      }

      return next;
    });
  };

  const handleOpenSpecifications = () => {
    setShowSpecifications(true);
    setActiveTab("details");

    setTimeout(() => {
      specsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  };

  const handleToggleProductPdf = () => {
    setShowProductPdf((prev) => {
      const next = !prev;

      if (next) {
        setTimeout(() => {
          pdfRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      }

      return next;
    });
  };

  const handleAddToCart = () => {
    const payload = {
      product,
      qty,
      brandName,
      parentProduct,
      categorySlug,
    };

    addCartItem(payload);
  };

  const handleAddToEnquiry = () => {
    const payload = {
      product,
      qty,
      brandName,
      parentProduct,
      categorySlug,
      relatedSlug,
    };

    addEnquiryItem(payload);
  };

  const handleAddToWishlist = () => {
    addWishlistItem({
      product,
      brandName,
      parentProduct,
      categorySlug,
      relatedSlug,
    });
  };

  const handleRelatedProductClick = (item) => {
    if (!item) return;

    const nextCategorySlug = item.categorySlug || categorySlug || slugify(routeProductData.categoryName || "");
    const nextRelatedSlug = item.slug || slugify(item.title || "");

    if (!nextCategorySlug || !nextRelatedSlug) return;

    setActiveImage(0);
    setShowSpecifications(false);
    setShowProductPdf(false);
    setActiveTab("details");

    navigate(`/slider-inner/${nextCategorySlug}/${nextRelatedSlug}`, {
      state: {
        product: item,
        parentProduct: item.productFamilyName || parentProduct,
        brandName: item.brandName || brandName,
      },
    });
  };

  return (
    <section className="min-h-screen bg-[linear-gradient(180deg,#ffffff_0%,#fafafa_100%)] px-3 py-3 sm:px-4 sm:py-4 lg:px-5 lg:py-5">
      <div className="page-shell">
        <div className="space-y-3.5 md:hidden">
          <div className="rounded-[16px] border border-[#e8edf3] bg-white p-2.5 shadow-[0_10px_32px_rgba(15,23,42,0.05)]">
            <div className="relative overflow-hidden rounded-[14px] border border-[#e5e7eb] bg-[linear-gradient(180deg,#fafafa_0%,#f8f8f8_100%)]">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-[linear-gradient(180deg,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0)_100%)]" />
              <div className="relative flex h-[190px] items-center justify-center overflow-hidden rounded-[14px]">
                {hasGallery ? (
                  <img
                    src={toMainImage(gallery[activeGalleryIndex])}
                    alt={title}
                    className="max-h-[190px] w-auto max-w-full object-contain transition-all duration-200"
                  />
                ) : (
                  <ProductImageFallback />
                )}

                {hasMultipleImages ? (
                  <button
                    type="button"
                    onClick={showPrevImage}
                    className="absolute left-2.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#e5e7eb] bg-white/95 text-[#6b7280] shadow-sm"
                  >
                    <ChevronLeft size={18} />
                  </button>
                ) : null}

                {hasMultipleImages ? (
                  <button
                    type="button"
                    onClick={showNextImage}
                    className="absolute right-2.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#e5e7eb] bg-white/95 text-[#6b7280] shadow-sm"
                  >
                    <ChevronRight size={18} />
                  </button>
                ) : null}
              </div>
            </div>

            {hasMultipleImages ? (
              <div className="mt-3.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={scrollThumbsLeft}
                  className="shrink-0 text-[#9ca3af]"
                >
                  <ChevronLeft size={24} />
                </button>

                <div
                  ref={thumbsRef}
                  className="flex flex-1 items-center gap-2.5 overflow-x-auto pb-1.5 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {gallery.map((img, index) => (
                    <button
                      key={`${img}-${index}`}
                      data-thumb-index={index}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      className={`relative h-[62px] min-w-[54px] shrink-0 overflow-hidden rounded-[11px] border bg-[#f7f7f7] p-1 transition-all duration-200 ${
                        activeGalleryIndex === index
                          ? "border-[#111111] ring-2 ring-[#111111]"
                          : "border-[#ebebeb]"
                      }`}
                    >
                      <img
                        src={toThumbImage(img)}
                        alt={`thumb-${index}`}
                        className="h-full w-full rounded-[9px] object-cover"
                      />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={scrollThumbsRight}
                  className="shrink-0 text-[#9ca3af]"
                >
                  <ChevronRight size={24} />
                </button>
              </div>
            ) : null}

            <div className="mt-3.5 rounded-[14px] border border-[#e8edf3] bg-[linear-gradient(180deg,#fbfbfc_0%,#f4f6f9_100%)] p-3.5 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
              <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f3f4f6] px-2.5 py-0.5 text-[10px] font-semibold text-[#111111]">
                  <BadgeCheck size={13} />
                  Genuine Product
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f3f4f6] px-2.5 py-0.5 text-[10px] font-semibold text-[#111111]">
                  <ShieldCheck size={13} />
                  Secure Purchase
                </span>
              </div>

              <h1 className="break-words text-[15px] font-semibold leading-[1.3] text-[#111827]">
                {title}
              </h1>
              <div className="mt-1 text-[12px] font-semibold text-[#374151]">{code}</div>

              <div className="mt-3.5 text-[12px] font-semibold text-[#6b7280]">
                {approxTax} Incl. of Taxes
              </div>

              <div className="mt-1.5 flex flex-wrap items-end gap-x-2 gap-y-1">
                <span className="text-[19px] font-bold leading-none text-[#111111]">
                  {price}
                </span>
                <span className="text-[12px] font-semibold text-[#1f2147]">
                  Each + GST {gstValue}
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-[12px]">
                {hasOldPrice ? (
                  <span className="font-semibold text-[#8b8b8b] line-through">{oldPrice}</span>
                ) : null}
                {hasOldPrice && discount ? <span className="text-[#8b8b8b]">|</span> : null}
                {discount ? (
                  <span className="font-semibold text-[#111111]">{discount} Off</span>
                ) : null}
                {!hasOldPrice && !discount ? (
                  <span className="font-semibold text-[#6b7280]">Best available price</span>
                ) : null}
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-[13px] font-bold text-[#374151]">
                <PackageCheck size={18} />
                <span>{stock}</span>
              </div>

              <div className="mt-3.5 flex items-center gap-2.5">
                <span className="text-[13px] font-semibold text-[#111111]">Quantity :</span>

                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-white"
                >
                  <Minus size={16} />
                </button>

                <div className="flex h-8 w-[56px] items-center justify-center rounded-[8px] border border-[#d1d5db] bg-white text-[14px] text-[#111827]">
                  {qty}
                </div>

                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-white"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="mt-3.5 h-[42px] w-full rounded-[11px] bg-[linear-gradient(135deg,#111111_0%,#183d72_100%)] text-[14px] font-semibold text-white shadow-[0_10px_20px_rgba(31,77,143,0.22)]"
              >
                Add to Cart
              </button>

              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleAddToEnquiry}
                  className="inline-flex h-[38px] items-center justify-center rounded-[11px] border border-[#374151] bg-white px-2.5 text-[12px] font-semibold text-[#0f172a] shadow-sm"
                >
                  Add To Enquiry
                </button>

                <button
                  type="button"
                  onClick={handleAddToWishlist}
                  className="inline-flex h-[38px] items-center justify-center rounded-[11px] border border-[#d1d5db] bg-[#f8fafc] px-2.5 text-[12px] font-semibold text-[#374151]"
                >
                  Save To Wishlist
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-[16px] border border-[#e8edf3] bg-white p-2.5 shadow-[0_10px_32px_rgba(15,23,42,0.05)]">
              <h2 className="text-[13px] font-bold text-[#111827]">Configuration</h2>
              <div className="mt-2.5 space-y-2.5">
                <SpecOptionControl
                  label="Ampere/Current Rating"
                  value={specs.currentRating}
                  onClick={handleOpenSpecifications}
                />

                <SpecOptionControl
                  label="No. Of Poles"
                  value={specs.noOfPoles}
                  onClick={handleOpenSpecifications}
                />

                <SpecOptionControl
                  label="Breaking Capacity"
                  value={specs.breakingCapacity}
                  onClick={handleOpenSpecifications}
                />

                <SpecOptionControl
                  label="Setting Type"
                  value={specs.currentSettingType}
                  onClick={handleOpenSpecifications}
                />
              </div>

              <button
                type="button"
                onClick={handleViewAllSpecifications}
                className="mt-2.5 inline-flex h-[36px] w-full items-center justify-center rounded-[10px] border border-[#d7dde5] px-2.5 text-[11px] font-semibold text-[#111111]"
              >
                View All Specifications
              </button>

              <button
                type="button"
                onClick={handleToggleProductPdf}
                className="mt-2 inline-flex h-[36px] w-full items-center justify-center rounded-[10px] border border-[#d7dde5] px-2.5 text-[11px] font-semibold text-[#111111]"
              >
                Product Documents
              </button>
            </div>

            <div className="rounded-[16px] border border-[#e8edf3] bg-white p-2.5 shadow-[0_10px_32px_rgba(15,23,42,0.05)]">
              <h2 className="text-[13px] font-bold text-[#111827]">Delivery & Location</h2>

              <div className="mt-2.5 space-y-2.5">
                <div className="rounded-[11px] border border-[#374151] bg-white p-2.5 shadow-sm">
                  <div className="flex items-start gap-2">
                    <Truck size={16} className="mt-0.5 text-[#374151]" />
                    <div>
                      <h4 className="text-[11px] font-semibold text-[#111827]">
                        Dispatch by Today
                      </h4>
                      <p className="mt-1 text-[10px] leading-[1.4] text-[#374151]">
                        {dispatchText}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[11px] border border-[#d1d5db] bg-white p-2.5 shadow-sm">
                  <div className="flex items-start gap-2">
                    <PackageCheck size={16} className="mt-0.5 text-[#64748b]" />
                    <div>
                      <h4 className="text-[11px] font-semibold text-[#111827]">
                        Delivery
                      </h4>
                      <p className="mt-1 text-[10px] leading-[1.4] text-[#374151]">
                        Click for Delivery Timeline
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[11px] border border-[#d1d5db] bg-[#f8fafc] p-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                    Location
                  </p>
                  <div className="mt-1 text-[12px] font-semibold text-[#111827]">
                    Mylavaram, 521228
                  </div>
                  <button
                    type="button"
                    className="mt-1.5 text-[11px] font-medium text-[#111111] underline"
                  >
                    Change
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3.5">
            <div className="rounded-[16px] border border-[#e5e7eb] bg-white p-3.5 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[16px] font-bold text-[#111827]">Product Information</h2>
                <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                  Details
                </span>
              </div>

              {showSpecifications ? (
                <div ref={specsRef} className="mt-3.5">
                  <div className="overflow-hidden rounded-[14px] border border-[#e5e7eb] bg-white">
                    <div className="border-b border-[#e5e7eb] bg-[#fafafa] px-3.5 py-2.5 text-[13px] font-semibold text-[#111827]">
                      More Information
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <tbody>
                          {moreInfo.map(([label, value]) => (
                            <InfoRow key={label} label={label} value={value} />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="mt-3.5 overflow-hidden rounded-[14px] border border-[#e5e7eb] bg-white">
                    <div className="flex border-b border-[#e5e7eb]">
                      <button
                        type="button"
                        onClick={() => setActiveTab("details")}
                        className={`flex-1 px-3.5 py-2.5 text-[12px] font-medium ${
                          activeTab === "details"
                            ? "bg-white text-[#111827]"
                            : "bg-[#f8f8f8] text-[#64748b]"
                        }`}
                      >
                        Product Details
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("features")}
                        className={`flex-1 border-l border-[#e5e7eb] px-3.5 py-2.5 text-[12px] font-medium ${
                          activeTab === "features"
                            ? "bg-white text-[#111827]"
                            : "bg-[#f8f8f8] text-[#64748b]"
                        }`}
                      >
                        Key Features
                      </button>
                    </div>

                    {activeTab === "details" ? (
                      <div className="px-3.5 py-3.5">
                        <p className="text-[12px] leading-[1.7] text-[#374151]">
                          {detailIntro}
                        </p>
                      </div>
                    ) : (
                      <div className="px-3.5 py-3.5">
                        <ul className="list-disc space-y-1.5 pl-5 text-[12px] text-[#374151]">
                          {visibleKeyFeatures.map((feature) => (
                            <li key={feature}>{feature}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ) : null}

              {showProductPdf ? (
                <div ref={pdfRef} className={showSpecifications ? "mt-3.5" : "mt-3.5"}>
                  <div className="overflow-hidden rounded-[14px] border border-[#e5e7eb] bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#e5e7eb] px-3.5 py-2.5">
                      <h3 className="text-[14px] font-bold text-[#111827]">Product Documents</h3>

                      {productPdfUrl ? (
                        <a
                          href={productPdfUrl}
                          download={productPdfDownloadName}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-[34px] items-center justify-center rounded-[9px] border border-[#111111] px-2.5 text-[11px] font-semibold text-[#111111]"
                        >
                          Download PDF
                        </a>
                      ) : null}
                    </div>

                    {productPdfUrl ? (
                      <>
                        <iframe
                          id="product-pdf-panel"
                          title="product-pdf"
                          src={productPdfUrl}
                          className="h-[260px] w-full"
                        />
                        {productDocuments.length > 1 ? (
                          <div className="border-t border-[#e5e7eb] px-3.5 py-2.5">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                              Available documents
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {productDocuments.map((document) => (
                                <a
                                  key={`${document.label}-${document.url}`}
                                  href={document.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="rounded-full border border-[#d7dde5] px-2.5 py-1 text-[11px] font-semibold text-[#111111]"
                                >
                                  {document.label}
                                </a>
                              ))}
                            </div>
                          </div>
                        ) : null}
                      </>
                    ) : (
                      <div id="product-pdf-panel" className="px-3.5 py-6 text-[12px] text-[#64748b]">
                        Datasheet or manual links are not available for this product yet.
                      </div>
                    )}
                  </div>
                </div>
              ) : null}

              {!showSpecifications && !showProductPdf ? (
                <p className="mt-3.5 text-[12px] leading-[1.65] text-[#64748b]">
                  Use the configuration buttons above to view full specifications or open
                  the product PDF.
                </p>
              ) : null}
            </div>
          </div>

          {relatedProducts.length > 0 ? (
            <div className="rounded-[16px] border border-[#e5e7eb] bg-white p-3.5 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
              <h2 className="text-[16px] font-bold text-[#111827]">
                Regularly Bought Together
              </h2>

              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                  {relatedProducts.map((item, index) => (
                  <RelatedCard
                    key={`${item?.id || item?.sku || item?.title}-${index}`}
                    item={item}
                    onClick={() => handleRelatedProductClick(item)}
                  />
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-[16px] border border-[#e5e7eb] bg-white p-3.5 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
            <h2 className="text-[16px] font-bold text-[#111827]">Why Choose Us</h2>
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-[12px] border border-[#e5e7eb] bg-[#fafafa] p-2.5">
                <BadgeCheck size={18} className="text-[#111111]" />
                <p className="mt-2.5 text-[12px] font-semibold text-[#111827]">Genuine Products</p>
                <p className="mt-1 text-[10px] leading-[1.45] text-[#64748b]">
                  Trusted inventory with accurate product data.
                </p>
              </div>
              <div className="rounded-[12px] border border-[#e5e7eb] bg-[#fafafa] p-2.5">
                <Truck size={18} className="text-[#111111]" />
                <p className="mt-2.5 text-[12px] font-semibold text-[#111827]">Fast Dispatch</p>
                <p className="mt-1 text-[10px] leading-[1.45] text-[#64748b]">
                  Delivery guidance and dispatch support in one place.
                </p>
              </div>
              <div className="rounded-[12px] border border-[#e5e7eb] bg-[#fafafa] p-2.5">
                <ShieldCheck size={18} className="text-[#111111]" />
                <p className="mt-2.5 text-[12px] font-semibold text-[#111827]">Secure Orders</p>
                <p className="mt-1 text-[10px] leading-[1.45] text-[#64748b]">
                  Safe cart, enquiry, and wishlist actions.
                </p>
              </div>
              <div className="rounded-[12px] border border-[#e5e7eb] bg-[#fafafa] p-2.5">
                <PackageCheck size={18} className="text-[#111111]" />
                <p className="mt-2.5 text-[12px] font-semibold text-[#111827]">Clear Specs</p>
                <p className="mt-1 text-[10px] leading-[1.45] text-[#64748b]">
                  Easy access to specifications and technical PDFs.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden md:block">
        <div className="grid grid-cols-12 gap-3.5 lg:gap-4">
          <div className="col-span-12 xl:col-span-7 2xl:col-span-8">
            <div className="grid grid-cols-12 gap-3.5 lg:gap-5">
              <div className="col-span-12 lg:col-span-5">
                <div className="rounded-[16px] border border-[#e8edf3] bg-white p-2.5 shadow-[0_10px_32px_rgba(15,23,42,0.05)]">
                  <div className="relative overflow-hidden rounded-[14px] border border-[#e5e7eb] bg-[linear-gradient(180deg,#fafafa_0%,#f8f8f8_100%)]">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-[linear-gradient(180deg,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0)_100%)]" />
                    <div className="relative flex h-[180px] items-center justify-center overflow-hidden rounded-[14px] sm:h-[220px] lg:h-[250px] xl:h-[270px]">
                      {hasGallery ? (
                        <img
                          src={toMainImage(gallery[activeGalleryIndex])}
                          alt={title}
                          className="max-h-[180px] w-auto max-w-full object-contain transition-all duration-200 sm:max-h-[230px] lg:max-h-[280px] xl:max-h-[300px]"
                        />
                      ) : (
                        <ProductImageFallback />
                      )}

                      {hasMultipleImages ? (
                        <button
                          type="button"
                          onClick={showPrevImage}
                          className="absolute left-2.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#e5e7eb] bg-white/95 text-[#6b7280] shadow-sm transition hover:bg-white"
                        >
                          <ChevronLeft size={18} />
                        </button>
                      ) : null}

                      {hasMultipleImages ? (
                        <button
                          type="button"
                          onClick={showNextImage}
                          className="absolute right-2.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#e5e7eb] bg-white/95 text-[#6b7280] shadow-sm transition hover:bg-white"
                        >
                          <ChevronRight size={18} />
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {hasMultipleImages ? (
                    <div className="mt-4 flex items-center gap-1.5 sm:gap-2.5">
                      <button
                        type="button"
                        onClick={scrollThumbsLeft}
                        className="shrink-0 text-[#9ca3af] transition hover:text-[#475569]"
                      >
                        <ChevronLeft size={28} />
                      </button>

                      <div
                        ref={thumbsRef}
                        className="flex flex-1 items-center gap-3 overflow-x-auto scroll-smooth pb-1.5"
                        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                      >
                        {gallery.map((img, index) => (
                          <button
                            key={`${img}-${index}`}
                            data-thumb-index={index}
                            type="button"
                            onClick={() => setActiveImage(index)}
                            onMouseEnter={() => setActiveImage(index)}
                            className={`relative h-[72px] min-w-[58px] shrink-0 overflow-hidden rounded-[12px] border bg-[#f7f7f7] p-1 transition-all duration-200 sm:h-[94px] sm:min-w-[74px] ${
                              activeGalleryIndex === index
                                ? "border-[#111111] ring-2 ring-[#111111]"
                                : "border-[#ebebeb] hover:border-[#b8c4d6]"
                            }`}
                          >
                            <img
                              src={toThumbImage(img)}
                              alt={`thumb-${index}`}
                              className="h-full w-full rounded-[9px] object-cover"
                            />
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={scrollThumbsRight}
                        className="shrink-0 text-[#9ca3af] transition hover:text-[#475569]"
                      >
                        <ChevronRight size={28} />
                      </button>
                    </div>
                  ) : null}

                  <button
                    type="button"
                    onClick={handleAddToEnquiry}
                    className="mt-4 h-[40px] w-full rounded-[11px] border border-[#374151] bg-white text-[13px] font-semibold text-[#0f172a] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#f8fdff] hover:shadow-md"
                  >
                    Add To Enquiry
                  </button>

                  <button
                    type="button"
                    onClick={handleAddToWishlist}
                    className="mt-2.5 h-[38px] w-full rounded-[11px] border border-[#d1d5db] bg-[#f8fafc] text-[13px] font-semibold text-[#374151] transition hover:bg-white"
                  >
                    Save To Wishlist
                  </button>
                </div>
              </div>

              <div className="col-span-12 lg:col-span-7">
                <div className="rounded-[16px] border border-[#e8edf3] bg-white p-3.5 shadow-[0_10px_32px_rgba(15,23,42,0.05)]">
                  <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#f3f4f6] px-2.5 py-0.5 text-[11px] font-semibold text-[#111111]">
                      <BadgeCheck size={14} />
                      Genuine Product
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#f3f4f6] px-2.5 py-0.5 text-[11px] font-semibold text-[#111111]">
                      <ShieldCheck size={14} />
                      Secure Purchase
                    </span>
                  </div>

                  <h1 className="break-words text-[15px] font-semibold leading-[1.28] text-[#111827] md:text-[16px]">
                    {title}
                  </h1>

                  <div className="mt-1 text-[12px] font-semibold text-[#374151]">
                    {code}
                  </div>

                  <div className="mt-3.5 rounded-[13px] border border-[#dfe5ec] bg-[linear-gradient(180deg,#ffffff_0%,#fbfcfe_100%)] p-3.5">
                    <div className="space-y-3">
                      <SpecOptionControl
                        label="Ampere/Current Rating"
                        value={specs.currentRating}
                        iconSize={18}
                        onClick={handleOpenSpecifications}
                      />

                      <SpecOptionControl
                        label="No. Of Poles"
                        value={specs.noOfPoles}
                        iconSize={18}
                        onClick={handleOpenSpecifications}
                      />

                      <SpecOptionControl
                        label="Breaking Capacity Icu"
                        value={specs.breakingCapacity}
                        iconSize={18}
                        onClick={handleOpenSpecifications}
                      />

                      <SpecOptionControl
                        label="Current Setting Type"
                        value={specs.currentSettingType}
                        iconSize={18}
                        onClick={handleOpenSpecifications}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleViewAllSpecifications}
                      className="mt-3.5 inline-flex h-[38px] items-center justify-center rounded-[10px] border border-[#d7dde5] px-3.5 text-[12px] font-semibold text-[#111111] transition hover:bg-[#fafafa]"
                    >
                      View All Specifications
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleProductPdf}
                      className="mt-2.5 inline-flex h-[38px] items-center justify-center rounded-[10px] border border-[#d7dde5] px-3.5 text-[12px] font-semibold text-[#111111] transition hover:bg-[#fafafa]"
                    >
                      Product Documents
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 xl:col-span-5 2xl:col-span-4">
            <div className="rounded-[16px] border border-[#e8edf3] bg-[linear-gradient(180deg,#fbfbfc_0%,#f4f6f9_100%)] p-3.5 shadow-[0_10px_32px_rgba(15,23,42,0.06)]">
              <div className="text-[13px] font-semibold text-[#6b7280]">
                {approxTax} Incl. of Taxes
              </div>

              <div className="mt-2 flex flex-wrap items-end gap-x-2 gap-y-1">
                <span className="text-[19px] font-bold leading-none text-[#111111] lg:text-[20px]">
                  {price}
                </span>
                <span className="text-[12px] font-semibold text-[#1f2147]">
                  Each + GST {gstValue}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-[13px]">
                {hasOldPrice ? (
                  <span className="font-semibold text-[#8b8b8b] line-through">
                    {oldPrice}
                  </span>
                ) : null}
                {hasOldPrice && discount ? <span className="text-[#8b8b8b]">|</span> : null}
                {discount ? (
                  <span className="font-semibold text-[#111111]">
                    {discount} Off
                  </span>
                ) : null}
                {!hasOldPrice && !discount ? (
                  <span className="font-semibold text-[#6b7280]">Best available price</span>
                ) : null}
              </div>

              <div className="mt-4 flex items-center gap-2 text-[13px] font-bold text-[#374151]">
                <PackageCheck size={18} />
                <span>{stock}</span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-[11px] border border-[#374151] bg-white p-3 shadow-sm">
                  <div className="flex items-start gap-2">
                    <Truck size={16} className="mt-0.5 text-[#374151]" />
                    <div>
                      <h4 className="text-[12px] font-semibold text-[#111827]">
                        Dispatch by Today
                      </h4>
                      <p className="mt-1 text-[11px] leading-[1.4] text-[#374151]">
                        {dispatchText}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[11px] border border-[#d1d5db] bg-white p-3 shadow-sm">
                  <div className="flex items-start gap-2">
                    <PackageCheck size={16} className="mt-0.5 text-[#64748b]" />
                    <div>
                      <h4 className="text-[12px] font-semibold text-[#111827]">
                        Delivery
                      </h4>
                      <p className="mt-1 text-[11px] leading-[1.4] text-[#374151]">
                        Click for Delivery Timeline
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-[13px] font-semibold text-[#111827]">
                <span>Mylavaram, 521228</span>
                <button
                  type="button"
                  className="font-medium text-[#111111] underline"
                >
                  Change
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <span className="text-[13px] font-semibold text-[#111111]">
                  Quantity :
                </span>

                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-white transition hover:bg-[#183d72]"
                >
                  <Minus size={16} />
                </button>

                <div className="flex h-8 w-[58px] items-center justify-center rounded-[8px] border border-[#d1d5db] bg-white text-[14px] text-[#111827]">
                  {qty}
                </div>

                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-white transition hover:bg-[#183d72]"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="mt-4 h-[42px] w-full rounded-[11px] bg-[linear-gradient(135deg,#111111_0%,#183d72_100%)] text-[14px] font-semibold text-white shadow-[0_10px_20px_rgba(31,77,143,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_24px_rgba(31,77,143,0.26)]"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>

        {showSpecifications && (
          <div ref={specsRef} className="mt-8">
            <h2 className="text-[19px] font-bold text-[#111827]">
              About this product
            </h2>

            <div className="mt-4 overflow-hidden rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
              <div className="border-b border-[#e5e7eb] bg-[#fafafa] px-4 py-3 text-[14px] font-semibold text-[#111827]">
                More Information
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <tbody>
                    {moreInfo.map(([label, value]) => (
                      <InfoRow key={label} label={label} value={value} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-8 overflow-hidden rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
              <div className="flex flex-wrap border-b border-[#e5e7eb]">
                <button
                  type="button"
                  onClick={() => setActiveTab("details")}
                  className={`border-r border-[#e5e7eb] px-5 py-3 text-[13px] font-medium ${
                    activeTab === "details"
                      ? "bg-white text-[#111827]"
                      : "bg-[#f8f8f8] text-[#64748b]"
                  }`}
                >
                  Product Details
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("features")}
                  className={`px-5 py-3 text-[13px] font-medium ${
                    activeTab === "features"
                      ? "bg-white text-[#111827]"
                      : "bg-[#f8f8f8] text-[#64748b]"
                  }`}
                >
                  Key Features
                </button>
              </div>

              {activeTab === "details" ? (
                <div className="px-5 py-5">
                  <p className="text-[13px] leading-[1.75] text-[#374151]">
                    {detailIntro}
                  </p>
                </div>
              ) : (
                <div className="px-5 py-5">
                  <ul className="list-disc space-y-2.5 pl-5 text-[13px] text-[#374151]">
                    {visibleKeyFeatures.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {showProductPdf ? (
          <div ref={pdfRef} className="mt-10">
            <div className="overflow-hidden rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#e5e7eb] px-4 py-3">
                <h2 className="text-[18px] font-bold text-[#111827] sm:text-[19px]">
                  Product Documents
                </h2>

                {productPdfUrl ? (
                  <a
                    href={productPdfUrl}
                    download={productPdfDownloadName}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-[36px] items-center justify-center rounded-[10px] border border-[#111111] px-3.5 text-[12px] font-semibold text-[#111111] transition hover:bg-[#fafafa]"
                  >
                    Download PDF
                  </a>
                ) : null}
              </div>

              {productPdfUrl ? (
                <>
                  <iframe
                    id="product-pdf-panel"
                    title="product-pdf"
                    src={productPdfUrl}
                    className="h-[280px] w-full sm:h-[360px] lg:h-[420px]"
                  />
                  {productDocuments.length > 1 ? (
                    <div className="border-t border-[#e5e7eb] px-4 py-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                        Available documents
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {productDocuments.map((document) => (
                          <a
                            key={`${document.label}-${document.url}`}
                            href={document.url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-[#d7dde5] px-2.5 py-1 text-[12px] font-semibold text-[#111111] transition hover:bg-[#fafafa]"
                          >
                            {document.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </>
              ) : (
                <div id="product-pdf-panel" className="px-5 py-8 text-[13px] text-[#64748b]">
                  Datasheet or manual links are not available for this product yet.
                </div>
              )}
            </div>
          </div>
        ) : null}

        {relatedProducts.length > 0 && (
          <div className="mt-10">
            <h2 className="text-[19px] font-bold text-[#111827]">
              Regularly Bought Together
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-2 md:gap-4 xl:grid-cols-4">
              {relatedProducts.map((item, index) => (
                <RelatedCard
                  key={`${item?.id || item?.sku || item?.title}-${index}`}
                  item={item}
                  onClick={() => handleRelatedProductClick(item)}
                />
              ))}
            </div>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}



