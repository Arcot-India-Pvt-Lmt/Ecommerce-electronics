import { Link } from "react-router-dom";
import { industrialDealsContent } from "../data/storeData";

export default function IndustrialDeals() {
  const getBannerLink = (item) => `/industrial-deals/${item.slug}`;
  const bannerCardClassName =
    "group block overflow-hidden border border-[#e6ecf2] bg-white shadow-[0_10px_28px_rgba(15,23,42,0.06)]";
  const bannerImageClassName =
    "block h-full w-full object-cover object-center transition duration-300 group-hover:scale-[1.02]";

  return (
    <section className="w-full bg-white py-3.5 sm:py-4 lg:py-5">
      <div className="page-shell px-0">
        <Link
          to={getBannerLink(industrialDealsContent.banner)}
          className={bannerCardClassName}
        >
          <img
            src={industrialDealsContent.banner.image}
            alt={industrialDealsContent.banner.alt}
            className={`${bannerImageClassName} h-[118px] sm:h-[148px] md:h-[158px] lg:h-[208px] xl:h-[228px] 2xl:h-[244px]`}
          />
        </Link>

        <div className="mt-3 grid grid-cols-1 gap-3 lg:mt-4 lg:grid-cols-12 lg:items-stretch lg:gap-4">
          <Link
            to={getBannerLink(industrialDealsContent.highlight)}
            className={`${bannerCardClassName} lg:col-span-7`}
          >
            <img
              src={industrialDealsContent.highlight.image}
              alt={industrialDealsContent.highlight.alt}
              className={`${bannerImageClassName} h-[120px] sm:h-[146px] md:h-[164px] lg:h-full lg:min-h-[280px] xl:min-h-[312px] 2xl:min-h-[336px]`}
            />
          </Link>

          <div className="grid content-stretch grid-cols-2 gap-3 lg:col-span-5 lg:auto-rows-fr lg:gap-4">
            {industrialDealsContent.tiles.map((tile) => (
              <Link
                key={tile.id}
                to={getBannerLink(tile)}
                className={bannerCardClassName}
              >
                <img
                  src={tile.image}
                  alt={tile.alt}
                  className={`${bannerImageClassName} h-[108px] sm:h-[124px] md:h-[132px] lg:h-full lg:min-h-[132px] xl:min-h-[148px] 2xl:min-h-[160px]`}
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
