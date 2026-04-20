import { createElement, useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  Eye,
  FileText,
  Headset,
  Package,
  Plus,
  Search,
  Truck,
  Wallet,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  AUTH_CHANGED_EVENT,
  CART_CHANGED_EVENT,
  ENQUIRY_CHANGED_EVENT,
  ENQUIRY_HISTORY_CHANGED_EVENT,
  getCartItems,
  getCurrentUser,
  getEnquiryHistory,
  getEnquiryItems,
  getOrderHistory,
  ORDER_HISTORY_CHANGED_EVENT,
} from "../data/appCore";

const DASHBOARD_TABS = ["Overview", "Orders", "Enquiries"];

function parseAmount(value) {
  const numericValue = Number(String(value || "").replace(/[^\d.]/g, ""));
  return Number.isFinite(numericValue) ? numericValue : 0;
}

function formatAmount(value = 0) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function parseDashboardDate(value = "", createdAt = "") {
  if (createdAt) {
    const date = new Date(createdAt);
    if (!Number.isNaN(date.getTime())) return date;
  }

  const parts = String(value).split("/").map((part) => Number(part));
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) {
    return null;
  }

  const [day, month, year] = parts;
  const resolvedYear = year < 100 ? 2000 + year : year;
  const parsedDate = new Date(resolvedYear, month - 1, day);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

function getStatusClasses(tone = "neutral") {
  if (tone === "danger") {
    return "bg-[#ffefef] text-[#ff6b6b]";
  }

  if (tone === "accent") {
    return "bg-[#f3e8ff] text-[#7c3aed]";
  }

  return "bg-slate-100 text-slate-600";
}

function SummaryCard({ label, value, icon, accentClass }) {
  return (
    <div className="rounded-[8px] border border-[#e6e9ef] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-semibold text-[#667085]">{label}</p>
          <p className="mt-2 text-[28px] font-bold leading-none text-[#101828]">{value}</p>
        </div>
        <div className={`flex h-9 w-9 items-center justify-center rounded-[8px] ${accentClass}`}>
          {icon ? createElement(icon, { size: 18 }) : null}
        </div>
      </div>
    </div>
  );
}

function EmptyTableState({ message }) {
  return (
    <div className="rounded-[8px] border border-dashed border-[#d8dee8] bg-[#fafbfc] px-4 py-8 text-center text-[14px] text-[#667085]">
      {message}
    </div>
  );
}

function SectionCard({ children, className = "" }) {
  return (
    <div
      className={`overflow-hidden rounded-[8px] border border-[#dfe3ea] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}
    >
      {children}
    </div>
  );
}

function TableHeader({ title, viewAllTo, action }) {
  return (
    <div className="flex flex-col gap-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="text-[20px] font-bold text-[#111827]">{title}</h3>
      </div>
      <div className="flex items-center gap-4">
        {action}
        {viewAllTo ? (
          <Link
            to={viewAllTo}
            className="text-[15px] font-medium text-[#315efb] transition hover:text-[#1e46d6]"
          >
            View All
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function OrdersTable({ rows, preview = false }) {
  const navigate = useNavigate();
  const visibleRows = preview ? rows.slice(0, 1) : rows;

  if (!visibleRows.length) {
    return <EmptyTableState message="No recent orders available yet." />;
  }

  return (
    <div className="overflow-x-auto px-6 pb-6">
      <table className="min-w-full border-separate border-spacing-0 text-left">
        <thead>
          <tr className="bg-[#f3f4f6] text-[11px] font-semibold uppercase tracking-[0.02em] text-[#667085]">
            <th className="rounded-l-[8px] px-4 py-4">Order #</th>
            <th className="px-4 py-4">Date</th>
            <th className="px-4 py-4">Ship To</th>
            <th className="px-4 py-4">Order Total</th>
            <th className="px-4 py-4">Status</th>
            <th className="rounded-r-[8px] px-4 py-4">Action</th>
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((row) => (
            <tr key={row.id} className="text-[14px] text-[#111827]">
              <td className="border-b border-[#eef1f5] px-4 py-4 font-semibold">
                {row.orderNumber}
              </td>
              <td className="border-b border-[#eef1f5] px-4 py-4">{row.date}</td>
              <td className="border-b border-[#eef1f5] px-4 py-4 font-semibold lowercase">
                {row.shipTo}
              </td>
              <td className="border-b border-[#eef1f5] px-4 py-4 font-semibold">
                {row.orderTotalLabel}
              </td>
              <td className="border-b border-[#eef1f5] px-4 py-4">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${getStatusClasses(
                    row.statusTone
                  )}`}
                >
                  {row.status}
                </span>
              </td>
              <td className="border-b border-[#eef1f5] px-4 py-4">
                <div className="flex items-center gap-2 text-[#315efb]">
                  <button
                    type="button"
                    onClick={() => navigate("/track-orders")}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-[#eef4ff]"
                    aria-label={`View order ${row.orderNumber}`}
                  >
                    <Eye size={15} />
                  </button>
                  <span className="h-4 w-px bg-[#d7dce5]" />
                  <button
                    type="button"
                    onClick={() => navigate("/track-orders")}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#111827] transition hover:bg-slate-100"
                    aria-label={`Track order ${row.orderNumber}`}
                  >
                    <Truck size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EnquiriesTable({ rows }) {
  if (!rows.length) {
    return <EmptyTableState message="No recent enquiries available yet." />;
  }

  return (
    <div className="overflow-x-auto px-6 pb-6">
      <table className="min-w-full border-separate border-spacing-0 text-left">
        <thead>
          <tr className="bg-[#f3f4f6] text-[11px] font-semibold uppercase tracking-[0.02em] text-[#667085]">
            <th className="rounded-l-[8px] px-4 py-4">Enquiry #</th>
            <th className="px-4 py-4">Date</th>
            <th className="px-4 py-4">Type</th>
            <th className="px-4 py-4">Total</th>
            <th className="px-4 py-4">Status</th>
            <th className="rounded-r-[8px] px-4 py-4">Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="text-[14px] text-[#111827]">
              <td className="border-b border-[#eef1f5] px-4 py-4 font-semibold">
                {row.enquiryNumber || "—"}
              </td>
              <td className="border-b border-[#eef1f5] px-4 py-4">{row.date}</td>
              <td className="border-b border-[#eef1f5] px-4 py-4 font-semibold">
                {row.type}
              </td>
              <td className="border-b border-[#eef1f5] px-4 py-4 font-semibold">
                {row.totalLabel}
              </td>
              <td className="border-b border-[#eef1f5] px-4 py-4">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${getStatusClasses(
                    row.statusTone
                  )}`}
                >
                  {row.status}
                </span>
              </td>
              <td className="border-b border-[#eef1f5] px-4 py-4">
                <Link
                  to="/my-enquiries"
                  className="font-medium text-[#1f4ea3] transition hover:text-[#173a79]"
                >
                  View Details
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function QuickActionCard({ to, icon, label, helper, accentClass }) {
  return (
    <Link
      to={to}
      className="flex min-h-[92px] flex-col items-center justify-center rounded-[8px] border border-[#edf0f5] bg-[#f8fafc] px-4 py-5 text-center transition hover:border-[#d9e1ef] hover:bg-white"
    >
      <div className={`flex h-10 w-10 items-center justify-center rounded-[8px] ${accentClass}`}>
        {icon ? createElement(icon, { size: 18 }) : null}
      </div>
      <span className="mt-3 text-[14px] font-semibold text-[#344054]">{label}</span>
      <span className="mt-1 text-[12px] text-[#98a2b3]">{helper}</span>
    </Link>
  );
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser() || {});
  const [orders, setOrders] = useState(() => getOrderHistory());
  const [enquiries, setEnquiries] = useState(() => getEnquiryHistory());
  const [cartItems, setCartItems] = useState(getCartItems);
  const [enquiryItems, setEnquiryItems] = useState(getEnquiryItems);

  useEffect(() => {
    const syncDashboard = () => {
      setCurrentUser(getCurrentUser() || {});
      setOrders(getOrderHistory());
      setEnquiries(getEnquiryHistory());
      setCartItems(getCartItems());
      setEnquiryItems(getEnquiryItems());
    };

    window.addEventListener("storage", syncDashboard);
    window.addEventListener(AUTH_CHANGED_EVENT, syncDashboard);
    window.addEventListener(CART_CHANGED_EVENT, syncDashboard);
    window.addEventListener(ENQUIRY_CHANGED_EVENT, syncDashboard);
    window.addEventListener(ORDER_HISTORY_CHANGED_EVENT, syncDashboard);
    window.addEventListener(ENQUIRY_HISTORY_CHANGED_EVENT, syncDashboard);

    return () => {
      window.removeEventListener("storage", syncDashboard);
      window.removeEventListener(AUTH_CHANGED_EVENT, syncDashboard);
      window.removeEventListener(CART_CHANGED_EVENT, syncDashboard);
      window.removeEventListener(ENQUIRY_CHANGED_EVENT, syncDashboard);
      window.removeEventListener(ORDER_HISTORY_CHANGED_EVENT, syncDashboard);
      window.removeEventListener(ENQUIRY_HISTORY_CHANGED_EVENT, syncDashboard);
    };
  }, []);

  const displayName = currentUser.name || currentUser.email || "Customer";
  const userInitial = displayName.charAt(0).toUpperCase();

  const orderTotalSpent = useMemo(
    () => orders.reduce((sum, item) => sum + parseAmount(item.orderTotalValue || item.orderTotalLabel), 0),
    [orders]
  );

  const currentMonthSpend = useMemo(() => {
    const now = new Date();

    return orders.reduce((sum, item) => {
      const parsedDate = parseDashboardDate(item.date, item.createdAt);
      if (!parsedDate) return sum;
      if (
        parsedDate.getMonth() !== now.getMonth() ||
        parsedDate.getFullYear() !== now.getFullYear()
      ) {
        return sum;
      }

      return sum + parseAmount(item.orderTotalValue || item.orderTotalLabel);
    }, 0);
  }, [orders]);

  const summaryCards = useMemo(
    () => [
      {
        label: "Total Orders",
        value: String(orders.length),
        icon: Package,
        accentClass: "bg-[#eef4ff] text-[#4c7be8]",
      },
      {
        label: "Enquiries",
        value: String(enquiries.length),
        icon: ClipboardList,
        accentClass: "bg-[#eafbf0] text-[#38b56a]",
      },
      {
        label: "This month",
        value: formatAmount(currentMonthSpend),
        icon: FileText,
        accentClass: "bg-[#fff1ea] text-[#ff8b6b]",
      },
      {
        label: "Total Spent",
        value: formatAmount(orderTotalSpent),
        icon: Wallet,
        accentClass: "bg-[#f5ecff] text-[#b06af8]",
      },
    ],
    [currentMonthSpend, enquiries.length, orderTotalSpent, orders.length]
  );

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);
  const recentEnquiries = useMemo(() => enquiries.slice(0, 5), [enquiries]);
  const quickActions = useMemo(
    () => [
      {
        to: "/new-enquiry",
        icon: ClipboardList,
        label: "Create Enquiry",
        helper: `${enquiryItems.length} draft items`,
        accentClass: "bg-[#eef4ff] text-[#4c7be8]",
      },
      {
        to: "/more-categories",
        icon: Search,
        label: "Browse Category",
        helper: `${cartItems.length} cart items`,
        accentClass: "bg-[#eef4ff] text-[#4c7be8]",
      },
      {
        to: "/rate-contract",
        icon: FileText,
        label: "Request Quote",
        helper: "Bulk pricing support",
        accentClass: "bg-[#eef4ff] text-[#4c7be8]",
      },
      {
        to: "/support",
        icon: Headset,
        label: "Sales Rep",
        helper: "Talk to support",
        accentClass: "bg-[#eef4ff] text-[#4c7be8]",
      },
    ],
    [cartItems.length, enquiryItems.length]
  );

  const ordersAction = (
    <Link
      to="/"
      className="inline-flex h-[56px] items-center gap-3 rounded-[8px] bg-[#224f8f] px-6 text-[18px] font-semibold text-white transition hover:bg-[#1b4379]"
    >
      <Plus size={22} />
      New Order
    </Link>
  );

  const enquiriesAction = (
    <Link
      to="/new-enquiry"
      className="inline-flex h-[56px] items-center gap-3 rounded-[8px] bg-[#1ea847] px-6 text-[18px] font-semibold text-white transition hover:bg-[#18873a]"
    >
      <Plus size={22} />
      New Enquiry
    </Link>
  );

  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
      <div className="page-shell">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-[34px] font-semibold text-[#101828]">Dashboard</h1>
            <p className="mt-1 text-[16px] text-[#475467]">Welcome back, {displayName}</p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-[8px] bg-transparent">
            <div className="text-right">
              <p className="text-[14px] font-semibold text-[#101828]">Personal Account</p>
              <span className="mt-1 inline-flex rounded-full bg-[#dcfce7] px-2.5 py-1 text-[11px] font-semibold text-[#16a34a]">
                B2C Account
              </span>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2f67e8] text-[14px] font-semibold text-white">
              {userInitial}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <SummaryCard key={card.label} {...card} />
          ))}
        </div>

        <SectionCard className="mt-6">
          <div className="border-b border-[#e6e9ef] px-6">
            <div className="flex flex-wrap gap-9">
              {DASHBOARD_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`border-b-2 px-0 py-4 text-[15px] font-medium transition ${
                    activeTab === tab
                      ? "border-[#315efb] text-[#315efb]"
                      : "border-transparent text-[#667085] hover:text-[#344054]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {activeTab === "Overview" ? (
            <div>
              <div className="px-6 py-6">
                <h2 className="text-[24px] font-bold text-[#111827]">Quick Actions</h2>
                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {quickActions.map((action) => (
                    <QuickActionCard key={action.label} {...action} />
                  ))}
                </div>
              </div>

              <div className="border-t border-[#eef1f5]">
                <TableHeader title="Recent Orders" viewAllTo="/my-orders" />
                <OrdersTable rows={recentOrders} preview />
              </div>
            </div>
          ) : null}

          {activeTab === "Orders" ? (
            <div>
              <TableHeader
                title="Order Management"
                viewAllTo="/my-orders"
                action={ordersAction}
              />
              <div className="px-6 pb-3">
                <h3 className="text-[22px] font-bold text-[#111827]">Recent Orders</h3>
              </div>
              <OrdersTable rows={recentOrders} />
            </div>
          ) : null}

          {activeTab === "Enquiries" ? (
            <div>
              <TableHeader
                title="Enquiries Management"
                viewAllTo="/my-enquiries"
                action={enquiriesAction}
              />
              <div className="px-6 pb-3">
                <h3 className="text-[22px] font-bold text-[#111827]">Recent Enquiries</h3>
              </div>
              <EnquiriesTable rows={recentEnquiries} />
            </div>
          ) : null}
        </SectionCard>
      </div>
    </section>
  );
}
