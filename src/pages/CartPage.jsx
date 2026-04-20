import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import {
  Trash2,
  Minus,
  Plus,
  Truck,
  Mail,
  FileText,
  Shield,
  Search,
  Upload,
  CreditCard,
} from "lucide-react";
import {
  AUTH_CHANGED_EVENT,
  CART_CHANGED_EVENT,
  clearCartItems,
  getCartItems,
  removeCartItem as removeStoredCartItem,
  updateCartItemQuantity,
} from "../data/appCore";

function formatPrice(value) {
  const num = Number(value || 0);
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function CartPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  void state;

  const [cartItems, setCartItems] = useState(getCartItems);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const syncCart = () => setCartItems(getCartItems());

    window.addEventListener("storage", syncCart);
    window.addEventListener(CART_CHANGED_EVENT, syncCart);
    window.addEventListener(AUTH_CHANGED_EVENT, syncCart);

    return () => {
      window.removeEventListener("storage", syncCart);
      window.removeEventListener(CART_CHANGED_EVENT, syncCart);
      window.removeEventListener(AUTH_CHANGED_EVENT, syncCart);
    };
  }, []);

  const updateQty = (id, type) => {
    const currentItem = cartItems.find((item) => item.id === id);
    if (!currentItem) return;

    const nextQty = type === "dec" ? currentItem.qty - 1 : currentItem.qty + 1;
    setCartItems(updateCartItemQuantity(id, nextQty));
  };

  const removeItem = (id) => {
    setCartItems(removeStoredCartItem(id));
  };

  const emptyCart = () => {
    setCartItems(clearCartItems());
    setStatusMessage("Cart cleared successfully.");
  };

  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  }, [cartItems]);
  const totalQuantity = useMemo(
    () => cartItems.reduce((sum, item) => sum + (item.qty || 0), 0),
    [cartItems]
  );

  const gst = subtotal * 0.18;
  const grandTotal = subtotal + gst;

  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
      <div className="page-shell">
        <h1 className="text-[24px] font-bold leading-none text-black md:text-[30px]">
          Cart
        </h1>

        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_344px] 2xl:grid-cols-[minmax(0,1fr)_372px]">
          <div className="min-w-0 space-y-5">
            {statusMessage ? (
              <div className="rounded-[12px] border border-slate-200 bg-white px-4 py-3 text-[14px] font-medium text-slate-700 shadow-sm">
                {statusMessage}
              </div>
            ) : null}

            <div className="overflow-hidden rounded-[14px] border border-[#d9dee5] bg-white shadow-sm">
              <div className="border-b border-[#e5e7eb] px-4 py-4 sm:px-5">
                <h2 className="text-[18px] font-bold text-[#111827] md:text-[19px]">
                  Cart Items ({totalQuantity})
                </h2>
                <p className="mt-1 text-[13px] text-slate-500">
                  {cartItems.length} saved {cartItems.length === 1 ? "line" : "lines"}
                </p>
              </div>

              <div className="p-4 sm:p-5">
                {cartItems.length === 0 ? (
                  <div className="rounded-[12px] border border-dashed border-[#cbd5e1] bg-[#fafafa] px-6 py-14 text-center">
                    <p className="text-[20px] font-semibold text-[#111827]">
                      Your cart is empty
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(-1)}
                      className="mt-5 rounded-[10px] bg-[#111111] px-6 py-3 text-[15px] font-semibold text-white"
                    >
                      Continue Shopping
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {cartItems.map((item) => {
                      const lineSubtotal = item.price * item.qty;
                      const lineGst = lineSubtotal * 0.18;
                      const lineTotal = lineSubtotal + lineGst;

                      return (
                        <div
                          key={item.id}
                          className="rounded-[14px] border border-[#e3e7ec] bg-[#f8f8f8] p-4"
                        >
                          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                            <div className="flex min-w-0 flex-1 gap-4 sm:gap-5">
                              <div className="flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-[8px] bg-white sm:h-[96px] sm:w-[96px]">
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="max-h-[68px] w-auto object-contain sm:max-h-[82px]"
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <h3 className="text-[15px] font-semibold leading-[1.45] text-[#111827] sm:text-[16px]">
                                  {item.title}
                                </h3>

                                <p className="mt-2 text-[14px] text-[#667085]">
                                  Ref No: {item.code}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between xl:flex-col xl:items-end">
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                className="self-end text-[#7b8794] transition hover:text-[#111111]"
                              >
                                <Trash2 size={20} />
                              </button>

                              <div className="flex h-[42px] items-center rounded-[10px] border-2 border-black bg-white px-2.5">
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.id, "dec")}
                                  className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white"
                                >
                                  <Minus size={15} />
                                </button>

                                <span className="flex w-[44px] items-center justify-center text-[15px] font-medium text-[#111827]">
                                  {item.qty}
                                </span>

                                <button
                                  type="button"
                                  onClick={() => updateQty(item.id, "inc")}
                                  className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white"
                                >
                                  <Plus size={15} />
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-3">
                            {item.oldPrice > 0 && (
                              <span className="text-[17px] font-semibold text-[#6b7280] line-through">
                                {formatPrice(item.oldPrice)}
                              </span>
                            )}

                            <span className="rounded-full bg-[#e5e7eb] px-4 py-1.5 text-[14px] font-semibold text-[#111111]">
                              {item.discountLabel}
                            </span>

                            <span className="text-[18px] font-bold text-[#111111]">
                              {formatPrice(item.price)}
                            </span>
                          </div>

                          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                            <div className="rounded-[12px] border border-[#d1d5db] bg-[#f5f5f5] p-4">
                              <div className="flex items-start gap-3">
                                <Truck size={20} className="mt-1 text-[#111111]" />
                                <div>
                                <h4 className="text-[15px] font-semibold text-[#111111]">
                                    Dispatch Information
                                  </h4>
                                  <p className="mt-1 text-[14px] leading-[1.55] text-[#111111]">
                                    {item.dispatch}
                                  </p>
                                  <p className="mt-1 text-[14px] font-semibold text-[#111111]">
                                    Expected : {item.expected}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="rounded-[12px] border border-[#d8dde5] bg-white p-4">
                              <div className="space-y-2 border-b border-[#e5e7eb] pb-3">
                                <div className="flex items-center justify-between text-[16px] font-semibold text-[#374151]">
                                  <span>Subtotal:</span>
                                  <span>{formatPrice(lineSubtotal)}</span>
                                </div>
                                <div className="flex items-center justify-between text-[16px] font-semibold text-[#6b7280]">
                                  <span>GST (18%):</span>
                                  <span>{formatPrice(lineGst)}</span>
                                </div>
                              </div>

                              <div className="mt-4 flex items-center justify-between text-[18px] font-bold">
                                <span className="text-[#111827]">
                                  Total (Incl. GST):
                                </span>
                                <span className="text-[#374151]">
                                  {formatPrice(lineTotal)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {cartItems.length > 0 && (
              <div className="rounded-[14px] border border-[#d9dee5] bg-white p-5 shadow-sm">
                <div className="mb-4 rounded-[12px] border border-amber-200 bg-amber-50 px-4 py-3 text-[14px] text-amber-700">
                  Cart checkout, coupon, sharing, and import actions are unavailable in this frontend preview.
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto">
                    <button
                      type="button"
                      disabled
                      className="inline-flex h-[44px] cursor-not-allowed items-center gap-2 rounded-[10px] border border-[#d1d5db] bg-slate-100 px-5 text-[15px] font-semibold text-slate-400"
                    >
                      <Mail size={17} />
                      Email Cart
                    </button>

                    <button
                      type="button"
                      disabled
                      className="inline-flex h-[44px] cursor-not-allowed items-center gap-2 rounded-[10px] border border-[#d1d5db] bg-slate-100 px-5 text-[15px] font-semibold text-slate-400"
                    >
                      <FileText size={17} />
                      Proforma Invoice
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={emptyCart}
                    className="inline-flex h-[44px] items-center gap-2 rounded-[10px] border border-[#111111] bg-white px-5 text-[15px] font-semibold text-[#111111] transition hover:bg-[#fafafa]"
                  >
                    <Trash2 size={17} />
                    Empty Cart
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex h-[46px] items-center gap-2 rounded-[12px] bg-[#374151] px-5 text-[14px] font-semibold text-white transition hover:bg-[#111111]"
              >
                <Search size={20} />
                Add Products
              </button>

              <button
                type="button"
                disabled
                className="inline-flex h-[46px] cursor-not-allowed items-center gap-2 rounded-[12px] bg-slate-300 px-5 text-[14px] font-semibold text-white"
              >
                <Upload size={20} />
                Import List
              </button>
            </div>
          </div>

          <div className="min-w-0">
              <div className="rounded-[14px] border border-[#d9dee5] bg-white p-4 shadow-sm xl:sticky xl:top-6 sm:p-5">
              <h2 className="text-[18px] font-bold text-[#111827]">
                Order Summary
              </h2>

              <div className="mt-6 rounded-[12px] border border-[#dfe3e8] bg-[#fafafa] p-4">
                <h3 className="text-[16px] font-bold leading-[1.4] text-[#4b5563]">
                  Estimate Shipping and Tax
                </h3>
                <p className="mt-1 text-[15px] font-semibold leading-[1.45] text-[#111827]">
                  Mylavaram, ANDHRA PRADESH
                </p>

                <label className="mt-3 block text-[14px] font-semibold text-[#111827]">
                  Zip/Postal Code <span className="text-slate-500">*</span>
                </label>

                <input
                  type="text"
                  defaultValue="521228"
                  className="mt-2 h-[46px] w-full rounded-[8px] border border-[#c3cbd7] bg-white px-4 text-[15px] outline-none"
                />
              </div>

              <div className="mt-5 rounded-[12px] border border-[#dfe3e8] bg-[#fafafa] p-4">
                <h3 className="text-[16px] font-bold text-[#4b5563]">
                  Coupon Code
                </h3>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    placeholder="Enter Coupon code"
                    className="h-[46px] flex-1 rounded-[8px] border border-[#c3cbd7] bg-white px-4 text-[15px] outline-none"
                  />
                  <button
                    type="button"
                    disabled
                    className="h-[46px] cursor-not-allowed rounded-[8px] bg-slate-300 px-5 text-[15px] font-semibold text-white"
                  >
                    Apply
                  </button>
                </div>
              </div>

              <div className="mt-6 border-t border-[#d1d5db] pt-5">
                <div className="space-y-3 border-b border-[#d1d5db] pb-4">
                  <div className="flex items-center justify-between text-[16px] text-[#111827]">
                    <span>Subtotal</span>
                    <span className="font-semibold">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[16px] text-[#111827]">
                    <span>GST (18%)</span>
                    <span className="font-semibold">{formatPrice(gst)}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-[17px] font-bold text-[#111827]">
                  <span>Order Total</span>
                  <span>{formatPrice(grandTotal)}</span>
                </div>

                <button
                  type="button"
                  disabled
                  className="mt-7 inline-flex h-[52px] w-full cursor-not-allowed items-center justify-center gap-3 rounded-[12px] bg-slate-300 text-[15px] font-semibold text-white"
                >
                  <CreditCard size={18} />
                  Checkout Unavailable
                </button>

                <div className="mt-4 flex items-center justify-center gap-2 text-[13px] font-semibold text-[#6b7280]">
                  <Shield size={16} />
                  Secure checkout with SSL encryption
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
