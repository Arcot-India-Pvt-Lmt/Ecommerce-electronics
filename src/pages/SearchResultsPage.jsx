import { useEffect, useMemo, useState } from "react";
import { Search, ChevronRight } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { buildSearchEntries } from "../data/catalog/catalogIndex";
import { slugify } from "../data/appCore";
import ProductTileCard from "../components/ProductTileCard";

function collectPrimitiveValues(value) {
  if (value === null || value === undefined) return [];

  if (Array.isArray(value)) {
    return value.flatMap((item) => collectPrimitiveValues(item));
  }

  if (typeof value === "object") {
    return Object.values(value).flatMap((item) => collectPrimitiveValues(item));
  }

  return [String(value)];
}

function getSearchableText(entry) {
  return [
    entry.categoryName,
    entry.product?.subcategoryName,
    entry.product?.productFamilyName,
    entry.product?.title,
    entry.brand?.name,
    entry.searchText,
    collectPrimitiveValues(entry.brand?.relatedProducts || []).join(" "),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function doesEntryMatchQuery(entry, query) {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  if (!tokens.length) return false;

  const searchableText = getSearchableText(entry);
  return tokens.every((token) => searchableText.includes(token));
}

export default function SearchResultsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("query") || "";
  const [searchInput, setSearchInput] = useState(query);

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  const searchEntries = useMemo(() => buildSearchEntries(), []);
  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return [];
    }

    return searchEntries.filter((entry) => doesEntryMatchQuery(entry, normalizedQuery));
  }, [query, searchEntries]);

  const handleSearch = () => {
    const nextQuery = searchInput.trim();

    if (!nextQuery) {
      setSearchParams({});
      return;
    }

    setSearchParams({ query: nextQuery });
  };

  const handleOpenResult = (entry) => {
    const categorySlug = slugify(entry.categoryName || "products");
    const productSlug = slugify(
      entry.product?.title ||
        entry.brand?.relatedProducts?.[0]?.productFamilyName ||
        entry.brand?.relatedProducts?.[0]?.title ||
        entry.id ||
        "product"
    );

    navigate(`/category/${categorySlug}/product/${productSlug}`, {
      state: {
        selectedCategory: entry.categoryName || "Products",
        product: entry.product,
        brand: entry.brand,
        source: "search-results",
      },
    });
  };

  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-6 sm:px-6 lg:px-8">
      <div className="page-shell">
        <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-slate-500">
            Search
          </p>
          <h1 className="mt-2 text-[26px] font-bold text-slate-900">
            Search Products
          </h1>
          <p className="mt-2 text-[15px] text-slate-600">
            Search across product names, SKUs, brands, specifications, and
            category data from the catalog.
          </p>

          <div className="mt-6 flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleSearch();
                }}
                placeholder="Search by product, brand, model, or category"
                className="h-[48px] w-full rounded-[14px] border border-slate-300 bg-white pl-11 pr-4 text-[14px] text-slate-900 outline-none transition focus:border-[#111111]"
              />
            </div>

            <button
              type="button"
              onClick={handleSearch}
              className="inline-flex h-[48px] items-center justify-center rounded-[14px] bg-[#111111] px-6 text-[14px] font-semibold text-white transition hover:bg-[#000000]"
            >
              Search
            </button>
          </div>
        </div>

        <div className="mt-6">
          {!query.trim() ? (
            <div className="rounded-[18px] border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
              <p className="text-[18px] font-semibold text-slate-900">
                Start by entering a search keyword
              </p>
              <p className="mt-2 text-[14px] text-slate-500">
                Try product names like MCCB, PLC, VFD, switches, or a brand name.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-[18px] border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
              <p className="text-[18px] font-semibold text-slate-900">
                No results found for "{query}"
              </p>
              <p className="mt-2 text-[14px] text-slate-500">
                Try a broader keyword or browse categories from the homepage.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-[15px] font-semibold text-slate-700">
                  {results.length} matching products
                </p>
                <p className="text-[13px] text-slate-500">
                  Query: {query}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
                {results.map((entry) => {
                  const firstRelatedProduct = entry.brand?.relatedProducts?.[0] || {};
                  const title =
                    entry.product?.title ||
                    firstRelatedProduct.productFamilyName ||
                    firstRelatedProduct.title ||
                    "Product";
                  const image =
                    entry.brand?.image ||
                    firstRelatedProduct.image ||
                    entry.product?.image ||
                    "";

                  return (
                    <ProductTileCard
                      key={entry.id}
                      onClick={() => handleOpenResult(entry)}
                      title={title}
                      image={image}
                      imageAlt={title}
                      eyebrow={entry.categoryName || firstRelatedProduct.categoryName || "Products"}
                      meta={`Brand: ${entry.brand?.name || firstRelatedProduct.brandName || "Brand"}`}
                      price={firstRelatedProduct.price || "Price on request"}
                      primaryBadge={firstRelatedProduct.discount}
                      secondaryBadge={firstRelatedProduct.badge}
                      logo={entry.brand?.logo}
                      className="min-h-[252px] border-slate-200 shadow-sm"
                      imageWrapClassName="h-[116px] sm:h-[136px]"
                      footer={
                        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                          <span className="text-[11px] font-medium text-slate-500 sm:text-[12px]">
                            Explore brand range
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-900 sm:gap-2 sm:text-[13px]">
                            View
                            <ChevronRight size={15} />
                          </span>
                        </div>
                      }
                    />
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
