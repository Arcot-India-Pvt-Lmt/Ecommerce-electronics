import { Link } from "react-router-dom";

function InfoSection({ title, children }) {
  return (
    <section className="rounded-[8px] border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-[22px] font-semibold text-slate-900">{title}</h2>
      <div className="mt-4 space-y-4 text-[15px] leading-7 text-slate-600">{children}</div>
    </section>
  );
}

export default function ReturnPolicyPage() {
  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1120px] space-y-6">
        <div className="rounded-[8px] border border-slate-200 bg-white p-8 shadow-sm">
          <span className="inline-flex rounded-full bg-[#fff4e8] px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#c46a1d]">
            Return Policy
          </span>
          <h1 className="mt-4 text-[32px] font-semibold text-slate-900">
            Returns and refund support
          </h1>
          <p className="mt-3 max-w-[780px] text-[15px] leading-7 text-slate-600">
            We review return requests carefully to protect customers and keep product
            handling safe. If there is a delivery issue, damage in transit, or an
            incorrect item, contact support promptly so the team can guide the next step.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <InfoSection title="Return Eligibility">
            <p>
              Return requests should be raised for damaged shipments, incorrect items,
              or materially defective products. Items should be unused, in original
              packaging, and accompanied by the relevant order details where possible.
            </p>
            <p>
              We recommend inspecting deliveries promptly after receipt and reporting
              issues as soon as they are identified.
            </p>
          </InfoSection>

          <InfoSection title="Return Window">
            <p>
              Return requests should generally be raised within 7 days of delivery so
              the support team can review the shipment condition and order details while
              the case is still active.
            </p>
          </InfoSection>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <InfoSection title="Non-Returnable Cases">
            <ul className="list-disc space-y-2 pl-5">
              <li>Items damaged after installation or customer misuse</li>
              <li>Products returned without the original packaging or key accessories</li>
              <li>Custom, project-specific, or special procurement items unless approved</li>
              <li>Requests raised too late for safe verification of the delivery issue</li>
            </ul>
          </InfoSection>

          <InfoSection title="Refund Process">
            <p>
              Once the support team validates a return case, the order is reviewed for
              replacement, credit, or refund as appropriate. Refund timelines can vary
              depending on the payment method and the nature of the issue reported.
            </p>
            <p>
              Please keep the order number, invoice details, and photos ready when you
              contact us. That helps the team resolve the issue faster.
            </p>
          </InfoSection>
        </div>

        <InfoSection title="Need Help With a Return?">
          <p>
            For active return support, reach out through the contact page with your order
            number, item details, and a short description of the issue.
          </p>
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
