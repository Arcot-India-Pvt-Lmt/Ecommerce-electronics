import { Link } from "react-router-dom";

function InfoSection({ title, children }) {
  return (
    <section className="rounded-[8px] border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-[22px] font-semibold text-slate-900">{title}</h2>
      <div className="mt-4 space-y-4 text-[15px] leading-7 text-slate-600">{children}</div>
    </section>
  );
}

export default function ShippingInfoPage() {
  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1120px] space-y-6">
        <div className="rounded-[8px] border border-slate-200 bg-white p-8 shadow-sm">
          <span className="inline-flex rounded-full bg-[#eef4ff] px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2f67e8]">
            Shipping Info
          </span>
          <h1 className="mt-4 text-[32px] font-semibold text-slate-900">
            Shipping guidance and delivery expectations
          </h1>
          <p className="mt-3 max-w-[780px] text-[15px] leading-7 text-slate-600">
            We support shipping coordination for customers across India. Delivery timing
            depends on stock availability, order verification, destination, and carrier
            movement for the selected shipment.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <InfoSection title="Shipping Coverage">
            <p>
              Orders are processed for customers across India, subject to serviceability,
              product availability, and destination-specific logistics support.
            </p>
          </InfoSection>

          <InfoSection title="Order Processing Time">
            <p>
              Standard orders are typically reviewed and prepared after payment or order
              confirmation. Processing time may vary for bulk, project, or special
              procurement requirements.
            </p>
          </InfoSection>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <InfoSection title="Estimated Delivery Timing">
            <p>
              Delivery timing depends on your location, order size, and warehouse dispatch
              readiness. Metro deliveries may move faster than remote or project-site shipments.
            </p>
          </InfoSection>

          <InfoSection title="Tracking and Shipping Updates">
            <p>
              Once an order is processed, customers can review shipping progress through
              order updates and support follow-up. If tracking support is needed, please
              keep the order number ready before contacting the team.
            </p>
          </InfoSection>
        </div>

        <InfoSection title="Delays or Delivery Issues">
          <p>
            External logistics delays, address mismatches, stock constraints, or local
            service disruptions can affect delivery timing. If your order needs urgent
            attention, contact support and include the order reference for faster assistance.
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
