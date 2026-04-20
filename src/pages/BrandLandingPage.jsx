import { useMemo, useState } from "react";
import { ChevronRight, LayoutGrid, Square } from "lucide-react";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { getBrandLandingData } from "../data/catalog/catalogIndex";
import { slugify } from "../data/appCore";

function resolveBrandFromCollection(brands, { brandSlug, brandName, searchBrand }) {
  const normalizedBrandName = (brandName || "").trim().toLowerCase();
  const normalizedSearchBrand = (searchBrand || "").trim().toLowerCase();

  return (
    brands.find((brand) => brand.slug === brandSlug) ||
    brands.find((brand) => String(brand.label || "").toLowerCase() === normalizedBrandName) ||
    brands.find(
      (brand) =>
        brand.slug === normalizedSearchBrand ||
        String(brand.label || "").toLowerCase() === normalizedSearchBrand
    ) ||
    null
  );
}

export default function BrandLandingPage() {
  const { brandSlug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewState, setViewState] = useState({
    brandKey: "",
    activeIndex: 0,
    showAllCategories: !brandSlug,
  });

  const brandNameFromState = location.state?.brandName || "";
  const selectedBrandFromSearch = searchParams.get("brand") || "";
  const allBrands = useMemo(() => getBrandLandingData(), []);
  const requestedBrandLabel =
    brandNameFromState || selectedBrandFromSearch || brandSlug || "this brand";

  const selectedBrand = useMemo(
    () =>
      resolveBrandFromCollection(allBrands, {
        brandSlug,
        brandName: brandNameFromState,
        searchBrand: selectedBrandFromSearch,
      }),
    [allBrands, brandNameFromState, brandSlug, selectedBrandFromSearch]
  );

  const selectedBrandLabel = selectedBrand?.label || "Brand";
  const categories = Array.isArray(selectedBrand?.groups) ? selectedBrand.groups : [];
  const currentViewState =
    selectedBrand && viewState.brandKey === selectedBrand.key
      ? viewState
      : {
          brandKey: selectedBrand?.key || "",
          activeIndex: 0,
          showAllCategories: !brandSlug,
        };
  const activeCategory = currentViewState.showAllCategories
    ? null
    : categories[currentViewState.activeIndex] || null;
  const visibleCategories = currentViewState.showAllCategories
    ? categories
    : activeCategory
      ? [activeCategory]
      : [];

  const visibleSubCategories = visibleCategories.flatMap((category) =>
    (Array.isArray(category.items) ? category.items : []).map((item) => ({
      ...item,
      groupTitle: category.title || "Products",
    }))
  );

  const handleViewAll = () => {
    setViewState((current) => ({
      brandKey: selectedBrand?.key || current.brandKey,
      activeIndex: 0,
      showAllCategories: true,
    }));

    if (!selectedBrand) return;

    if (brandSlug) {
      navigate(`/brands?brand=${encodeURIComponent(selectedBrand.slug)}`, {
        state: {
          brandName: selectedBrandLabel,
          source: "brand-landing-view-all",
        },
      });
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("brand", selectedBrand.slug);
    setSearchParams(nextParams, { replace: true });
  };

  const handleCategorySelect = (index) => {
    setViewState({
      brandKey: selectedBrand?.key || "",
      activeIndex: index,
      showAllCategories: false,
    });
  };

  const handleSubCategoryRedirect = (item) => {
    const categoryName = item.category || item.groupTitle || "Products";
    const categorySlug = slugify(categoryName);
    const productSlug = slugify(item.product?.title || item.title || item.productTitle || "product");

    navigate(`/category/${categorySlug}/product/${productSlug}`, {
      state: {
        selectedCategory: categoryName,
        product: item.product,
        brand: item.brand,
        source: "brand-landing-page",
      },
    });
  };

  if (!selectedBrand) {
    return (
      <section className="min-h-screen bg-[#f8fafc] px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
        <div className="page-shell rounded-[20px] border border-dashed border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <p className="text-[16px] font-semibold text-slate-800">
            No products available for {requestedBrandLabel} yet.
          </p>
          <p className="mt-2 text-[14px] text-slate-500">
            Brand products will appear here once they are added to the catalog.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#f8fafc] px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6 xl:px-8">
      <div className="page-shell">
     <div className="w-full overflow-hidden rounded-[2px] border border-slate-200 bg-white shadow-sm">
  {selectedBrand?.image ? (
    <img
      src={selectedBrand.image}
      alt={selectedBrandLabel}
      className="w-full h-auto object-cover"
    />
  ) : (
    <div className="flex h-[200px] w-full items-center justify-center bg-slate-100 text-slate-500">
      <LayoutGrid size={34} />
    </div>
  )}
</div>
<div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[236px_minmax(0,1fr)] 2xl:grid-cols-[280px_minmax(0,1fr)]">
  <aside className="rounded-[2px] border border-slate-200 bg-white shadow-sm">
    <div className="border-b border-slate-200 px-4 py-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        Shop by Category
      </p>

      <h2 className="mt-1 text-[18px] font-bold text-slate-900">
        {selectedBrandLabel}
      </h2>
    </div>

    <div className="divide-y divide-slate-100">
      {categories.length > 0 ? (
        categories.map((item, index) => {
          const isActive =
            !currentViewState.showAllCategories &&
            currentViewState.activeIndex === index;

          return (
            <button
              key={`${item.key || item.title || "category"}-${index}`}
              type="button"
              onClick={() => handleCategorySelect(index)}
              className={`flex w-full items-center justify-between px-4 py-3 text-left transition-all duration-200 ${
                isActive
                  ? "bg-[#234f90] text-white"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <Square
                  size={16}
                  strokeWidth={2}
                  className={isActive ? "text-white" : "text-slate-400"}
                />

                <span className="text-[14px] font-medium leading-[1.3]">
                  {item.title || "Products"}
                </span>
              </div>

              <span
                className={`text-[12px] ${
                  isActive ? "text-white/70" : "text-slate-400"
                }`}
              >
                {item.items?.length || 0}
              </span>
            </button>
          );
        })
      ) : (
        <div className="px-4 py-6 text-center text-[13px] text-slate-500">
          No categories available
        </div>
      )}
    </div>
  </aside>

  <div className="rounded-[2px] border border-slate-200 bg-white p-4.5 shadow-sm md:p-5 xl:p-6">
    <div className="flex flex-col gap-5 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded bg-slate-100 text-slate-500">
            {selectedBrand.logo ? (
              <img
                src={selectedBrand.logo}
                alt={selectedBrandLabel}
                className="h-full w-full object-contain"
              />
            ) : (
              <LayoutGrid size={16} />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="truncate text-[20px] font-bold text-[#234f90] md:text-[22px]">
                {currentViewState.showAllCategories
                  ? selectedBrandLabel
                  : activeCategory?.title || selectedBrandLabel}
              </h1>

              <span className="inline-flex items-center rounded-full bg-[#234f90] px-4 py-1.5 text-[12px] font-semibold text-white">
                {currentViewState.showAllCategories
                  ? selectedBrandLabel
                  : activeCategory?.title || selectedBrandLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="shrink-0 text-left sm:text-right">
        <button
          type="button"
          onClick={handleViewAll}
          className="inline-flex items-center justify-center rounded-full bg-[#234f90] px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#1d437a]"
        >
          View All
        </button>

        <div className="mt-2 text-[14px] font-semibold text-slate-600">
          {visibleSubCategories.length} products
        </div>
      </div>
    </div>

    <div className="mt-6">
      {visibleSubCategories.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
          {visibleSubCategories.map((item) => (
            <div
              key={`${item.key || item.title}-${item.category || item.groupTitle || "products"}`}
              className="rounded-[4px] border border-slate-200 bg-white p-4.5 transition-all duration-200 hover:shadow-md"
            >
              <h3 className="text-[15px] font-semibold leading-[1.4] text-slate-900">
                {item.title || item.productTitle || "Product"}
              </h3>

              <button
                type="button"
                onClick={() => handleSubCategoryRedirect(item)}
                className="mt-5 inline-flex items-center gap-2 text-[14px] font-semibold text-[#234f90] transition hover:gap-3"
              >
                View products
                <ChevronRight size={18} strokeWidth={2.2} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[18px] border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
          <p className="text-[15px] font-semibold text-slate-700">
            No subcategories available
          </p>
          <p className="mt-2 text-[14px] text-slate-500">
            Add matching products in your data to show them here.
          </p>
        </div>
      )}
    </div>
  </div>
</div>
      </div>
    </section>
  );
}
