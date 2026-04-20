import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  FileText,
  Info,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  addEnquiryItem,
  getStoredB2BRequests,
  saveStoredB2BRequests,
  slugify,
} from "../data/appCore";
import { categoryProducts } from "../data/storeData";

function parsePrice(value) {
  const num = Number(String(value || "").replace(/[^\d.]/g, ""));
  return Number.isFinite(num) ? num : 0;
}

function formatPrice(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function buildSearchCatalog() {
  const seen = new Set();

  return Object.entries(categoryProducts).flatMap(([categoryName, products]) =>
    (products || []).flatMap((product) => {
      const brands = Array.isArray(product?.brands) ? product.brands : [];

      return brands.flatMap((brand, brandIndex) => {
        const related = Array.isArray(brand?.relatedProducts)
          ? brand.relatedProducts
          : [];

        const entries = related.length
          ? related.map((item, itemIndex) => ({
              id: `${slugify(categoryName)}-${slugify(product?.title || "")}-${slugify(
                brand?.name || ""
              )}-${slugify(item?.title || "")}-${itemIndex}`,
              title: item?.title || product?.title || "Product",
              code:
                item?.referenceNo ||
                item?.referenceNO ||
                item?.code ||
                item?.model ||
                "—",
              image: item?.image || brand?.image || "",
              price: item?.price || "",
              numericPrice: parsePrice(item?.price),
              discount: item?.discount || item?.save || "",
              brandName: brand?.name || "",
              categoryName,
              product,
              brand,
              sourceItem: item,
            }))
          : [
              {
                id: `${slugify(categoryName)}-${slugify(product?.title || "")}-${brandIndex}`,
                title: product?.title || "Product",
                code:
                  product?.referenceNo ||
                  product?.referenceNO ||
                  brand?.name ||
                  "—",
                image: brand?.image || "",
                price: product?.price || "",
                numericPrice: parsePrice(product?.price),
                discount: product?.discount || "",
                brandName: brand?.name || "",
                categoryName,
                product,
                brand,
                sourceItem: product,
              },
            ];

        return entries.filter((entry) => {
          if (seen.has(entry.id)) return false;
          seen.add(entry.id);
          return true;
        });
      });
    })
  );
}

const frequencyOptions = ["Monthly", "Quarterly", "Half-Yearly", "Yearly"];
const durationOptions = ["6 Months", "12 Months", "18 Months", "24 Months"];
const rateContractTips = [
  "Higher volumes get better pricing",
  "Longer contracts offer more stability",
  "Specify delivery schedules clearly",
  "Include quality requirements",
  "Consider payment terms flexibility",
];

export default function NewRateContractPage() {
  const navigate = useNavigate();
  const catalog = useMemo(() => buildSearchCatalog(), []);

  const [contractTitle, setContractTitle] = useState("");
  const [frequency, setFrequency] = useState("Quarterly");
  const [estimatedQuarterlyVolume, setEstimatedQuarterlyVolume] = useState("");
  const [contractDuration, setContractDuration] = useState("");
  const [startDate, setStartDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearchQuery, setAppliedSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const searchResults = useMemo(() => {
    const query = appliedSearchQuery.trim().toLowerCase();
    if (!query) return [];

    return catalog
      .filter((entry) =>
        [
          entry.title,
          entry.code,
          entry.brandName,
          entry.categoryName,
          entry.product?.title,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 8);
  }, [appliedSearchQuery, catalog]);

  const totalItems = selectedItems.length;
  const totalQuantity = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.qty, 0),
    [selectedItems]
  );
  const estimatedTotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.numericPrice * item.qty, 0),
    [selectedItems]
  );

  const clearAlerts = () => {
    setStatusMessage("");
    setErrorMessage("");
  };

  const handleAddProduct = (entry) => {
    clearAlerts();

    setSelectedItems((current) => {
      const existingIndex = current.findIndex((item) => item.id === entry.id);
      if (existingIndex >= 0) {
        const updated = [...current];
        updated[existingIndex] = {
          ...updated[existingIndex],
          qty: updated[existingIndex].qty + 1,
        };
        return updated;
      }

      return [
        ...current,
        {
          ...entry,
          qty: 1,
        },
      ];
    });
  };

  const handleQuantityChange = (id, direction) => {
    clearAlerts();
    setSelectedItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              qty: direction === "dec" ? Math.max(1, item.qty - 1) : item.qty + 1,
            }
          : item
      )
    );
  };

  const handleRemoveItem = (id) => {
    clearAlerts();
    setSelectedItems((current) => current.filter((item) => item.id !== id));
  };

  const handleConvertToEnquiry = () => {
    clearAlerts();

    selectedItems.forEach((item) => {
      addEnquiryItem({
        product: {
          ...item.sourceItem,
          title: item.title,
          image: item.image,
          price: item.price,
          code: item.code,
          referenceNo: item.code,
        },
        qty: item.qty,
        brandName: item.brandName,
        parentProduct: item.product?.title || "",
        categorySlug: slugify(item.categoryName),
        relatedSlug: slugify(item.title),
      });
    });

    navigate("/new-enquiry", {
      state: {
        title: contractTitle ? `${contractTitle} RFQ` : "Rate Contract RFQ",
      },
    });
  };

  const handleSubmit = () => {
    clearAlerts();

    if (!contractTitle.trim()) {
      setErrorMessage("Please enter a contract title.");
      return;
    }

    if (!estimatedQuarterlyVolume.trim()) {
      setErrorMessage("Please enter the estimated quarterly volume.");
      return;
    }

    if (!contractDuration) {
      setErrorMessage("Please select the contract duration.");
      return;
    }

    if (!startDate) {
      setErrorMessage("Please select the contract start date.");
      return;
    }

    if (selectedItems.length === 0) {
      setErrorMessage("Please add at least one product to the request.");
      return;
    }

    const existingRequests = getStoredB2BRequests();
    const requestPayload = {
      id: `rc-${Date.now()}`,
      type: "rate_contract",
      title: contractTitle.trim(),
      frequency,
      estimatedQuarterlyVolume: estimatedQuarterlyVolume.trim(),
      contractDuration,
      startDate,
      totalItems,
      totalQuantity,
      estimatedTotal,
      items: selectedItems.map((item) => ({
        id: item.id,
        title: item.title,
        code: item.code,
        image: item.image,
        qty: item.qty,
        price: item.price,
        numericPrice: item.numericPrice,
        brandName: item.brandName,
        categoryName: item.categoryName,
      })),
      createdAt: new Date().toISOString(),
      status: "draft",
    };

    saveStoredB2BRequests([...existingRequests, requestPayload]);
    setStatusMessage(
      "Rate contract request saved successfully in the frontend flow. Backend submission can be connected later."
    );
  };

  const handleSearch = () => {
    clearAlerts();
    setAppliedSearchQuery(searchQuery.trim());
  };

  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
      <div className="page-shell">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[25px] font-semibold tracking-[-0.02em] text-[#111827] sm:text-[28px]">
              Request Rate Contract
            </h1>
            <p className="mt-1 text-[14px] text-slate-600 sm:text-[15px]">
              Submit your requirements for long-term rate contracts with volume discounts
            </p>
          </div>

          <button
            type="button"
            onClick={handleConvertToEnquiry}
            className="inline-flex h-[42px] items-center justify-center gap-2 rounded-[10px] bg-[#2aa74f] px-4 text-[14px] font-semibold text-white transition hover:bg-[#239044]"
          >
            <ArrowRight size={16} />
            Convert to Enquiry
          </button>
        </div>

        {statusMessage ? (
          <div className="mt-5 rounded-[14px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] font-medium text-emerald-700 shadow-sm">
            {statusMessage}
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mt-5 rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] font-medium text-red-700 shadow-sm">
            {errorMessage}
          </div>
        ) : null}

        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_304px] 2xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-5">
            <div className="rounded-[14px] border border-[#dde3ea] bg-white p-4 shadow-sm sm:p-5">
              <h2 className="text-[17px] font-semibold text-[#111827]">Rate Contract Details</h2>

              <div className="mt-4">
                <label className="text-[13px] font-semibold text-[#111827]">Contract Title</label>
                <input
                  type="text"
                  value={contractTitle}
                  onChange={(event) => setContractTitle(event.target.value)}
                  placeholder="e.g., Monthly LED Lighting Rate Contract"
                  className="mt-2 h-[46px] w-full rounded-[10px] border border-[#d7dde5] bg-white px-4 text-[14px] text-[#111827] outline-none focus:border-[#111111]"
                />
              </div>

              <div className="mt-4 rounded-[12px] border border-[#cfdef6] bg-[#eef5ff] p-4">
                <div className="mb-4 flex items-center gap-2 text-[#3668b5]">
                  <Info size={16} />
                  <h3 className="text-[14px] font-semibold">Rate Contract Information</h3>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-[12px] font-semibold text-[#334155]">Frequency</label>
                    <select
                      value={frequency}
                      onChange={(event) => setFrequency(event.target.value)}
                      className="mt-2 h-[42px] w-full rounded-[8px] border border-[#d1d8e2] bg-white px-3 text-[13px] text-[#111827] outline-none"
                    >
                      {frequencyOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[12px] font-semibold text-[#334155]">
                      Estimated Quarterly Volume <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={estimatedQuarterlyVolume}
                      onChange={(event) => setEstimatedQuarterlyVolume(event.target.value)}
                      placeholder="Enter expected volume"
                      className="mt-2 h-[42px] w-full rounded-[8px] border border-[#d1d8e2] bg-white px-3 text-[13px] text-[#111827] outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[12px] font-semibold text-[#334155]">
                      Contract Duration <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={contractDuration}
                      onChange={(event) => setContractDuration(event.target.value)}
                      className="mt-2 h-[42px] w-full rounded-[8px] border border-[#d1d8e2] bg-white px-3 text-[13px] text-[#111827] outline-none"
                    >
                      <option value="">Select duration</option>
                      {durationOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[12px] font-semibold text-[#334155]">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <div className="relative mt-2">
                      <input
                        type="date"
                        value={startDate}
                        onChange={(event) => setStartDate(event.target.value)}
                        className="h-[42px] w-full rounded-[8px] border border-[#d1d8e2] bg-white px-3 pr-10 text-[13px] text-[#111827] outline-none"
                      />
                      <CalendarDays
                        size={16}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[14px] border border-[#dde3ea] bg-white p-4 shadow-sm sm:p-5">
              <div className="border-b border-[#e5e7eb] pb-4">
                <h2 className="text-[17px] font-semibold text-[#111827]">Add Product</h2>
                <button
                  type="button"
                  className="mt-3 border-b-2 border-[#3872ff] pb-1 text-[12px] font-semibold text-[#3872ff]"
                >
                  Product search
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-3 md:flex-row">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleSearch();
                    }
                  }}
                  placeholder="Search products by name, SKU, or brand..."
                  className="h-[44px] flex-1 rounded-[8px] border border-[#d7dde5] bg-white px-4 text-[13px] text-[#111827] outline-none focus:border-[#111111]"
                />
                <button
                  type="button"
                  onClick={handleSearch}
                  className="inline-flex h-[44px] items-center justify-center gap-2 rounded-[8px] bg-[#224f89] px-5 text-[13px] font-semibold text-white transition hover:bg-[#1c4374]"
                >
                  <Search size={16} />
                  Search
                </button>
              </div>

              {appliedSearchQuery.trim() ? (
                <div className="mt-4 space-y-3">
                  {searchResults.length > 0 ? (
                    searchResults.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 rounded-[12px] border border-[#e7ebf0] bg-[#fafbfd] p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[10px] bg-white">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
                                className="max-h-[44px] w-auto object-contain"
                              />
                            ) : (
                              <ShoppingBag size={18} className="text-slate-400" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-semibold text-[#111827]">
                              {item.title}
                            </p>
                            <p className="mt-1 text-[12px] text-slate-500">
                              {item.brandName} · {item.code} · {item.categoryName}
                            </p>
                            <p className="mt-1 text-[13px] font-semibold text-[#111827]">
                              {item.price || "Price on request"}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddProduct(item)}
                          className="inline-flex h-[38px] items-center justify-center rounded-[8px] border border-[#d1d8e2] bg-white px-4 text-[13px] font-semibold text-[#1f2937] transition hover:bg-slate-50"
                        >
                          Add Product
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-[12px] border border-dashed border-[#d7dde5] bg-[#fafbfd] px-4 py-6 text-center text-[13px] text-slate-500">
                      No matching products found in the current catalog.
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            <div className="rounded-[14px] border border-[#dde3ea] bg-white p-4 shadow-sm sm:p-5">
              {selectedItems.length === 0 ? (
                <div className="flex min-h-[92px] items-center justify-center rounded-[12px] border border-dashed border-[#d7dde5] bg-[#fafbfd] text-center">
                  <p className="text-[13px] text-slate-500">
                    Add products to build the rate contract request.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[12px] border border-[#e7ebf0] bg-[#fafbfd] p-3"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[10px] bg-white">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
                                className="max-h-[44px] w-auto object-contain"
                              />
                            ) : (
                              <ShoppingBag size={18} className="text-slate-400" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-semibold text-[#111827]">
                              {item.title}
                            </p>
                            <p className="mt-1 text-[12px] text-slate-500">
                              {item.brandName} · {item.code}
                            </p>
                            <p className="mt-1 text-[13px] font-semibold text-[#111827]">
                              {item.price || "Price on request"}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex h-[38px] items-center rounded-[8px] border border-[#d1d8e2] bg-white px-2">
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(item.id, "dec")}
                              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-white"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="flex w-[36px] items-center justify-center text-[14px] font-semibold text-[#111827]">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(item.id, "inc")}
                              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-white"
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="inline-flex h-[38px] items-center gap-2 rounded-[8px] border border-[#d1d8e2] bg-white px-3 text-[12px] font-semibold text-[#374151] transition hover:bg-slate-50"
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0 space-y-4">
            <div className="rounded-[14px] border border-[#dde3ea] bg-white p-4 shadow-sm">
              <h2 className="text-[16px] font-semibold text-[#111827]">Contract Summary</h2>

              <div className="mt-4 space-y-3 text-[13px] text-[#111827]">
                <div className="flex items-center justify-between">
                  <span>Total Items</span>
                  <span className="font-semibold">{totalItems}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Total Quantity</span>
                  <span className="font-semibold">{totalQuantity}</span>
                </div>
                <div className="flex items-center justify-between border-t border-[#e5e7eb] pt-3">
                  <span className="font-semibold">Estimated Total</span>
                  <span className="font-semibold">{formatPrice(estimatedTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                className="mt-4 inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#8ea8cc] text-[13px] font-semibold text-white transition hover:bg-[#7997bf]"
              >
                <FileText size={15} />
                Submit Rate Contract Request
              </button>
            </div>

            <div className="rounded-[14px] border border-[#cfdef6] bg-[#eef5ff] p-4 shadow-sm">
              <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#5275a8]">
                <Info size={15} />
                Rate Contract Tips
              </h2>

              <ul className="mt-3 space-y-2 text-[12px] leading-[1.45] text-[#3967a4]">
                {rateContractTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#3967a4]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
