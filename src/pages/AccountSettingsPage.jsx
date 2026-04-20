import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  Mail,
  MessageCircle,
  Phone,
  Save,
  Shield,
  User,
  Eye,
  EyeOff,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import {
  AUTH_CHANGED_EVENT,
  getCurrentUser,
  getStoredB2BRequests,
  saveStoredB2BRequests,
  updateRegisteredUserPassword,
  updateRegisteredUserProfile,
} from "../data/appCore";
import { salesRepCards } from "../data/contactData";

const ACCOUNT_TABS = ["Profile Information", "Convert to B2B", "Security"];

function resolveInitialTab(routeTab) {
  return ACCOUNT_TABS.includes(routeTab) ? routeTab : "Profile Information";
}

function buildB2BForm() {
  return {
    companyName: "",
    gstNumber: "",
    industry: "",
  };
}

export default function AccountSettingsPage() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(() =>
    resolveInitialTab(location.state?.activeTab)
  );
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser() || {});
  const [profileForm, setProfileForm] = useState(() => ({
    name: (getCurrentUser() || {}).name || "",
    mobile: (getCurrentUser() || {}).mobile || "",
  }));
  const [b2bForm, setB2BForm] = useState(buildB2BForm);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [securityForm, setSecurityForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [b2bMessage, setB2BMessage] = useState("");
  const [b2bError, setB2BError] = useState("");
  const [securityMessage, setSecurityMessage] = useState("");
  const [securityError, setSecurityError] = useState("");

  useEffect(() => {
    if (!ACCOUNT_TABS.includes(location.state?.activeTab)) return;
    const timeoutId = window.setTimeout(() => {
      setActiveTab(location.state.activeTab);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [location.state]);

  useEffect(() => {
    const syncAccountState = () => {
      const nextUser = getCurrentUser() || {};
      setCurrentUser(nextUser);
      setProfileForm({
        name: nextUser.name || "",
        mobile: nextUser.mobile || "",
      });
    };

    window.addEventListener("storage", syncAccountState);
    window.addEventListener(AUTH_CHANGED_EVENT, syncAccountState);

    return () => {
      window.removeEventListener("storage", syncAccountState);
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAccountState);
    };
  }, []);

  const userInitial = (currentUser.name || currentUser.email || "A")
    .charAt(0)
    .toUpperCase();
  const displayName = currentUser.name || currentUser.email || "Customer";
  const latestB2BRequest = (() => {
    const requests = getStoredB2BRequests();
    return requests.length ? requests[requests.length - 1] : null;
  })();

  const handleProfileSave = () => {
    const result = updateRegisteredUserProfile({
      name: profileForm.name,
      mobile: profileForm.mobile,
    });

    if (!result.ok) {
      setProfileError(result.message);
      setProfileMessage("");
      return;
    }

    setCurrentUser(result.user);
    setProfileMessage("Profile information updated successfully.");
    setProfileError("");
  };

  const handleB2BSubmit = () => {
    const { companyName, gstNumber, industry } = b2bForm;

    if (!companyName.trim() || !gstNumber.trim() || !industry.trim()) {
      setB2BError("Fill in all business details to continue.");
      setB2BMessage("");
      return;
    }

    const existingRequests = getStoredB2BRequests();
    const nextRequest = {
      id: Date.now(),
      companyName: companyName.trim(),
      gstNumber: gstNumber.trim().toUpperCase(),
      industry,
      createdAt: new Date().toISOString(),
    };

    saveStoredB2BRequests([...existingRequests, nextRequest]);
    setB2BForm(buildB2BForm());
    setB2BMessage("Business account request saved locally for this device.");
    setB2BError("");
  };

  const handleSecurityChange = (key, value) => {
    setSecurityForm((current) => ({
      ...current,
      [key]: value,
    }));
    setSecurityMessage("");
    setSecurityError("");
  };

  const handlePasswordUpdate = () => {
    const { currentPassword, newPassword, confirmPassword } = securityForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setSecurityError("Fill in all password fields to continue.");
      setSecurityMessage("");
      return;
    }

    if (newPassword.length < 6) {
      setSecurityError("New password must be at least 6 characters long.");
      setSecurityMessage("");
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityError("New password and confirm password must match.");
      setSecurityMessage("");
      return;
    }

    const result = updateRegisteredUserPassword(currentPassword, newPassword);

    if (!result.ok) {
      setSecurityError(result.message);
      setSecurityMessage("");
      return;
    }

    setSecurityMessage("Password updated locally for this device.");
    setSecurityError("");
    setSecurityForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  return (
    <section className="bg-[#f3f4f6] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1100px]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[30px] font-semibold tracking-[-0.02em] text-[#111827]">
              Account Settings
            </h1>
            <p className="mt-1 text-[14px] text-slate-600">
              Manage your profile and account preferences
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2f67e8] text-[18px] font-semibold text-white">
              {userInitial}
            </div>
            <div>
              <p className="text-[14px] font-semibold text-[#111827]">{displayName}</p>
              <span className="mt-1 inline-flex rounded-full bg-[#ffe7cf] px-2.5 py-1 text-[11px] font-semibold text-[#b86f15]">
                B2C Account
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-[8px] border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4">
            <div className="flex flex-wrap gap-7">
              {ACCOUNT_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`border-b-2 px-0 py-3 text-[12px] font-medium transition ${
                    activeTab === tab
                      ? "border-[#4e7ce8] text-[#4e7ce8]"
                      : "border-transparent text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="px-4 py-5 sm:px-5 sm:py-6">
            {activeTab === "Profile Information" ? (
              <div>
                <h2 className="text-[22px] font-semibold text-[#111827]">
                  Personal Information
                </h2>

                {profileMessage ? (
                  <div className="mt-4 rounded-[8px] border border-green-200 bg-green-50 px-4 py-3 text-[14px] text-green-700">
                    {profileMessage}
                  </div>
                ) : null}

                {profileError ? (
                  <div className="mt-4 rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700">
                    {profileError}
                  </div>
                ) : null}

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-slate-700">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(event) =>
                          setProfileForm((current) => ({
                            ...current,
                            name: event.target.value,
                          }))
                        }
                        className="h-[44px] w-full rounded-[6px] border border-slate-200 bg-white pl-9 pr-3 text-[14px] outline-none focus:border-[#4e7ce8]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-slate-700">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={profileForm.mobile}
                        onChange={(event) =>
                          setProfileForm((current) => ({
                            ...current,
                            mobile: event.target.value.replace(/\D/g, "").slice(0, 10),
                          }))
                        }
                        className="h-[44px] w-full rounded-[6px] border border-slate-200 bg-white pl-9 pr-3 text-[14px] outline-none focus:border-[#4e7ce8]"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <h3 className="text-[20px] font-semibold text-[#111827]">Your Eleczo Team</h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {salesRepCards.slice(0, 2).map((rep, index) => (
                      <div
                        key={rep.id}
                        className={`rounded-[8px] border p-4 ${
                          index === 0
                            ? "border-[#d5e5ff] bg-[#eef4ff]"
                            : "border-[#d7f0dc] bg-[#eefcf0]"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-full ${
                              index === 0 ? "bg-[#d9e7ff] text-[#3b6ed6]" : "bg-[#daf6df] text-[#25914a]"
                            }`}
                          >
                            <BriefcaseBusiness size={18} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[18px] font-semibold text-[#2f67e8]">Eleczo.Com</p>
                            <p className="text-[13px] text-slate-500">Ezguru</p>
                          </div>
                        </div>

                        <div className="mt-4 space-y-2 text-[13px] text-slate-600">
                          <p className="flex items-center gap-2">
                            <Phone size={14} />
                            <span>{rep.phoneDisplay}</span>
                          </p>
                          <p className="flex items-center gap-2">
                            <Mail size={14} />
                            <span>{rep.email}</span>
                          </p>
                          <p className="flex items-center gap-2">
                            <MessageCircle size={14} />
                            <span>WhatsApp: {rep.phoneDisplay}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleProfileSave}
                  className="mt-6 inline-flex h-[34px] items-center gap-2 rounded-[4px] bg-[#2f5fa7] px-4 text-[13px] font-semibold text-white transition hover:bg-[#244f8a]"
                >
                  <Save size={14} />
                  Save
                </button>
              </div>
            ) : null}

            {activeTab === "Convert to B2B" ? (
              <div>
                <h2 className="text-[22px] font-semibold text-[#111827]">
                  Upgrade to Business Account
                </h2>
                <p className="mt-2 text-[14px] text-slate-600">
                  Convert your personal account to a business account and unlock B2B benefits.
                </p>

                <div className="mt-5 rounded-[8px] bg-[#f6f7f9] p-5">
                  <div className="flex items-start gap-3">
                    <Building2 className="mt-0.5 text-[#374151]" size={20} />
                    <div className="grid gap-2 text-[13px] text-slate-700 sm:grid-cols-2">
                      <p>GST claim and refund benefits</p>
                      <p>GST invoices for all purchases</p>
                      <p>Priority customer support</p>
                      <p>Enquiry and quotation system</p>
                    </div>
                  </div>
                </div>

                {b2bMessage ? (
                  <div className="mt-4 rounded-[8px] border border-green-200 bg-green-50 px-4 py-3 text-[14px] text-green-700">
                    {b2bMessage}
                  </div>
                ) : null}

                {b2bError ? (
                  <div className="mt-4 rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700">
                    {b2bError}
                  </div>
                ) : null}

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-slate-700">
                      Company Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={b2bForm.companyName}
                      onChange={(event) =>
                        setB2BForm((current) => ({
                          ...current,
                          companyName: event.target.value,
                        }))
                      }
                      className="h-[44px] w-full rounded-[6px] border border-slate-200 px-3 text-[14px] outline-none focus:border-[#4e7ce8]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-slate-700">
                      GST No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={b2bForm.gstNumber}
                      onChange={(event) =>
                        setB2BForm((current) => ({
                          ...current,
                          gstNumber: event.target.value,
                        }))
                      }
                      className="h-[44px] w-full rounded-[6px] border border-slate-200 px-3 text-[14px] outline-none focus:border-[#4e7ce8]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-[13px] font-semibold text-slate-700">
                      Industry <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={b2bForm.industry}
                      onChange={(event) =>
                        setB2BForm((current) => ({
                          ...current,
                          industry: event.target.value,
                        }))
                      }
                      className="h-[44px] w-full rounded-[6px] border border-slate-200 px-3 text-[14px] outline-none focus:border-[#4e7ce8]"
                    >
                      <option value="">Select Industry Type</option>
                      <option>Electrical</option>
                      <option>Construction</option>
                      <option>Manufacturing</option>
                    </select>
                  </div>
                </div>

                {latestB2BRequest ? (
                  <div className="mt-5 rounded-[8px] border border-slate-200 bg-slate-50 px-4 py-3 text-[13px] text-slate-600">
                    Latest request: {latestB2BRequest.companyName} • {latestB2BRequest.gstNumber}
                  </div>
                ) : null}

                <button
                  type="button"
                  onClick={handleB2BSubmit}
                  className="mt-6 inline-flex h-[34px] items-center gap-2 rounded-[4px] bg-[#2f5fa7] px-4 text-[13px] font-semibold text-white transition hover:bg-[#244f8a]"
                >
                  <Save size={14} />
                  Save
                </button>
              </div>
            ) : null}

            {activeTab === "Security" ? (
              <div>
                <div className="rounded-[8px] border border-slate-200 bg-slate-50 px-4 py-3 text-[14px] text-slate-700">
                  Security changes on this page are stored locally for the current device.
                </div>

                {securityMessage ? (
                  <div className="mt-4 rounded-[8px] border border-green-200 bg-green-50 px-4 py-3 text-[14px] text-green-700">
                    {securityMessage}
                  </div>
                ) : null}

                {securityError ? (
                  <div className="mt-4 rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700">
                    {securityError}
                  </div>
                ) : null}

                <h2 className="mt-5 text-[20px] font-semibold text-[#111827]">
                  Change Email and Password
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-slate-700">
                      Email *
                    </label>
                    <div className="relative">
                      <Mail
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={currentUser.email || ""}
                        disabled
                        className="h-[44px] w-full rounded-[6px] border border-slate-200 bg-slate-100 pl-9 pr-3 text-[14px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-slate-700">
                      Current Password *
                    </label>
                    <div className="relative">
                      <Shield
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        value={securityForm.currentPassword}
                        onChange={(event) =>
                          handleSecurityChange("currentPassword", event.target.value)
                        }
                        className="h-[44px] w-full rounded-[6px] border border-slate-200 pl-9 pr-10 text-[14px] outline-none focus:border-[#4e7ce8]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword((current) => !current)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      >
                        {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-slate-700">
                      New Password *
                    </label>
                    <div className="relative">
                      <Shield
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={securityForm.newPassword}
                        onChange={(event) =>
                          handleSecurityChange("newPassword", event.target.value)
                        }
                        className="h-[44px] w-full rounded-[6px] border border-slate-200 pl-9 pr-10 text-[14px] outline-none focus:border-[#4e7ce8]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((current) => !current)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      >
                        {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-slate-700">
                      Confirm New Password *
                    </label>
                    <div className="relative">
                      <Shield
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={securityForm.confirmPassword}
                        onChange={(event) =>
                          handleSecurityChange("confirmPassword", event.target.value)
                        }
                        className="h-[44px] w-full rounded-[6px] border border-slate-200 pl-9 pr-10 text-[14px] outline-none focus:border-[#4e7ce8]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((current) => !current)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      >
                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePasswordUpdate}
                  className="mt-6 inline-flex h-[34px] items-center gap-2 rounded-[4px] bg-[#2f5fa7] px-4 text-[13px] font-semibold text-white transition hover:bg-[#244f8a]"
                >
                  <Save size={14} />
                  Save
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
