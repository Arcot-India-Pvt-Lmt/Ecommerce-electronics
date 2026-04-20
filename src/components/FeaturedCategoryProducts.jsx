import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCatalogCategoryProducts } from "../data/catalog/catalogIndex";
import { slugify } from "../data/appCore";
import ProductTileCard from "./ProductTileCard";
import { normalizePromoText } from "./productCardUtils";
function RelatedProductsSection({ products, onProductClick }) {
  const sliderRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;

    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;

    el.scrollTo({ left: 0, behavior: "auto" });
    updateScrollState();

    el.addEventListener("scroll", updateScrollState);
    window.addEventListener("resize", updateScrollState);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [products, updateScrollState]);

  const scrollByCards = (direction) => {
    const el = sliderRef.current;
    if (!el) return;

    const amount = el.clientWidth * 0.9;
    el.scrollBy({
      left: direction === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

  if (!products.length) return null;

  return (
    <section className="mt-5 sm:mt-6">
      <div className="relative">
        <div
          ref={sliderRef}
          className="overflow-x-auto overflow-y-hidden pb-2 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="flex flex-nowrap gap-3 pr-3 sm:gap-4 sm:pr-4">
            {products.map((item, index) => (
              <div
                key={`${item.title}-${index}`}
                className="min-w-0 shrink-0 basis-[calc((100%-12px)/2)] snap-start sm:basis-[calc((100%-32px)/3)] lg:basis-[calc((100%-48px)/4)] xl:basis-[calc((100%-64px)/5)]"
              >
                <ProductTileCard
                  onClick={() => onProductClick(item)}
                  title={item.title}
                  image={item.image}
                  imageAlt={item.title}
                  price={item.price}
                  oldPrice={item.oldPrice}
                  savingsText={item.save}
                  primaryBadge={item.badge}
                  secondaryBadge={item.discount}
                  imageWrapClassName="h-[118px] sm:h-[148px]"
                  titleClassName="text-[12px] sm:text-[13px]"
                />
              </div>
            ))}
          </div>
        </div>

        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollByCards("left")}
            className="absolute left-1 top-1/2 z-20 hidden h-[42px] w-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#4b5563] shadow-lg transition hover:bg-white hover:text-black md:flex"
          >
            <ChevronLeft size={20} />
          </button>
        )}

        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollByCards("right")}
            className="absolute right-1 top-1/2 z-20 hidden h-[42px] w-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#4b5563] shadow-lg transition hover:bg-white hover:text-black md:flex"
          >
            <ChevronRight size={20} />
          </button>
        )}
      </div>
    </section>
  );
}

function ProductCard({ product, isActive, onSelectCard, onRedirect }) {
  const [brandIndex, setBrandIndex] = useState(0);

  const brands = Array.isArray(product.brands) ? product.brands : [];
  const currentBrand = brands[brandIndex] || {};
  const discountLabel = normalizePromoText(product.discount);


  const handleCardClick = () => {
    onSelectCard(
      product.title,
      currentBrand.name || "",
      currentBrand.relatedProducts || []
    );

    onRedirect(product, currentBrand);
  };

  const prevBrand = (e) => {
    e.stopPropagation();
    if (!brands.length) return;

    const nextIndex = brandIndex === 0 ? brands.length - 1 : brandIndex - 1;
    const nextBrandData = brands[nextIndex] || {};

    setBrandIndex(nextIndex);

    onSelectCard(
      product.title,
      nextBrandData.name || "",
      nextBrandData.relatedProducts || []
    );
  };

  const nextBrand = (e) => {
    e.stopPropagation();
    if (!brands.length) return;

    const nextIndex = brandIndex === brands.length - 1 ? 0 : brandIndex + 1;
    const nextBrandData = brands[nextIndex] || {};

    setBrandIndex(nextIndex);

    onSelectCard(
      product.title,
      nextBrandData.name || "",
      nextBrandData.relatedProducts || []
    );
  };

  return (
    <div
      onClick={handleCardClick}
      className={`group cursor-pointer rounded-[12px] border p-3 transition hover:shadow-md sm:p-3.5 xl:p-3 ${
        isActive
          ? "border-[#111111] bg-white ring-2 ring-[#e5e7eb]"
          : "border-[#d8e1ea] bg-white hover:border-[#111111]"
      }`}
    >
      <div className="relative flex h-[118px] items-center justify-center sm:h-[148px] xl:h-[132px]">
        {discountLabel ? (
          <div className="absolute right-0 top-0 max-w-[88px] truncate rounded-full bg-[#111111] px-2 py-1 text-[9px] font-semibold leading-none text-white shadow-sm sm:max-w-[120px] sm:px-3 sm:text-[11px]">
            {discountLabel}
          </div>
        ) : null}

        <img
          src={currentBrand.image || ""}
          alt={product.title}
          className="max-h-[98px] w-auto object-contain transition duration-200 group-hover:scale-[1.03] sm:max-h-[126px] xl:max-h-[110px]"
        />
      </div>

      <h3 className="mt-3 min-h-[34px] text-center text-[13px] font-semibold leading-[1.25] text-[#333] sm:mt-3.5 sm:min-h-[42px] sm:text-[14px] xl:text-[13px]">
        {product.title}
      </h3>

      <div className="mt-2.5 flex items-center justify-center gap-2.5 sm:mt-3 sm:gap-3">
        <button
          type="button"
          onClick={prevBrand}
          className="text-slate-500 transition hover:text-black"
        >
          <ChevronLeft size={18} />
        </button>

        <img
          src={currentBrand.logo || ""}
          alt={currentBrand.name || ""}
          className="h-[17px] object-contain sm:h-[18px]"
        />

        <button
          type="button"
          onClick={nextBrand}
          className="text-slate-500 transition hover:text-black"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

export default function FeaturedCategoryProducts({ selectedCategory = "OEM's" }) {
  const navigate = useNavigate();
  const sliderRef = useRef(null);

  const products = useMemo(() => {
    return getCatalogCategoryProducts(selectedCategory);
  }, [selectedCategory]);

  const firstProduct = products[0];
  const firstBrand = firstProduct?.brands?.[0];

  const [activeProductIndex, setActiveProductIndex] = useState(0);
  const [selectedRelatedProducts, setSelectedRelatedProducts] = useState(
    firstBrand?.relatedProducts || []
  );
  const [selectedMeta, setSelectedMeta] = useState({
    productTitle: firstProduct?.title || "",
    brandName: firstBrand?.name || "",
  });
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;

    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;

    el.scrollTo({ left: 0, behavior: "auto" });
    updateScrollState();

    el.addEventListener("scroll", updateScrollState);
    window.addEventListener("resize", updateScrollState);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [products, selectedCategory, updateScrollState]);

  const scrollByCards = (direction) => {
    const el = sliderRef.current;
    if (!el) return;

    const amount = el.clientWidth * 0.9;
    el.scrollBy({
      left: direction === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

  const handleMainProductRedirect = (product, brand) => {
    const categorySlug = slugify(selectedCategory);
    const productSlug = slugify(product?.title || "");

    navigate(`/category/${categorySlug}/product/${productSlug}`, {
      state: {
        selectedCategory,
        product,
        brand,
      },
    });
  };

  const handleRelatedRedirect = (item) => {
    const categorySlug = slugify(selectedCategory);
    const relatedSlug = slugify(item?.title || "");

    navigate(`/category/${categorySlug}/related/${relatedSlug}`, {
      state: {
        selectedCategory,
        product: item,
        parentProduct: selectedMeta.productTitle,
        brandName: selectedMeta.brandName,
      },
    });
  };

  if (!products.length) {
    return (
      <section className="w-full py-5">
        <div className="page-shell px-0">
          <div className="rounded-[22px] bg-white p-10 text-center text-[18px] font-medium text-slate-700 shadow-sm">
            No products added yet for {selectedCategory}.
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full py-5 sm:py-6">
      <div className="page-shell px-0">
        <div className="relative">
          <div
            ref={sliderRef}
            className="overflow-x-auto overflow-y-hidden pb-2 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <div className="flex flex-nowrap gap-3 pr-3 sm:gap-4 sm:pr-4">
              {products.map((product, index) => (
                <div
                  key={`${selectedCategory}-${index}-${product.title}`}
                  className="min-w-0 shrink-0 basis-[calc((100%-12px)/2)] snap-start sm:basis-[calc((100%-32px)/3)] lg:basis-[calc((100%-48px)/4)] xl:basis-[calc((100%-80px)/6)]"
                >
                  <ProductCard
                    product={product}
                    isActive={activeProductIndex === index}
                    onSelectCard={(productTitle, brandName, relatedProducts) => {
                      setActiveProductIndex(index);
                      setSelectedRelatedProducts(relatedProducts || []);
                      setSelectedMeta({
                        productTitle: productTitle || "",
                        brandName: brandName || "",
                      });
                    }}
                    onRedirect={handleMainProductRedirect}
                  />
                </div>
              ))}
            </div>
          </div>

          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollByCards("left")}
              className="absolute left-1 top-1/2 z-20 hidden h-[42px] w-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#4b5563] shadow-lg transition hover:bg-white hover:text-black md:flex"
            >
              <ChevronLeft size={20} />
            </button>
          )}

          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollByCards("right")}
              className="absolute right-1 top-1/2 z-20 hidden h-[42px] w-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#4b5563] shadow-lg transition hover:bg-white hover:text-black md:flex"
            >
              <ChevronRight size={20} />
            </button>
          )}
        </div>

        {selectedRelatedProducts.length > 0 && (
          <>
            <div className="mt-6 flex items-center justify-between gap-4 sm:mt-8">
              <h2 className="text-[18px] font-semibold text-[#1f2937] sm:text-[20px]">
                {selectedMeta.brandName} related products for{" "}
                {selectedMeta.productTitle}
              </h2>
            </div>

            <RelatedProductsSection
              products={selectedRelatedProducts}
              onProductClick={handleRelatedRedirect}
            />
          </>
        )}
      </div>
    </section>
  );
}


