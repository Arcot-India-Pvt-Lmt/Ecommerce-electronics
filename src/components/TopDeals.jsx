import { useMemo, useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCatalogCategoryProducts } from "../data/catalog/catalogIndex";
import { topDealsConfig } from "../data/storeData";
import { slugify } from "../data/appCore";
import ProductTileCard from "./ProductTileCard";
export default function TopDeals() {
  const navigate = useNavigate();
  const sliderRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const topDeals = useMemo(
    () =>
      topDealsConfig
        .map((item) => ({
          ...item,
          product: getCatalogCategoryProducts(item.selectedCategory)?.[item.productIndex],
          brand:
            getCatalogCategoryProducts(item.selectedCategory)?.[item.productIndex]?.brands?.[
              item.brandIndex
            ],
        }))
        .filter((item) => item.product && item.brand),
    []
  );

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
  }, [updateScrollState]);

  const scrollByCards = (direction) => {
    const el = sliderRef.current;
    if (!el) return;

    const amount = el.clientWidth * 0.9;
    el.scrollBy({
      left: direction === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

  const handleRedirect = (deal) => {
    const categorySlug = slugify(deal.selectedCategory);
    const productSlug = slugify(deal.product?.title || deal.label);

    navigate(`/category/${categorySlug}/product/${productSlug}`, {
      state: {
        selectedCategory: deal.selectedCategory,
        product: deal.product,
        brand: deal.brand,
      },
    });
  };

  return (
    <section className="w-full py-4 sm:py-5">
      <div className="page-shell px-0">
        <div className="mb-5 sm:mb-6">
          <h2 className="text-[18px] font-extrabold tracking-[-0.02em] text-[#222] md:text-[24px] xl:text-[26px]">
            Top EZ Deals of the Day
          </h2>
          <div className="mt-2.5 h-[4px] w-[72px] rounded-full bg-[#111111] sm:mt-3 sm:w-[88px]" />
        </div>

        <div className="relative">
          <div
            ref={sliderRef}
            className="overflow-x-auto overflow-y-hidden pb-2 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <div className="flex flex-nowrap gap-3 pr-3 sm:gap-4 sm:pr-4">
              {topDeals.map((deal, index) => (
                <div
                  key={`${deal.label}-${index}`}
                  className="min-w-0 shrink-0 basis-[calc((100%-12px)/2)] snap-start sm:basis-[calc((100%-32px)/3)] lg:basis-[calc((100%-48px)/4)] xl:basis-[calc((100%-80px)/6)]"
                >
                  <ProductTileCard
                    onClick={() => handleRedirect(deal)}
                    title={deal.label}
                    image={deal.brand?.image || ""}
                    imageAlt={deal.label}
                    price={deal.price}
                    logo={deal.brand?.logo || ""}
                    primaryBadge={deal.badge}
                    imageWrapClassName="h-[112px] sm:h-[140px] xl:h-[126px]"
                    titleClassName="text-center text-[12px] sm:text-[13px] xl:text-[12px]"
                    contentClassName="items-center text-center"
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
      </div>
    </section>
  );
}

