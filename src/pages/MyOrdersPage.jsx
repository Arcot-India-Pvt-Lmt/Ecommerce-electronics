import { useEffect, useState } from "react";
import { AlertTriangle, Eye, Plus, Search, Truck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AUTH_CHANGED_EVENT,
  getOrderHistory,
  ORDER_HISTORY_CHANGED_EVENT,
} from "../data/appCore";

function getStatusClasses(tone = "neutral") {
  if (tone === "danger") {
    return "bg-[#ffefef] text-[#ff6b6b]";
  }

  return "bg-slate-100 text-slate-600";
}

export default function MyOrdersPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isTrack = location.pathname === "/track-orders";
  const pageTitle = isTrack ? "Track Orders" : "My Orders";
  const pageDescription = isTrack
    ? "Review your order status and shipment progress"
    : "View, track, and review recent order activity";
  const [orders, setOrders] = useState(() => getOrderHistory());

  useEffect(() => {
    const syncOrders = () => setOrders(getOrderHistory());

    window.addEventListener("storage", syncOrders);
    window.addEventListener(AUTH_CHANGED_EVENT, syncOrders);
    window.addEventListener(ORDER_HISTORY_CHANGED_EVENT, syncOrders);

    return () => {
      window.removeEventListener("storage", syncOrders);
      window.removeEventListener(AUTH_CHANGED_EVENT, syncOrders);
      window.removeEventListener(ORDER_HISTORY_CHANGED_EVENT, syncOrders);
    };
  }, []);

  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
      <div className="page-shell">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-[25px] font-bold tracking-tight text-black sm:text-[28px]">
              {pageTitle}
            </h1>
            <p className="mt-2 text-[14px] font-medium text-slate-600 sm:text-[15px]">
              {pageDescription}
            </p>
          </div>

          <Link
            to="/"
            className="inline-flex h-[42px] items-center gap-2 rounded-[10px] bg-[#275ea8] px-4 text-[13px] font-semibold text-white transition hover:bg-[#1e4d8a]"
          >
            <Plus size={15} />
            New Order
          </Link>
        </div>

        <div className="mt-6 overflow-hidden rounded-[12px] border border-[#dde3ea] bg-white">
          <div className="border-b border-[#e7ebf0] px-5 py-4">
            <p className="text-[18px] font-semibold text-[#111827]">Recent Orders</p>
          </div>

          <div className="px-5 py-4">
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-0 text-left">
                <thead>
                  <tr className="bg-[#f3f4f6] text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6b7280]">
                    <th className="rounded-l-[4px] px-3 py-2.5">Order #</th>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Ship To</th>
                    <th className="px-3 py-2.5">Order Total</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="rounded-r-[4px] px-3 py-2.5">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((row) => (
                    <tr key={row.id} className="text-[13px] text-[#1f2937]">
                      <td className="border-b border-[#eef1f5] px-3 py-3 font-semibold">
                        {row.orderNumber}
                      </td>
                      <td className="border-b border-[#eef1f5] px-3 py-3">{row.date}</td>
                      <td className="border-b border-[#eef1f5] px-3 py-3 font-semibold lowercase">
                        {row.shipTo}
                      </td>
                      <td className="border-b border-[#eef1f5] px-3 py-3 font-semibold">
                        {row.orderTotalLabel}
                      </td>
                      <td className="border-b border-[#eef1f5] px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-1 text-[11px] font-semibold ${getStatusClasses(
                            row.statusTone
                          )}`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="border-b border-[#eef1f5] px-3 py-3">
                        <div className="flex items-center gap-2 text-[#5b7ddc]">
                          <button
                            type="button"
                            onClick={() => navigate("/track-orders")}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-[#eef4ff]"
                          >
                            <Eye size={14} />
                          </button>
                          <span className="h-3.5 w-px bg-[#d7dce5]" />
                          <button
                            type="button"
                            onClick={() => navigate("/track-orders")}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#111827] transition hover:bg-slate-100"
                          >
                            <Truck size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {isTrack ? (
              <div className="mt-4 rounded-[10px] border border-[#e5e7eb] bg-[#fafafa] px-4 py-3 text-[13px] text-slate-600">
                Tracking details are using the same safe frontend order history source until a real backend flow is connected.
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-8 flex min-h-[72px] items-center gap-4 rounded-xl border border-[#d1d5db] bg-[#f3f4f6] px-5">
          <AlertTriangle size={24} className="text-[#374151]" />
          <p className="text-[16px] font-semibold text-[#374151]">
            No live order API is connected yet. This page is using the same project-local order history preview as the dashboard.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/")}
          className="mt-5 inline-flex h-[44px] items-center gap-2 rounded-[10px] border border-[#d1d5db] bg-white px-5 text-[14px] font-semibold text-[#374151] transition hover:bg-[#fafafa]"
        >
          <Search size={16} />
          Search Products
        </button>
      </div>
    </section>
  );
}
