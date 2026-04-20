import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  MapPin,
  Search,
  ShoppingCart,
  Menu,
  ChevronDown,
  ChevronRight,
  Package,
  FileText,
  Truck,
  Settings,
  Home,
  CreditCard,
  LogOut,
  MessageCircle,
  Phone,
  Building2,
  X,
  ClipboardList,
  User,
  UserRound,
  Headset,
  Info,
  RotateCcw,
  ShieldCheck,
  FolderOpen,
  Bolt,
  Cable,
  Cog,
  Lightbulb,
  Fan,
  Wrench,
  Gauge,
  Boxes,
  Heart,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/AI LOGO (2).png";
import {
  accountMenuLinks,
  shopAllHelpLinks,
  shopAllShortcutLinks,
  settingsLinks,
} from "../data/storeData";
import {
  CART_CHANGED_EVENT,
  ENQUIRY_CHANGED_EVENT,
  getCartItems,
  getEnquiryItems,
  AUTH_CHANGED_EVENT,
  getAccountRedirectState,
  getAuthState,
  signOutUser,
  buildBrandNavigation,
  buildProductTypeNavigation,
  getCategoryNavigationData,
  splitCategoryNavigationByWidth,
} from "../data/appCore";
import { companyContact } from "../data/contactData";

/* =========================
   HELPERS
========================= *//* =========================
   HELPERS
========================= */
const TOTAL_COLUMNS = 4;
const ITEMS_PER_COLUMN = 11;

const slugify = (value = "") =>
  value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\//g, "-")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const navIconMap = {
  Package,
  FileText,
  Truck,
  Settings,
  Home,
  CreditCard,
  Heart,
};

const drawerLinkIconMap = {
  ClipboardList,
  FileText,
  Headset,
  Info,
  RotateCcw,
  Truck,
  ShieldCheck,
};

const sidebarCategoryIconMap = {
  "Low Voltage Switchgears": Bolt,
  "Control Gear & Signalling Devices": Cog,
  "Switches and Sockets": Boxes,
  "Wires & Cables": Cable,
  "Industrial Automation": Settings,
  "Meters": Gauge,
  "LED Lights": Lightbulb,
  Fans: Fan,
  "Testing & Measuring Instruments": Gauge,
  "Hand Tools": Wrench,
  More: FolderOpen,
};

function splitIntoColumns(links, itemsPerColumn = ITEMS_PER_COLUMN) {
  const cols = [];
  for (let i = 0; i < links.length; i += itemsPerColumn) {
    cols.push({ links: links.slice(i, i + itemsPerColumn) });
  }
  return cols;
}

function getDisplaySections(item) {
  if (!item) return [];

  if (item.label === "Wires & Cables") {
    const allLinks = item.sections.flatMap((section) => section.links);
    return splitIntoColumns(allLinks, ITEMS_PER_COLUMN);
  }

  return item.sections;
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialAuthState = getAuthState();

  const [activeMenu, setActiveMenu] = useState(null);
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);

  const [showLocationBox, setShowLocationBox] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [showEnquiryMenu, setShowEnquiryMenu] = useState(false);
  const [showCartMenu, setShowCartMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showShopAllSidebar, setShowShopAllSidebar] = useState(false);
  const [shopAllMenuPath, setShopAllMenuPath] = useState([]);

  const [enquiryItems, setEnquiryItems] = useState(getEnquiryItems);
  const [cartItems, setCartItems] = useState(getCartItems);

  const [pincode, setPincode] = useState(
    localStorage.getItem("deliveryPincode") || "521228"
  );
  const [inputPincode, setInputPincode] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1536
  );

  const [isLoggedIn, setIsLoggedIn] = useState(initialAuthState.isLoggedIn);
  const [userData, setUserData] = useState(initialAuthState.currentUser || {});

  const locationRef = useRef(null);
  const accountRef = useRef(null);
  const modalContentRef = useRef(null);
  const enquiryRef = useRef(null);
  const cartRef = useRef(null);
  const desktopNavRef = useRef(null);
  function closeSignInModal() {
    setShowSignInModal(false);
  }

  function syncAuthFromStorage() {
    const authState = getAuthState();
    setIsLoggedIn(authState.isLoggedIn);
    setUserData(authState.currentUser || {});
  }

  function syncCollectionsFromStorage() {
    setCartItems(getCartItems());
    setEnquiryItems(getEnquiryItems());
  }

  function openLoginPage(mode = "signin") {
    closeSignInModal();
    navigate("/login", {
      state: {
        mode,
        redirectTo: "/",
      },
    });
  }
  function openRegisterPage() {
    closeSignInModal();
    navigate("/register", {
      state: {
        redirectTo: "/",
      },
    });
  }

  function redirectToLogin(redirectTo = location.pathname) {
    setShowAccountMenu(false);
    setShowEnquiryMenu(false);
    setShowCartMenu(false);
    setShowShopAllSidebar(false);
    setMobileMenuOpen(false);
    closeSignInModal();
    const nextRoute = getAccountRedirectState(redirectTo === "/login" ? "/" : redirectTo);
    navigate(nextRoute.path, { state: nextRoute.state });
  }

  function ensureProtectedAccess(redirectTo) {
    if (isLoggedIn) return true;
    redirectToLogin(redirectTo);
    return false;
  }
  function closeShopAllSidebar() {
    setShopAllMenuPath([]);
    setShowShopAllSidebar(false);
  }

  function handleShopAllClick() {
    setActiveMenu(null);
    setHoveredCategory(null);
    setActiveCategory(null);
    setShowLocationBox(false);
    setShowAccountMenu(false);
    setShowEnquiryMenu(false);
    setShowCartMenu(false);
    setShopAllMenuPath([]);
    setShowShopAllSidebar(true);
  }

  function closeDesktopCategoryMenus() {
    setHoveredCategory(null);
    setActiveCategory(null);
  }

  function handleDesktopCategoryHover(item) {
    if (!item?.sections?.length || activeCategory) return;
    setHoveredCategory(item.label);
  }

  function handleDesktopCategoryClick(item) {
    if (item?.label === "Shop by Brands" && item?.route) {
      navigate(item.route);
      setActiveMenu(null);
      closeDesktopCategoryMenus();
      return;
    }

    if (!item?.sections?.length) {
      handleMenuMainClick(item);
      closeDesktopCategoryMenus();
      return;
    }

    setHoveredCategory(null);
    setActiveCategory((current) => (current === item.label ? null : item.label));
  }

  const navigationData = useMemo(() => getCategoryNavigationData(), []);
  const { shopAllItem, brandItem, moreItem, categories } = navigationData;
  const { visibleCategories } = useMemo(
    () => splitCategoryNavigationByWidth(categories, viewportWidth),
    [categories, viewportWidth]
  );
  const desktopDropdownItems = useMemo(
    () => [...visibleCategories, brandItem].filter((item) => item?.sections?.length),
    [visibleCategories, brandItem]
  );

  const visibleDesktopCategory = activeCategory || hoveredCategory;
  const activeItem = useMemo(
    () =>
      desktopDropdownItems.find((item) => item.label === visibleDesktopCategory) ||
      null,
    [desktopDropdownItems, visibleDesktopCategory]
  );

  const hasDropdown = !!activeItem?.sections?.length;
  const displaySections = getDisplaySections(activeItem);

  const shopAllMenu = shopAllItem;
  const categoryMenus = categories;
  const centerMenus = visibleCategories;
  const rightMenus = [brandItem, moreItem].filter(Boolean);
  const mobileMenuItems = [shopAllItem, ...categories, brandItem, moreItem].filter(Boolean);
  const sidebarCategoryRows = useMemo(
    () =>
      categoryMenus.map((item) => ({
        ...item,
        Icon: sidebarCategoryIconMap[item.label] || FolderOpen,
      })),
    [categoryMenus]
  );
  const shopAllRootMenu = useMemo(
    () => ({
      title: "Main Menu",
      items: sidebarCategoryRows.map((item) => ({
        id: item.label,
        label: item.label,
        Icon: item.Icon,
        route: item.route,
        children: (item.sections || []).flatMap((section) => section.links || []),
      })),
    }),
    [sidebarCategoryRows]
  );
  const shopAllCurrentMenu = useMemo(() => {
    if (!shopAllMenuPath.length) {
      return shopAllRootMenu;
    }

    const selectedCategory = sidebarCategoryRows.find(
      (item) => item.label === shopAllMenuPath[shopAllMenuPath.length - 1]
    );

    if (!selectedCategory) {
      return shopAllRootMenu;
    }

    return {
      title: selectedCategory.label,
      items: (selectedCategory.sections || [])
        .flatMap((section) => section.links || [])
        .map((link, index) => ({
          id: `${selectedCategory.label}-${link}-${index}`,
          label: link,
          isSeeMore: link.toLowerCase() === "see more",
          parentLabel: selectedCategory.label,
        })),
    };
  }, [shopAllMenuPath, shopAllRootMenu, sidebarCategoryRows]);
  const sidebarBrandLinks = useMemo(
    () =>
      Array.from(
        new Set(
          (brandItem?.sections || []).flatMap((section) => section.links || []).filter(Boolean)
        )
      ),
    [brandItem]
  );
  const dashboardLinks = useMemo(
    () => [...accountMenuLinks, ...settingsLinks].slice(0, 5),
    []
  );
  const cartItemCount = useMemo(() => cartItems.length, [cartItems]);
  const enquiryItemCount = useMemo(() => enquiryItems.length, [enquiryItems]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (locationRef.current && !locationRef.current.contains(event.target)) {
        setShowLocationBox(false);
      }

      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setShowAccountMenu(false);
      }

      if (enquiryRef.current && !enquiryRef.current.contains(event.target)) {
        setShowEnquiryMenu(false);
      }

      if (cartRef.current && !cartRef.current.contains(event.target)) {
        setShowCartMenu(false);
      }

      if (desktopNavRef.current && !desktopNavRef.current.contains(event.target)) {
        closeDesktopCategoryMenus();
      }

      if (
        showSignInModal &&
        modalContentRef.current &&
        !modalContentRef.current.contains(event.target)
      ) {
        closeSignInModal();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showSignInModal]);

  useEffect(() => {
    function handleAuthChange() {
      syncAuthFromStorage();
      syncCollectionsFromStorage();
    }

    window.addEventListener("storage", handleAuthChange);
    window.addEventListener(AUTH_CHANGED_EVENT, handleAuthChange);

    return () => {
      window.removeEventListener("storage", handleAuthChange);
      window.removeEventListener(AUTH_CHANGED_EVENT, handleAuthChange);
    };
  }, []);

  useEffect(() => {
    function handleCollectionChange() {
      syncCollectionsFromStorage();
    }

    window.addEventListener("storage", handleCollectionChange);
    window.addEventListener(CART_CHANGED_EVENT, handleCollectionChange);
    window.addEventListener(ENQUIRY_CHANGED_EVENT, handleCollectionChange);

    return () => {
      window.removeEventListener("storage", handleCollectionChange);
      window.removeEventListener(CART_CHANGED_EVENT, handleCollectionChange);
      window.removeEventListener(ENQUIRY_CHANGED_EVENT, handleCollectionChange);
    };
  }, []);

  useEffect(() => {
    function handleResize() {
      setViewportWidth(window.innerWidth);
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!showShopAllSidebar) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleSidebarKeyDown(event) {
      if (event.key === "Escape") {
        closeShopAllSidebar();
      }
    }

    window.addEventListener("keydown", handleSidebarKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleSidebarKeyDown);
    };
  }, [showShopAllSidebar]);

  useEffect(() => {
    if (
      activeCategory &&
      !desktopDropdownItems.some((item) => item.label === activeCategory)
    ) {
      setActiveCategory(null);
    }

    if (
      hoveredCategory &&
      !desktopDropdownItems.some((item) => item.label === hoveredCategory)
    ) {
      setHoveredCategory(null);
    }
  }, [activeCategory, hoveredCategory, desktopDropdownItems]);

  const handleMenuMainClick = (item) => {
    const route = item.route;
    setActiveMenu(item.sections?.length ? item.label : null);

    if (!item.sections?.length && route) {
      navigate(route);
      setMobileMenuOpen(false);
    }
  };

  const handleDropdownItemClick = (parentLabel, link) => {
    if (parentLabel === "Shop by Brands") {
      const nextRoute = buildBrandNavigation(link);
      navigate(nextRoute.href, { state: nextRoute.state });
      setActiveMenu(null);
      closeDesktopCategoryMenus();
      setMobileMenuOpen(false);
      return;
    }

    if (link.toLowerCase() === "see more") {
      const parentItem = categoryMenus.find((item) => item.label === parentLabel);
      navigate(parentItem?.route || `/category/${slugify(parentLabel)}`, {
        state: {
          selectedCategoryKey: parentLabel,
          source: "navbar-see-more",
        },
      });
      setActiveMenu(null);
      closeDesktopCategoryMenus();
      setMobileMenuOpen(false);
      return;
    }

    const productName = link.includes(" - ")
      ? link.split(" - ")[0].trim()
      : link.trim();

    const nextRoute = buildProductTypeNavigation(productName, parentLabel);
    navigate(nextRoute.href, {
      state: nextRoute.state,
    });

    setActiveMenu(null);
    closeDesktopCategoryMenus();
    setMobileMenuOpen(false);
  };


  function handleSidebarMenuNavigate(item) {
    const route = item.route;
    if (!route) return;
    navigate(route);
    setShowShopAllSidebar(false);
    setMobileMenuOpen(false);
  }

  function handleShopAllLinkClick(parentLabel, link) {
    handleDropdownItemClick(parentLabel, link);
    setShowShopAllSidebar(false);
  }
  function handleShopAllMenuItemClick(item) {
    if (item?.children?.length) {
      setShopAllMenuPath((current) => [...current, item.label]);
      return;
    }

    if (item?.route) {
      handleSidebarMenuNavigate(item);
    }
  }

  function handleShopAllMenuBack() {
    setShopAllMenuPath((current) => current.slice(0, -1));
  }
  const handleUpdateLocation = () => {
    if (!inputPincode.trim()) return;
    const newPincode = inputPincode.trim();
    setPincode(newPincode);
    localStorage.setItem("deliveryPincode", newPincode);
    setShowLocationBox(false);
    setInputPincode("");
  };

  const handleSignOut = () => {
    setIsLoggedIn(false);
    setShowAccountMenu(false);
    setShowShopAllSidebar(false);
    setUserData({});
    signOutUser();
  };

  const handleSearch = () => {
    const value = searchQuery.trim();
    if (!value) return;
    navigate(`/search?query=${encodeURIComponent(value)}`);
    setMobileMenuOpen(false);
  };

  const displayUserName =
    userData.name || userData.mobile || userData.email || "My Account";
  const renderMenuButton = (item, extraClass = "") => {
    const isShopAll = item.label === "Shop All";
    const isActive = isShopAll
      ? showShopAllSidebar
      : visibleDesktopCategory === item.label;
    const hasDrop = item.sections && item.sections.length > 0;

    return (
      <div
        key={item.label}
        className={`shrink-0 ${extraClass}`}
        onMouseEnter={() => hasDrop && !isShopAll && handleDesktopCategoryHover(item)}
      >
        <button
          type="button"
          onClick={() =>
            isShopAll ? handleShopAllClick() : handleDesktopCategoryClick(item)
          }
          className={`flex h-[38px] items-center gap-[5px] whitespace-nowrap border-b-2 px-1.5 text-[10.5px] font-medium leading-none transition xl:px-2 ${isActive
            ? "border-slate-900 text-slate-900"
            : "border-transparent text-slate-700 hover:border-slate-900 hover:text-slate-900"
            }`}
        >
          {item.icon === "menu" && (
            <Menu size={15} strokeWidth={2.2} className="shrink-0" />
          )}
          <span className="whitespace-nowrap">{item.label}</span>
          {hasDrop && !isShopAll && (
            <ChevronDown
              size={12}
              className={`shrink-0 transition ${isActive ? "rotate-180 text-slate-900" : ""
                }`}
            />
          )}
        </button>
      </div>
    );
  };

  return (
    <>
      <header className=" sticky top-0 z-50 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
        <div className="border-b border-slate-200">
          <div className="site-shell px-0">
            <div className="flex flex-wrap items-center gap-2.5 py-2.5 sm:min-h-[72px] lg:flex-nowrap lg:gap-3 lg:py-0 max-[1439px]:gap-2.5 max-[1439px]:sm:min-h-[68px]">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-slate-300 hover:bg-white sm:h-11 sm:w-11 lg:hidden"
              >
                <Menu size={20} />
              </button>

              <div className="flex min-w-0 flex-1 items-center justify-center sm:flex-none sm:justify-start sm:w-[146px] lg:w-[154px] xl:w-[166px] max-[1439px]:lg:w-[148px]">
                <Link
                  to="/"
                  className="flex h-[44px] items-center justify-center sm:h-[48px] sm:justify-start lg:h-[46px]"
                >
                  <img
                    src={logo}
                    alt="Glowtronics Logo"
                    className="brand-logo-nav mx-auto sm:mx-0 h-[34px] sm:h-[40px] lg:h-[46px] xl:h-[50px] w-auto object-contain"
                  />
                </Link>
              </div>

              <div ref={locationRef} className="relative hidden lg:block lg:w-[182px] xl:w-[206px] max-[1439px]:lg:w-[168px] max-[1439px]:xl:w-[186px]">
                <button
                  type="button"
                  onClick={() => setShowLocationBox((prev) => !prev)}
                  className="flex h-[46px] w-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-left transition hover:border-slate-300 hover:bg-white max-[1439px]:gap-2 max-[1439px]:px-3.5"
                >
                  <MapPin
                    className="shrink-0 text-[#111827]"
                    size={22}
                    strokeWidth={1.9}
                  />

                  <div className="min-w-0 leading-tight">
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-slate-500">
                      Delivery
                    </p>
                    <p className="truncate text-[14px] font-semibold text-[#111827]">
                      {pincode}
                    </p>
                  </div>

                  <ChevronDown
                    size={16}
                    className={`ml-auto shrink-0 text-[#111827] transition-transform duration-200 ${showLocationBox ? "rotate-180" : ""
                      }`}
                    strokeWidth={2.2}
                  />
                </button>

                {showLocationBox && (
                  <div className="absolute left-0 top-[calc(100%+10px)] z-50 w-[340px] rounded-[14px] border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.16)]">
                    <h3 className="text-[20px] font-semibold text-black">
                      Change Location
                    </h3>

                    <input
                      type="text"
                      value={inputPincode}
                      onChange={(e) => setInputPincode(e.target.value)}
                      placeholder="Enter pincode"
                      className="mt-4 h-[52px] w-full rounded-[10px] border border-[#d1d5db] bg-white px-4 text-[16px] text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#6b7280] focus:ring-2 focus:ring-[#e5e7eb]"
                    />

                    <button
                      type="button"
                      onClick={handleUpdateLocation}
                      className="mt-4 h-[52px] w-full rounded-[10px] bg-[#111111] text-[16px] font-semibold text-white transition hover:bg-[#000000]"
                    >
                      Update Location
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => {
                    if (isLoggedIn) {
                      navigate("/account/settings");
                      return;
                    }

                    const nextRoute = getAccountRedirectState("/");
                    navigate(nextRoute.path, { state: nextRoute.state });
                  }}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-slate-300 hover:bg-white"
                  aria-label="Open account"
                >
                  <UserRound size={17} strokeWidth={2.1} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!ensureProtectedAccess("/cart")) return;
                    navigate("/cart");
                  }}
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-slate-300 hover:bg-white"
                  aria-label="Open cart"
                >
                  <ShoppingCart size={18} strokeWidth={2.1} />
                  {cartItemCount > 0 ? (
                    <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-[#374151] px-1 text-[10px] font-bold text-white">
                      {cartItemCount}
                    </span>
                  ) : null}
                </button>
              </div>

              <div className="order-last flex h-11 min-w-0 w-full items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 sm:h-[46px] lg:order-none lg:h-[46px] lg:flex-1 lg:max-w-none max-[1439px]:lg:h-[44px] max-[1439px]:lg:px-3.5">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch();
                  }}
                  placeholder="Search products, brands, models"
                  className="h-full w-full min-w-0 bg-transparent text-sm outline-none max-[1439px]:text-[13px]"
                />
                <button type="button" onClick={handleSearch} className="shrink-0">
                  <Search size={20} className="ml-auto text-gray-500 max-[1439px]:h-[18px] max-[1439px]:w-[18px]" />
                </button>
              </div>

              <div className="order-last flex w-full items-center justify-between gap-2 rounded-2xl bg-[#f8fafc] px-3 py-2 text-[12px] text-slate-600 lg:hidden">
                <button
                  type="button"
                  onClick={handleShopAllClick}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-[12px] font-semibold text-slate-800"
                >
                  <Menu size={14} />
                  Shop All
                </button>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  className="inline-flex min-w-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-[12px] font-medium text-slate-700"
                >
                  <MapPin size={14} className="shrink-0" />
                  <span className="truncate">{pincode}</span>
                </button>
              </div>

              <div className="hidden shrink-0 items-center gap-2.5 xl:gap-3 lg:flex max-[1439px]:gap-2">
                <div ref={accountRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (isLoggedIn) {
                        setShowAccountMenu((prev) => !prev);
                        return;
                      }

                      const nextRoute = getAccountRedirectState("/");
                      navigate(nextRoute.path, { state: nextRoute.state });
                    }}
                    className="flex h-[46px] items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 transition hover:border-slate-300 hover:bg-white max-[1439px]:h-[44px] max-[1439px]:gap-1.5 max-[1439px]:px-2.5"
                  >
                    <div className="flex h-[34px] w-[34px] items-center justify-center rounded-xl bg-white text-slate-700 ring-1 ring-slate-200 max-[1439px]:h-8 max-[1439px]:w-8">
                      <UserRound size={18} strokeWidth={2.1} />
                    </div>

                    <div className="text-left leading-tight">
                      <p className="text-[14px] font-semibold text-[#111827] max-[1439px]:text-[13px]">
                        {isLoggedIn ? displayUserName : "Sign In"}
                      </p>
                      <p className="text-[12px] font-medium text-slate-600 max-[1439px]:text-[11px]">
                        {isLoggedIn
                          ? userData.email || userData.mobile
                          : "My Account"}
                      </p>
                    </div>

                    <ChevronDown
                      size={15}
                      className={`text-slate-600 transition-transform ${showAccountMenu ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  {isLoggedIn && showAccountMenu && (
                    <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[380px] overflow-hidden rounded-[18px] border border-slate-300 bg-white shadow-[0_16px_35px_rgba(15,23,42,0.18)] max-[1439px]:w-[344px]">
                      <div className="bg-[#111827] px-4 py-3 text-white">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(255,255,255,0.14)] text-white ring-1 ring-white/15">
                              <UserRound size={18} strokeWidth={2.1} />
                            </div>

                            <div className="min-w-0 pt-0.5">
                              <h3 className="truncate text-[14px] font-semibold leading-tight">
                                {displayUserName}
                              </h3>
                              <p className="mt-0.5 text-[11px] font-medium leading-none text-white/95">
                                Personal account
                              </p>
                              <p className="mt-1 truncate text-[11px] text-white/95">
                                {userData.email || userData.mobile}
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0 rounded-full bg-[#1f2937] px-2 py-1 text-[11px] font-semibold">
                            B2C
                          </div>
                        </div>
                      </div>

                      <div className="p-3.5">
                        <div className="rounded-[14px] bg-[#f3f4f6] px-3.5 py-3">
                          <div className="flex items-start gap-3">
                            <div className="pt-0.5 text-slate-500">
                              <Building2 size={18} strokeWidth={1.8} />
                            </div>

                            <div className="min-w-0">
                              <h4 className="truncate text-[13px] font-semibold text-slate-700">
                                Upgrade to Business Account
                              </h4>
                              <p className="mt-0.5 text-[11px] font-medium leading-[1.3] text-slate-700">
                                Get GST claim and refund benefits
                              </p>

                              <Link
                                to="/convert-to-b2b"
                                className="mt-2 inline-flex h-8 items-center whitespace-nowrap rounded-[10px] bg-slate-900 px-3 py-2 text-[12px] font-semibold text-white transition hover:bg-slate-800"
                              >
                                Convert to B2B
                              </Link>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <Link
                            to="/my-orders"
                            className="rounded-[12px] bg-[#f3f4f6] px-3 py-2 text-center transition hover:bg-[#e5e7eb]"
                          >
                            <p className="text-[15px] font-semibold leading-none text-[#111827]">
                              {enquiryItemCount}
                            </p>
                            <p className="mt-1 whitespace-nowrap text-[11px] font-semibold leading-none text-slate-600">
                              Orders
                            </p>
                          </Link>

                          <Link
                            to="/my-enquiries"
                            className="rounded-[12px] bg-[#f3f4f6] px-3 py-2 text-center transition hover:bg-[#e5e7eb]"
                          >
                            <p className="text-[15px] font-semibold leading-none text-[#374151]">
                              0
                            </p>
                            <p className="mt-1 whitespace-nowrap text-[11px] font-semibold leading-none text-slate-600">
                              Enquiries
                            </p>
                          </Link>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-3">
                          <div className="min-w-0">
                            <h4 className="text-[11px] font-bold uppercase tracking-[0.08em] text-black">
                              MY ACCOUNT
                            </h4>

                            <div className="mt-2 space-y-1">
                              {accountMenuLinks.map((item) => {
                                const Icon = navIconMap[item.icon] || User;
                                return (
                                  <Link
                                    key={item.to}
                                    to={item.to}
                                    className="flex min-h-[34px] items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#111827]"
                                  >
                                    <Icon
                                      size={16}
                                      strokeWidth={1.8}
                                      className="shrink-0 text-slate-400"
                                    />
                                    <span className="truncate whitespace-nowrap">
                                      {item.label}
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>

                          <div className="min-w-0">
                            <h4 className="text-[11px] font-bold uppercase tracking-[0.08em] text-black">
                              SETTINGS
                            </h4>

                            <div className="mt-2 space-y-1">
                              {settingsLinks.map((item) => {
                                const Icon = navIconMap[item.icon] || User;
                                return (
                                  <Link
                                    key={item.to}
                                    to={item.to}
                                    className="flex min-h-[34px] items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#111827]"
                                  >
                                    <Icon
                                      size={16}
                                      strokeWidth={1.8}
                                      className="shrink-0 text-slate-400"
                                    />
                                    <span className="truncate whitespace-nowrap">
                                      {item.label}
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 border-t border-slate-200 pt-3">
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.08em] text-black">
                            Support
                          </h4>

                          <div className="mt-2 flex items-center gap-2">
                            <Link
                              to="/support/whatsapp"
                              className="flex min-h-[34px] items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-[12px] font-medium text-[#374151] transition hover:bg-slate-50 hover:opacity-80"
                            >
                              <MessageCircle size={16} strokeWidth={1.8} />
                              <span className="whitespace-nowrap">WhatsApp</span>
                            </Link>

                            <Link
                              to="/support/call"
                              className="flex min-h-[34px] items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-[12px] font-medium text-[#374151] transition hover:bg-slate-50 hover:opacity-80"
                            >
                              <Phone size={16} strokeWidth={1.8} />
                              <span className="whitespace-nowrap">Call Support</span>
                            </Link>
                          </div>
                        </div>

                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={handleSignOut}
                            className="flex h-9 w-full items-center justify-center gap-2 rounded-[10px] border border-slate-300 px-3 py-2 text-[13px] font-medium text-slate-700 transition hover:bg-slate-100"
                          >
                            <LogOut size={16} strokeWidth={1.8} />
                            <span className="whitespace-nowrap">Sign Out</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div ref={enquiryRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (!ensureProtectedAccess("/my-enquiries")) return;
                      navigate("/my-enquiries");
                      setShowEnquiryMenu(false);
                      setShowCartMenu(false);
                    }}
                    className="relative flex h-[46px] items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 transition hover:border-slate-300 hover:bg-white max-[1439px]:h-[44px]"
                  >
                    <div className="relative">
                      <ClipboardList
                        className="text-[#111827]"
                        size={30}
                        strokeWidth={1.8}
                      />
                      <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#374151] px-1 text-[11px] font-bold text-white">
                        {enquiryItemCount}
                      </span>
                    </div>

                    <div className="text-left leading-tight">
                      <p className="text-[15px] font-semibold text-[#111827]">
                        Enquiry
                      </p>
                      <p className="text-[13px] font-medium text-[#111827]">
                        And Quotation
                      </p>
                    </div>
                  </button>

                  {showEnquiryMenu && (
                    <div className="absolute right-0 top-[calc(100%+6px)] z-50 w-[260px] rounded-[12px] border border-slate-200 bg-white px-3 py-3 shadow-[0_8px_20px_rgba(15,23,42,0.12)]">
                      <h3 className="text-[14px] font-semibold text-[#111827]">
                        Enquiry ({enquiryItemCount})
                      </h3>

                      <div className="flex min-h-[60px] flex-col items-center justify-center">
                        <ClipboardList
                          className="text-[#111827]"
                          size={26}
                          strokeWidth={1.7}
                        />

                        <p className="mt-2 text-[13px] font-semibold text-[#111827]">
                          No items
                        </p>

                        <p className="text-center text-[11px] text-[#9aaa9e]">
                          Add products to request quotes
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div ref={cartRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (!ensureProtectedAccess("/cart")) return;
                      navigate("/cart");
                      setShowCartMenu(false);
                      setShowEnquiryMenu(false);
                    }}
                    className="relative flex h-[46px] items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 transition hover:border-slate-300 hover:bg-white max-[1439px]:h-[44px]"
                  >
                    <div className="relative">
                      <ShoppingCart
                        className="text-[#111827]"
                        size={30}
                        strokeWidth={1.8}
                      />
                      <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#374151] px-1 text-[11px] font-bold text-white">
                        {cartItemCount}
                      </span>
                    </div>

                    <div className="text-left leading-tight">
                      <p className="text-[15px] font-semibold text-[#111827]">
                        {cartItemCount} {cartItemCount === 1 ? "item" : "items"}
                      </p>
                      <p className="text-[13px] font-medium text-[#111827]">
                        Cart
                      </p>
                    </div>
                  </button>

                  {showCartMenu && (
                    <div className="absolute right-0 top-[calc(100%+6px)] z-50 w-[260px] rounded-[12px] border border-slate-200 bg-white px-3 py-3 shadow-[0_8px_20px_rgba(15,23,42,0.12)]">
                      <h3 className="text-[14px] font-semibold text-[#111827]">
                        Cart ({cartItemCount})
                      </h3>

                      <div className="flex min-h-[60px] flex-col items-center justify-center">
                        <ShoppingCart
                          className="text-[#111827]"
                          size={26}
                          strokeWidth={1.7}
                        />

                        <p className="mt-2 text-[13px] font-semibold text-[#111827]">
                          No items
                        </p>

                        <p className="text-center text-[11px] text-[#9aaa9e]">
                          Add products to continue
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <nav
          ref={desktopNavRef}
          className="relative hidden border-b border-slate-200 bg-white lg:block"
          onMouseLeave={() => setHoveredCategory(null)}
        >
          <div className="site-shell px-0">
            <div className="grid h-[48px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 xl:gap-6 max-[1439px]:h-[44px] max-[1439px]:gap-3">
              <div className="flex items-center justify-start border-r border-slate-200 pr-4 xl:pr-6 max-[1439px]:pr-3">
                {shopAllMenu ? renderMenuButton(shopAllMenu) : null}
              </div>

              <div className="flex min-w-0 items-center justify-center gap-2 px-2 xl:gap-3 xl:px-4 max-[1439px]:gap-1.5 max-[1439px]:px-1">
                {centerMenus.map((item) => renderMenuButton(item))}
              </div>

              <div className="flex items-center justify-end gap-2 border-l border-slate-200 pl-4 xl:gap-3 xl:pl-6 max-[1439px]:gap-1.5 max-[1439px]:pl-3">
                {rightMenus.map((item) => renderMenuButton(item))}
              </div>
            </div>
          </div>

          {hasDropdown && (
            <div className="absolute top-full z-50 w-full">
              <div className="site-shell px-0">
                <div className="overflow-hidden border border-slate-200 border-t-0 bg-white shadow-[0_10px_26px_rgba(15,23,42,0.10)]">
                  <div
                    className="grid min-h-[405px]"
                    style={{
                      gridTemplateColumns: `repeat(${TOTAL_COLUMNS}, auto)`,
                    }}
                  >
                    {Array.from({ length: TOTAL_COLUMNS }).map((_, index) => {
                      const section = displaySections[index];

                      const bgClass = section
                        ? index % 2 === 0
                          ? "bg-white"
                          : "bg-[#f3f3f3]"
                        : "bg-white";

                      return (
                        <div
                          key={`${activeItem?.label || "menu"}-${index}`}
                          className={`min-w-[265px] px-6 py-4 ${bgClass}`}
                        >
                          {section ? (
                            <ul className="space-y-[15px]">
                              {section.links.map((link, linkIndex) => (
                                <li
                                  key={`${link}-${linkIndex}`}
                                  onClick={() =>
                                    handleDropdownItemClick(activeItem.label, link)
                                  }
                                  className={`cursor-pointer whitespace-nowrap text-[14px] leading-[1.35] text-slate-900 transition hover:text-black ${linkIndex === 0 ? "font-bold" : "font-medium"
                                    }`}
                                >
                                  {link}
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </nav>
        {showShopAllSidebar && (
          <div className="fixed inset-0 z-[120]">
            <button
              type="button"
              aria-label="Close shop all sidebar"
              onClick={closeShopAllSidebar}
              className="absolute inset-0 bg-slate-950/55 backdrop-blur-[1px]"
            />

            <aside
              role="dialog"
              aria-modal="true"
              aria-label="Shop all menu"
              className="absolute left-0 top-0 flex h-screen w-[360px] max-w-[calc(100vw-16px)] flex-col overflow-hidden border-r border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.28)] sm:w-[384px] sm:max-w-[92vw]"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  {shopAllMenuPath.length ? (
                    <button
                      type="button"
                      onClick={handleShopAllMenuBack}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
                    >
                      <ArrowLeft size={18} />
                    </button>
                  ) : null}

                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                      Navigation
                    </p>
                    <h2 className="mt-1 truncate text-[17px] font-semibold text-slate-950">
                      {shopAllCurrentMenu.title}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeShopAllSidebar}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain bg-[#fbfbfc]">
                <div className="border-b border-slate-100 bg-white/70 px-5 py-3">
                  <p className="text-[12px] font-medium text-slate-500">
                    {shopAllMenuPath.length
                      ? "Choose an item to continue"
                      : "Browse all primary categories"}
                  </p>
                </div>

                <div className="space-y-5 px-4 py-4">
                  {!shopAllMenuPath.length ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (!ensureProtectedAccess("/account/dashboard")) return;
                          closeShopAllSidebar();
                          navigate("/account/dashboard");
                        }}
                        className="w-full rounded-[22px] border border-[#c7d7ff] bg-[linear-gradient(180deg,#eef4ff_0%,#e9f1ff_100%)] p-4 text-left shadow-[0_10px_24px_rgba(59,130,246,0.08)] transition hover:border-[#adc4ff] hover:shadow-[0_12px_28px_rgba(59,130,246,0.12)]"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#3057d5] shadow-sm ring-1 ring-[#d7e3ff]">
                            <UserRound size={18} strokeWidth={2.1} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[18px] font-semibold leading-tight text-[#2847b8]">
                              {isLoggedIn ? `Welcome back, ${displayUserName}` : "Welcome Back!"}
                            </p>
                            <div className="mt-2 inline-flex rounded-full bg-[#d8f3df] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#21744b]">
                              {isLoggedIn ? "My Account" : "B2C Account"}
                            </div>
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!ensureProtectedAccess("/my-orders")) return;
                          closeShopAllSidebar();
                          navigate("/track-orders");
                        }}
                        className="flex w-full items-center gap-3 rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-left shadow-[0_6px_16px_rgba(15,23,42,0.04)] transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        <Truck size={20} className="shrink-0 text-slate-500" />
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold text-slate-900">Track Order</p>
                          <p className="text-[12px] text-slate-500">Check shipment and order status</p>
                        </div>
                      </button>
                    </>
                  ) : null}

                  <section>
                    {!shopAllMenuPath.length ? (
                      <div className="px-1">
                        <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                          Shop by category
                        </h3>
                        <p className="mt-2 text-[24px] font-semibold tracking-tight text-slate-950 sm:text-[28px]">
                          All Categories
                        </p>
                      </div>
                    ) : null}

                    <div className="mt-3 overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-[0_8px_22px_rgba(15,23,42,0.04)]">
                      {shopAllCurrentMenu.items.map((item, index) => {
                        const isRootLevel = !shopAllMenuPath.length;
                        const Icon = item.Icon || FolderOpen;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              if (isRootLevel) {
                                handleShopAllMenuItemClick(item);
                                return;
                              }

                              handleShopAllLinkClick(item.parentLabel, item.label);
                            }}
                            className={`flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-slate-50 ${index !== shopAllCurrentMenu.items.length - 1
                              ? "border-b border-slate-100"
                              : ""
                              }`}
                          >
                            {isRootLevel ? (
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-slate-100 text-slate-500">
                                <Icon size={18} strokeWidth={2} />
                              </div>
                            ) : null}

                            <div className="min-w-0 flex-1">
                              <p className="text-[14px] font-medium text-slate-900">{item.label}</p>
                            </div>

                            {isRootLevel || item.isSeeMore ? (
                              <ChevronRight size={18} className="shrink-0 text-slate-400" />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {!shopAllMenuPath.length ? (
                    <>
                      <section>
                        <div className="px-1">
                          <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                            Smart shortcuts
                          </h3>
                        </div>

                        <div className="mt-3 space-y-2.5">
                          {shopAllShortcutLinks.map((item) => {
                            const Icon = drawerLinkIconMap[item.icon] || FileText;
                            const toneClass =
                              item.tone === "success"
                                ? "border-[#bce9ca] bg-[#eefaf1] hover:bg-[#e5f6ea]"
                                : "border-[#f2dcc4] bg-[#fff5ea] hover:bg-[#fef0df]";
                            const iconClass =
                              item.tone === "success" ? "text-[#2f9152]" : "text-[#c46a1d]";
                            const titleClass =
                              item.tone === "success" ? "text-[#20693d]" : "text-[#9f4f12]";
                            const bodyClass =
                              item.tone === "success" ? "text-[#4b7f5a]" : "text-[#9a6b48]";

                            return (
                              <button
                                key={item.route}
                                type="button"
                                onClick={() => {
                                  if (item.requiresAuth && !ensureProtectedAccess(item.route)) {
                                    return;
                                  }
                                  closeShopAllSidebar();
                                  navigate(item.route);
                                }}
                                className={`flex w-full items-center gap-3 rounded-[16px] border px-4 py-3 text-left transition ${toneClass}`}
                              >
                                <Icon size={18} className={`shrink-0 ${iconClass}`} />
                                <div>
                                  <p className={`text-[14px] font-semibold ${titleClass}`}>{item.label}</p>
                                  <p className={`text-[12px] ${bodyClass}`}>{item.description}</p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </section>

                      <section>
                        <div className="px-1">
                          <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                            Account
                          </h3>
                        </div>

                        <div className="mt-3 rounded-[20px] border border-slate-200 bg-white p-2 shadow-[0_8px_22px_rgba(15,23,42,0.04)]">
                          {dashboardLinks.map((item, index) => {
                            const Icon = navIconMap[item.icon] || FileText;
                            const requiresAuth = item.to !== "/track-orders";

                            return (
                              <button
                                key={item.to}
                                type="button"
                                onClick={() => {
                                  if (requiresAuth && !ensureProtectedAccess(item.to)) return;
                                  closeShopAllSidebar();
                                  navigate(item.to);
                                }}
                                className={`flex w-full items-center gap-3 rounded-[14px] px-3 py-3 text-left transition hover:bg-slate-50 ${index !== dashboardLinks.length - 1 ? "border-b border-slate-100" : ""
                                  }`}
                              >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-slate-100 text-slate-500">
                                  <Icon size={16} />
                                </div>
                                <span className="text-[13px] font-medium text-slate-700">{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </section>

                      {brandItem ? (
                        <section>
                          <div className="flex items-center justify-between px-1">
                            <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                              Shop by brands
                            </h3>
                            <button
                              type="button"
                              onClick={() => handleSidebarMenuNavigate(brandItem)}
                              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 transition hover:text-slate-800"
                            >
                              View all
                            </button>
                          </div>

                          <div className="mt-3 grid grid-cols-2 gap-2.5">
                            {sidebarBrandLinks.map((brand, index) => (
                              <button
                                key={`${brand}-${index}`}
                                type="button"
                                onClick={() => handleShopAllLinkClick(brandItem.label, brand)}
                                className="flex min-h-[92px] flex-col items-center justify-center rounded-[18px] border border-slate-200 bg-white px-3 py-3 text-center shadow-[0_6px_16px_rgba(15,23,42,0.04)] transition hover:-translate-y-[1px] hover:border-slate-300 hover:shadow-[0_12px_24px_rgba(15,23,42,0.08)]"
                              >
                                <span className="line-clamp-2 text-[15px] font-semibold leading-tight tracking-[-0.02em] text-slate-900 sm:text-[18px]">
                                  {brand}
                                </span>
                                <span className="mt-2 text-[11px] font-medium uppercase tracking-[0.08em] text-slate-400">
                                  Brand
                                </span>
                              </button>
                            ))}
                          </div>
                        </section>
                      ) : null}

                      <section className="pb-4">
                        <div className="px-1">
                          <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                            Help & info
                          </h3>
                        </div>

                        <div className="mt-3 rounded-[20px] border border-slate-200 bg-white p-2 shadow-[0_8px_22px_rgba(15,23,42,0.04)]">
                          {shopAllHelpLinks.map((item, index) => {
                            const Icon = drawerLinkIconMap[item.icon] || Info;

                            return (
                              <button
                                key={item.route}
                                type="button"
                                onClick={() => {
                                  closeShopAllSidebar();
                                  navigate(item.route);
                                }}
                                className={`flex w-full items-center gap-3 rounded-[14px] px-3 py-3 text-left transition hover:bg-slate-50 ${index !== shopAllHelpLinks.length - 1 ? "border-b border-slate-100" : ""
                                  }`}
                              >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-slate-100 text-slate-500">
                                  <Icon size={16} />
                                </div>
                                <span className="text-[13px] font-medium text-slate-700">{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    </>
                  ) : null}
                </div>
              </div>
            </aside>
          </div>
        )}


        {mobileMenuOpen && (
          <div className="border-b border-slate-200 bg-white lg:hidden">
            <div className="space-y-3 px-4 py-4">
              <div className="rounded-2xl border border-slate-200 bg-[#fafafa] p-4">
                <div className="mb-3 flex items-center gap-3">
                  <MapPin className="text-[#111827]" size={22} />
                  <div>
                    <p className="text-sm font-semibold text-[#111827]">
                      {pincode}
                    </p>
                    <p className="text-xs text-slate-500">Delivery Location</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inputPincode}
                    onChange={(e) => setInputPincode(e.target.value)}
                    placeholder="Enter pincode"
                    className="h-11 flex-1 rounded-xl border border-slate-300 px-3 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleUpdateLocation}
                    className="rounded-xl bg-[#111111] px-4 text-sm font-semibold text-white"
                  >
                    Update
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-3">
                {mobileMenuItems.map((item) => (
                  <div
                    key={item.label}
                    className="border-b border-slate-100 last:border-b-0"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (item.label === "Shop All") {
                          handleShopAllClick();
                          setMobileMenuOpen(false);
                        } else if (item.label === "Shop by Brands" && item.route) {
                          navigate(item.route);
                          setActiveMenu(null);
                          setMobileMenuOpen(false);
                        } else if (item.sections?.length) {
                          setActiveMenu((prev) =>
                            prev === item.label ? null : item.label
                          );
                        } else {
                          handleMenuMainClick(item);
                        }
                      }}
                      className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold text-[#111111]"
                    >
                      <span>{item.label}</span>
                      {item.sections?.length ? (
                        <ChevronDown
                          size={16}
                          className={`transition ${activeMenu === item.label ? "rotate-180" : ""
                            }`}
                        />
                      ) : null}
                    </button>

                    {activeMenu === item.label && item.sections?.length > 0 && (
                      <div className="pb-3 pl-2">
                        {getDisplaySections(item).map((section, sectionIndex) => (
                          <div key={sectionIndex} className="mb-3">
                            {section.links.map((link, linkIndex) => (
                              <button
                                key={`${link}-${linkIndex}`}
                                type="button"
                                onClick={() =>
                                  handleDropdownItemClick(item.label, link)
                                }
                                className={`block py-1 text-left text-sm ${linkIndex === 0
                                  ? "font-semibold text-slate-900"
                                  : "text-slate-600"
                                  }`}
                              >
                                {link}
                              </button>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/my-orders"
                  onClick={(event) => {
                    if (!ensureProtectedAccess("/my-orders")) {
                      event.preventDefault();
                      return;
                    }
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-medium text-slate-700"
                >
                  My Orders
                </Link>
                <Link
                  to="/my-enquiries"
                  onClick={(event) => {
                    if (!ensureProtectedAccess("/my-enquiries")) {
                      event.preventDefault();
                      return;
                    }
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-medium text-slate-700"
                >
                  My Enquiries
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {showSignInModal && (
        <div className="fixed inset-0 z-[100] bg-black/35 px-4 py-8 sm:py-20 lg:px-6">
          <div
            ref={modalContentRef}
            className="ml-auto w-full max-w-[360px] overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.22)]"
          >
            <div className="bg-[#111827] px-5 py-4 text-white">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[19px] font-semibold leading-tight">
                    Welcome To Glowtronics
                  </p>
                  <p className="mt-1 text-[12px] font-medium text-white/90">
                    Modern electrical buying for every project.
                  </p>
                </div>
                <div className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]">
                  Account
                </div>
              </div>
            </div>

            <div className="border-b border-slate-200 px-5 py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-semibold text-slate-900">
                    My Account
                  </h2>
                  <p className="mt-0.5 text-[12px] text-slate-500">
                    Access orders, support, and account tools.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeSignInModal}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="px-5 py-4">
              <div className="space-y-4">
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => openLoginPage("signin")}
                    className="flex h-10 w-full items-center justify-center rounded-[10px] bg-[#111111] px-4 text-[13px] font-semibold text-white transition hover:bg-[#000000]"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={openRegisterPage}
                    className="flex h-10 w-full items-center justify-center rounded-[10px] border border-slate-300 bg-white px-4 text-[13px] font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                  >
                    Create Account
                  </button>
                </div>

                <div className="border-t border-slate-200 pt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    Quick Access
                  </p>
                  <div className="mt-2 space-y-1.5">
                    <Link
                      to="/convert-to-b2b"
                      onClick={closeSignInModal}
                      className="flex w-full items-start gap-3 rounded-[10px] border border-slate-200 px-3 py-2.5 text-left transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      <Building2 size={16} className="mt-0.5 shrink-0 text-[#111111]" />
                      <div>
                        <p className="text-[13px] font-medium text-slate-800">
                          Create a Business Account
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Get started with account access for business buying.
                        </p>
                      </div>
                    </Link>

                    <Link
                      to="/about"
                      onClick={closeSignInModal}
                      className="flex items-start gap-3 rounded-[10px] border border-slate-200 px-3 py-2.5 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      <ClipboardList size={16} className="mt-0.5 shrink-0 text-[#111111]" />
                      <div>
                        <p className="text-[13px] font-medium text-slate-800">
                          About Us
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          57 Years of Legacy with Vision
                        </p>
                      </div>
                    </Link>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    Support
                  </p>
                  <div className="mt-2 space-y-1.5">
                    <a
                      href={companyContact.whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 rounded-[10px] border border-slate-200 px-3 py-2.5 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      <MessageCircle size={16} className="shrink-0 text-[#374151]" />
                      <p className="text-[13px] text-slate-700">Chat on WhatsApp</p>
                    </a>
                    <a
                      href={companyContact.callHref}
                      className="flex items-center gap-3 rounded-[10px] border border-slate-200 px-3 py-2.5 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      <Phone size={16} className="shrink-0 text-[#111111]" />
                      <p className="text-[13px] text-slate-700">
                        Call: {companyContact.customerCareNumber}
                      </p>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}































































