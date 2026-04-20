import { useId } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Autoplay, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { getHeroCarouselSlides, slugify } from "../data/appCore";
import "swiper/css";
import "swiper/css/navigation";

export default function HeroSection({ selectedCategory = "OEM's" }) {
  const navigate = useNavigate();
  const navigationId = useId().replace(/:/g, "");
  const filteredSlides = getHeroCarouselSlides(selectedCategory) || [];
  const prevButtonClass = `hero-prev-${navigationId}`;
  const nextButtonClass = `hero-next-${navigationId}`;

  const handleBannerClick = (slide) => {
    if (!slide?.productTitle) return;

    const targetCategory = slide.selectedCategory || selectedCategory;

    if (!targetCategory) return;

    const query = new URLSearchParams({
      source: "heroBanner",
      selectedCategory: targetCategory,
      productTitle: slide.productTitle,
      filterType: slide.filterType || "",
      filterValue: slide.filterValue || "",
    }).toString();

    navigate(
      "/category/" +
        slugify(targetCategory) +
        "/product/" +
        slugify(slide.productTitle) +
        "?" +
        query,
      {
        state: {
          source: "heroBanner",
          selectedCategory: targetCategory,
          productTitle: slide.productTitle,
          filterType: slide.filterType,
          filterValue: slide.filterValue,
        },
      }
    );
  };

  if (!filteredSlides.length) return null;

  const showControls = filteredSlides.length > 1;

  return (
    <section className="w-full bg-white">
      <div className="relative h-[184px] overflow-hidden sm:h-[212px] md:h-[236px] lg:h-[268px] xl:h-[280px] 2xl:h-[304px]">
        {showControls ? (
          <>
            <button
              type="button"
              aria-label="Previous hero slide"
              className={`${prevButtonClass} absolute left-4 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/20 text-white shadow-lg backdrop-blur-md transition hover:bg-black/35 md:flex lg:left-5 lg:h-11 lg:w-11`}
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              aria-label="Next hero slide"
              className={`${nextButtonClass} absolute right-4 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/20 text-white shadow-lg backdrop-blur-md transition hover:bg-black/35 md:flex lg:right-5 lg:h-11 lg:w-11`}
            >
              <ChevronRight size={20} />
            </button>
          </>
        ) : null}

        <Swiper
          modules={[Autoplay, Navigation]}
          slidesPerView={1}
          loop={showControls}
          speed={650}
          navigation={
            showControls
              ? {
                  prevEl: `.${prevButtonClass}`,
                  nextEl: `.${nextButtonClass}`,
                }
              : false
          }
          autoplay={
            showControls
              ? {
                  delay: 4000,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: true,
                }
              : false
          }
          className="h-full [&_.swiper-wrapper]:h-full"
        >
          {filteredSlides.map((slide, index) => (
            <SwiperSlide key={slide.id} className="!h-full">
              <button
                type="button"
                onClick={() => handleBannerClick(slide)}
                className="block h-full w-full text-left"
                aria-label={slide.title || "Open banner products"}
              >
                <img
                  src={slide.image}
                  alt={slide.title || "banner"}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  className="block h-full w-full object-cover"
                />
              </button>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
