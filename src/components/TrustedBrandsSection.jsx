import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  brandOrder,
  resolveTrustedBrandCard,
  trustedBrandsData,
} from "../data/catalog/catalogIndex";
import { getDefaultTrustedBrand, slugify } from "../data/appCore";
import { normalizePromoText } from "./productCardUtils";
function ProductCard({ item, onClick }) {
  const discountLabel = normalizePromoText(item.discount);

  return (
    <button
      type="button"
      onClick={() => onClick(item)}
      className="group flex h-full w-full rounded-[18px] border border-[#e7edf4] bg-white px-3.5 py-3.5 text-left shadow-[0_6px_18px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-[2px] hover:shadow-[0_12px_24px_rgba(15,23,42,0.08)] sm:px-4 sm:py-4"
    >
      <div className="flex w-full items-center gap-3 sm:gap-4">
        <div className="relative shrink-0">
          {discountLabel ? (
            <div className="absolute left-1 top-1 z-10 max-w-[68px] truncate rounded-full bg-[#111111] px-2 py-[5px] text-[9px] font-semibold leading-none text-white shadow-sm sm:max-w-[86px] sm:px-2.5 sm:text-[10px]">
              {discountLabel}
            </div>
          ) : null}

          <div className="flex h-[82px] w-[82px] items-center justify-center rounded-[14px] bg-[#f8f8f8] p-2 sm:h-[96px] sm:w-[96px]">
            <img
              src={item.image}
              alt={item.name}
              className="max-h-[60px] max-w-[60px] object-contain transition duration-300 group-hover:scale-[1.03] sm:max-h-[74px] sm:max-w-[74px]"
            />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="line-clamp-2 text-[14px] font-semibold leading-[1.3] text-[#1e293b] sm:text-[15px] sm:leading-[1.35]">
            {item.name}
          </h4>

          <p className="mt-1 text-[11px] font-medium text-[#64748b] sm:mt-2 sm:text-[12px]">
            Starting from
          </p>

          <p className="mt-1 text-[17px] font-extrabold leading-none text-[#374151] sm:text-[20px]">
            {item.price}
          </p>
        </div>
      </div>
    </button>
  );
}

export default function TrustedBrandsSection() {
  const navigate = useNavigate();
  const sliderRef = useRef(null);
  const [activeBrand, setActiveBrand] = useState(getDefaultTrustedBrand);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const defaultBrand = getDefaultTrustedBrand();

  const activeData = useMemo(() => {
    const raw =
      trustedBrandsData[activeBrand] ||
      trustedBrandsData[defaultBrand] ||
      trustedBrandsData[brandOrder[0]];

    return {
      ...raw,
      products: (raw.cards || []).map(resolveTrustedBrandCard).filter(Boolean),
    };
  }, [activeBrand, defaultBrand]);

  const handleTrustedBrandRedirect = (item) => {
    const categorySlug = slugify(item.selectedCategory);
    const productSlug = slugify(item.product?.title || item.name);

    navigate(`/category/${categorySlug}/product/${productSlug}`, {
      state: {
        selectedCategory: item.selectedCategory,
        product: item.product,
        brand: item.brand,
        source: "trusted-brands",
      },
    });
  };

  const handleViewAllProducts = () => {
    navigate(`/brands?brand=${encodeURIComponent(activeData.slug)}`, {
      state: {
        brandName: activeBrand,
        source: "trusted-brands-view-all",
      },
    });
  };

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
  }, [activeBrand, updateScrollState]);

  const scrollByCards = (direction) => {
    const el = sliderRef.current;
    if (!el) return;

    const amount = el.clientWidth * 0.9;
    el.scrollBy({
      left: direction === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full bg-[#f5f7fb] py-7 sm:py-9">
      <div className="page-shell px-0">
        <h2 className="text-center text-[22px] font-bold tracking-[-0.02em] text-[#1e293b] sm:text-[24px]">
          Shop by Trusted Brands
        </h2>

        <div className="mt-6 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-7">
          <div className="flex min-w-max items-center gap-2.5 sm:gap-3">
            {brandOrder.map((brand) => {
              const isActive = activeBrand === brand;

              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => setActiveBrand(brand)}
                  className={`whitespace-nowrap rounded-[10px] px-4 py-2 text-[12px] font-semibold transition duration-200 sm:px-5 sm:py-[9px] sm:text-[13px] ${
                    isActive
                      ? "bg-[#111111] text-white shadow-[0_6px_14px_rgba(14,165,168,0.18)]"
                      : "border border-[#111111] bg-white text-[#111111] hover:bg-[#fafafa]"
                  }`}
                >
                  {brand}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 border-t border-[#e6ecf2] pt-6 sm:mt-8 sm:pt-7">
          <h3 className="text-center text-[18px] font-bold text-[#1e293b] sm:text-[19px]">
            {activeData.featuredTitle}
          </h3>

          <div className="relative mt-7">
            <div
              ref={sliderRef}
              className="overflow-x-auto overflow-y-hidden pb-2 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div className="flex flex-nowrap gap-3 pr-3 sm:gap-4 sm:pr-4">
                {activeData.products.map((item) => (
                  <div
                    key={`${item.name}-${item.brand?.name}`}
                    className="min-w-0 shrink-0 basis-[calc((100%-12px)/2)] snap-start md:basis-[calc((100%-32px)/3)]"
                  >
                    <ProductCard
                      item={item}
                      onClick={handleTrustedBrandRedirect}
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

          <div className="mt-6 flex justify-center sm:mt-8">
            <button
              type="button"
              onClick={handleViewAllProducts}
              className="inline-flex h-[44px] min-w-[170px] items-center justify-center rounded-[999px] bg-[#111111] px-6 text-[14px] font-semibold text-white transition hover:bg-[#000000] sm:h-[46px] sm:min-w-[190px] sm:px-7 sm:text-[15px]"
            >
              View All Products
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

