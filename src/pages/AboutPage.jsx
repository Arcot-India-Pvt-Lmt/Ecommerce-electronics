function InfoSection({ title, children }) {
  return (
    <section className="rounded-[8px] border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-[22px] font-semibold text-slate-900">{title}</h2>
      <div className="mt-4 space-y-4 text-[15px] leading-7 text-slate-600">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1120px] space-y-6">
        <div className="rounded-[8px] border border-slate-200 bg-white p-8 shadow-sm">
          <span className="inline-flex rounded-full bg-[#e9f2ff] px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2f67e8]">
            About Us
          </span>
          <h1 className="mt-4 text-[32px] font-semibold text-slate-900">
            Built for dependable electrical buying
          </h1>
          <p className="mt-3 max-w-[780px] text-[15px] leading-7 text-slate-600">
            Glowtronics serves businesses, contractors, panel builders, OEMs, and
            industrial buyers with a focused electrical catalog, responsive support,
            and practical commercial assistance. Our goal is to make procurement feel
            reliable, transparent, and easy to work with at every stage.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <InfoSection title="Who We Are">
            <p>
              We are a customer-first electrical commerce business built around
              product availability, trusted brands, and strong after-sales support.
              The platform is designed to help buyers move from browsing to enquiry,
              quotation, and repeat purchasing with less friction.
            </p>
            <p>
              Whether the requirement is a single urgent line item or a larger
              commercial purchase, we focus on giving customers a clear path to find
              products, request support, and keep business moving.
            </p>
          </InfoSection>

          <InfoSection title="What We Value">
            <p>
              Reliability, responsiveness, and product clarity guide the experience we
              build. We value straightforward communication, real support access, and
              practical solutions that help customers make confident purchase decisions.
            </p>
          </InfoSection>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[8px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-[20px] font-semibold text-slate-900">Mission</h2>
            <p className="mt-3 text-[15px] leading-7 text-slate-600">
              To simplify electrical sourcing with a dependable digital experience and
              responsive support for every customer segment we serve.
            </p>
          </div>
          <div className="rounded-[8px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-[20px] font-semibold text-slate-900">Trust</h2>
            <p className="mt-3 text-[15px] leading-7 text-slate-600">
              We work to earn trust through clear communication, practical policies,
              and support that stays available after checkout or enquiry submission.
            </p>
          </div>
          <div className="rounded-[8px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-[20px] font-semibold text-slate-900">Support</h2>
            <p className="mt-3 text-[15px] leading-7 text-slate-600">
              Our team helps with product guidance, commercial questions, order help,
              and coordination for customers buying for projects or repeat requirements.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
