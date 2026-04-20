import { Link } from "react-router-dom";
import { companyContact } from "../data/contactData";

function InfoSection({ title, children }) {
  return (
    <section className="rounded-[8px] border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-[22px] font-semibold text-slate-900">{title}</h2>
      <div className="mt-4 space-y-4 text-[15px] leading-7 text-slate-600">{children}</div>
    </section>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1120px] space-y-6">
        <div className="rounded-[8px] border border-slate-200 bg-white p-8 shadow-sm">
          <span className="inline-flex rounded-full bg-[#eef4ff] px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2f67e8]">
            Privacy Policy
          </span>
          <h1 className="mt-4 text-[32px] font-semibold text-slate-900">
            How customer information is handled
          </h1>
          <p className="mt-3 max-w-[780px] text-[15px] leading-7 text-slate-600">
            This page explains, at a high level, how account, order, and support data is
            handled in the project experience. We aim to use customer information only for
            legitimate business, support, and transaction-related purposes.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <InfoSection title="Information We Collect">
            <p>
              We may collect customer details such as name, phone number, email address,
              account preferences, order information, enquiry details, and delivery-related
              data needed to fulfill requests and support account activity.
            </p>
          </InfoSection>

          <InfoSection title="How Information Is Used">
            <p>
              Customer data is used to manage accounts, process orders and enquiries,
              provide support, coordinate shipping, improve service quality, and share
              essential transaction-related communication.
            </p>
          </InfoSection>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <InfoSection title="Payments and Security">
            <p>
              Payment-related flows and account activity should be handled with appropriate
              security controls. We work to limit unnecessary exposure of sensitive customer
              information and use it only where required for the intended transaction or support flow.
            </p>
          </InfoSection>

          <InfoSection title="Cookies and Basic Tracking">
            <p>
              The frontend may use browser storage or similar session tools for account state,
              cart items, enquiry drafts, saved preferences, and other convenience features
              that help the experience behave consistently across visits on the same device.
            </p>
          </InfoSection>
        </div>

        <InfoSection title="Privacy Questions">
          <p>
            If you have questions about privacy, account data, or support communications,
            contact the team using the details below.
          </p>
          <div className="space-y-1">
            <p>{companyContact.legalName}</p>
            <p>{companyContact.supportEmail}</p>
            <p>{companyContact.customerCareNumber}</p>
          </div>
          <Link
            to="/contact-support"
            className="inline-flex rounded-[8px] bg-[#111111] px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-[#000000]"
          >
            Contact Support
          </Link>
        </InfoSection>
      </div>
    </section>
  );
}
