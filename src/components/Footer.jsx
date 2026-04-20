import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import {
  footerColumns,
  footerConnectLinks,
  footerPaymentMethods,
} from "../data/storeData";
import { companyContact } from "../data/contactData";

export default function Footer() {
  const [openSection, setOpenSection] = useState("Customer Service");
  const mobileSections = [
    ...footerColumns.map((col) => ({
      title: col.title,
      type: "links",
      links: col.links,
    })),
    {
      title: "Connect",
      type: "links",
      links: footerConnectLinks.map((item) => ({
        label: item.label,
        path: item.path,
      })),
    },
    {
      title: "Address",
      type: "address",
    },
  ];

  return (
    <footer className="mt-8 bg-[#0f172a] text-white">
      <div className="site-shell px-0 py-7 sm:py-9">
        <div className="space-y-3 lg:hidden">
          {mobileSections.map((section) => {
            const isOpen = openSection === section.title;

            return (
              <div
                key={section.title}
                className="overflow-hidden rounded-[18px] border border-white/10 bg-white/[0.03]"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenSection((current) =>
                      current === section.title ? "" : section.title
                    )
                  }
                  className="flex w-full items-center justify-between px-4 py-4 text-left"
                >
                  <span className="text-[15px] font-semibold text-white">
                    {section.title}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`transition ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {isOpen ? (
                  <div className="border-t border-white/10 px-4 py-3">
                    {section.type === "links" ? (
                      <ul className="space-y-2.5">
                        {section.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              to={link.path}
                              className="block text-[13px] text-white/70 transition hover:text-white"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="space-y-1 text-[12.5px] leading-5 text-white/70">
                        <p className="font-semibold text-white">{companyContact.legalName}</p>
                        {companyContact.addressLines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                        <p>Email: {companyContact.supportEmail}</p>
                        <p>{companyContact.customerCareNumber}</p>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="hidden grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid lg:grid-cols-6">
          {footerColumns.map((col) => (
            <div key={col.title}>
              <h3 className="mb-3 text-[16px] font-semibold text-white">
                {col.title}
              </h3>

              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      className="inline-block text-[13px] text-white/60 transition duration-300 hover:translate-x-1 hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
              <h3 className="mb-3 text-[16px] font-semibold text-white">
              Connect
            </h3>

            <ul className="space-y-2">
              {footerConnectLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.path}
                    className="inline-block text-[13px] text-white/60 transition duration-300 hover:translate-x-1 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
              <h3 className="mb-3 text-[16px] font-semibold text-white">
              Address
            </h3>

            <div className="space-y-1 text-[12.5px] leading-5 text-white/60">
              <p className="font-semibold text-white">{companyContact.legalName}</p>
              {companyContact.addressLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p>Email: {companyContact.supportEmail}</p>
              <p>{companyContact.customerCareNumber}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full border-t border-white/10" />

      <div className="w-full bg-[#000000]">
        <div className="site-shell flex flex-col gap-3 px-0 py-4 text-[12px] text-white/60 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-4">
            <Link
              to="/sitemap"
              className="transition duration-300 hover:text-white"
            >
              Sitemap
            </Link>
            <Link
              to="/privacy"
              className="transition duration-300 hover:text-white"
            >
              Privacy
            </Link>
          </div>

          <p className="text-center md:text-left">
            © 2026 {companyContact.brandName}. All rights reserved.
          </p>

          <div className="flex flex-wrap gap-2 md:justify-end">
            {footerPaymentMethods.map((item) => (
              <span
                key={item}
                className="rounded bg-white px-2 py-1 text-[10px] font-semibold text-black"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
