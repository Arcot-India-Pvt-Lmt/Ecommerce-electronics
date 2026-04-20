import { Headset, Mail, MessageCircle, Phone, Users } from "lucide-react";
import { useLocation, useParams } from "react-router-dom";
import {
  companyContact,
  salesRepCards,
  supportChannels,
} from "../data/contactData";

const channelIconMap = {
  whatsapp: MessageCircle,
  call: Phone,
  email: Mail,
};

function getPageCopy(pathname, channel) {
  if (pathname === "/contact-us") {
    return {
      eyebrow: "Contact Us",
      title: "Talk to the Glowtronics team",
      description:
        "Use the shared support contacts below for sales questions, order help, and general business enquiries.",
    };
  }

  if (pathname === "/help-center") {
    return {
      eyebrow: "Help Center",
      title: "Support channels in one place",
      description:
        "Reach customer care, WhatsApp support, or email support using the same centralized company contact data.",
    };
  }

  if (channel === "whatsapp") {
    return {
      eyebrow: "WhatsApp Support",
      title: "Chat with support on WhatsApp",
      description:
        "Use the shared WhatsApp support number below to connect with the team quickly.",
    };
  }

  if (channel === "call") {
    return {
      eyebrow: "Call Support",
      title: "Speak with customer care",
      description:
        "Use the shared customer care number below for direct support assistance.",
    };
  }

  if (channel === "email") {
    return {
      eyebrow: "Email Support",
      title: "Email the support team",
      description:
        "Use the shared support email below for order help, product questions, and business enquiries.",
    };
  }

  return {
    eyebrow: "Support",
    title: "Business support and sales contacts",
    description:
      "This page is powered by centralized frontend contact data so support details stay consistent across the site.",
  };
}

export default function SupportPage() {
  const location = useLocation();
  const { channel } = useParams();
  const pageCopy = getPageCopy(location.pathname, channel);

  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1120px] space-y-6">
        <div className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="inline-flex rounded-full bg-[#e9f2ff] px-4 py-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2f67e8]">
            {pageCopy.eyebrow}
          </div>
          <h1 className="mt-4 text-[30px] font-semibold tracking-[-0.03em] text-slate-900">
            {pageCopy.title}
          </h1>
          <p className="mt-3 max-w-[760px] text-[15px] leading-7 text-slate-600">
            {pageCopy.description}
          </p>

          <div className="mt-6 rounded-[22px] border border-slate-200 bg-[#f8fafc] p-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-500">
              Company details
            </p>
            <div className="mt-3 space-y-1 text-[14px] text-slate-700">
              <p className="font-semibold text-slate-900">{companyContact.legalName}</p>
              {companyContact.addressLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p>{companyContact.supportEmail}</p>
              <p>{companyContact.customerCareNumber}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {supportChannels.map((item) => {
            const Icon = channelIconMap[item.id] || Headset;
            const isHighlighted = channel === item.id;

            return (
              <a
                key={item.id}
                href={item.actionHref}
                target={item.actionHref.startsWith("http") ? "_blank" : undefined}
                rel={item.actionHref.startsWith("http") ? "noreferrer" : undefined}
                className={`rounded-[24px] border p-5 transition hover:-translate-y-[1px] hover:shadow-sm ${
                  isHighlighted
                    ? "border-[#2f67e8] bg-[#eef4ff]"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                  <Icon size={20} />
                </div>
                <h2 className="mt-4 text-[18px] font-semibold text-slate-900">{item.title}</h2>
                <p className="mt-2 text-[14px] leading-6 text-slate-600">{item.description}</p>
                <p className="mt-4 text-[14px] font-semibold text-slate-900">{item.displayValue}</p>
                <span className="mt-4 inline-flex rounded-full bg-[#111827] px-4 py-2 text-[12px] font-semibold text-white">
                  {item.actionLabel}
                </span>
              </a>
            );
          })}
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef4ff] text-[#2f67e8]">
              <Users size={22} />
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Sales reps
              </p>
              <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-slate-900">
                Shared team contacts
              </h2>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {salesRepCards.map((rep) => (
              <div
                key={rep.id}
                className="rounded-[24px] border border-slate-200 bg-[#f8fafc] p-5"
              >
                <p className="text-[18px] font-semibold text-slate-900">{rep.name}</p>
                <p className="mt-1 text-[14px] text-slate-600">
                  {rep.role} • {rep.region}
                </p>
                <div className="mt-4 space-y-1 text-[14px] text-slate-700">
                  <p>{rep.phoneDisplay}</p>
                  <p>{rep.email}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={rep.callHref}
                    className="rounded-full border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Call
                  </a>
                  <a
                    href={rep.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={rep.emailHref}
                    className="rounded-full border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Email
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
