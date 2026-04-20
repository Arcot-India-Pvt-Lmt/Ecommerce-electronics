import { Clock3, Mail, MessageCircle, Phone, Users } from "lucide-react";
import { companyContact, salesRepCards, supportChannels } from "../data/contactData";

const businessHours = [
  "Monday to Saturday: 9:30 AM - 6:30 PM",
  "Sunday: Closed",
  "Priority support for active orders and commercial enquiries during business hours",
];

function InfoSection({ title, children }) {
  return (
    <section className="rounded-[8px] border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-[22px] font-semibold text-slate-900">{title}</h2>
      <div className="mt-4 text-[15px] leading-7 text-slate-600">{children}</div>
    </section>
  );
}

export default function ContactSupportPage() {
  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1120px] space-y-6">
        <div className="rounded-[8px] border border-slate-200 bg-white p-8 shadow-sm">
          <span className="inline-flex rounded-full bg-[#e9f2ff] px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2f67e8]">
            Contact Support
          </span>
          <h1 className="mt-4 text-[32px] font-semibold text-slate-900">
            Talk to the Glowtronics support team
          </h1>
          <p className="mt-3 max-w-[760px] text-[15px] leading-7 text-slate-600">
            Reach us for product guidance, order support, quotation help, shipping
            questions, and account assistance. We keep the contact details on this
            page synced with the same company data used across the rest of the site.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <a
            href={companyContact.callHref}
            className="rounded-[8px] border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-[8px] bg-[#eef4ff] text-[#2f67e8]">
              <Phone size={20} />
            </div>
            <h2 className="mt-4 text-[18px] font-semibold text-slate-900">Customer Care</h2>
            <p className="mt-2 text-[14px] leading-6 text-slate-600">
              Speak directly with the support team for urgent account or order help.
            </p>
            <p className="mt-4 text-[14px] font-semibold text-slate-900">
              {companyContact.customerCareNumber}
            </p>
          </a>

          <a
            href={companyContact.whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="rounded-[8px] border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-[8px] bg-[#ecfdf3] text-[#16a34a]">
              <MessageCircle size={20} />
            </div>
            <h2 className="mt-4 text-[18px] font-semibold text-slate-900">WhatsApp Support</h2>
            <p className="mt-2 text-[14px] leading-6 text-slate-600">
              Share product references, screenshots, or follow-up requests with the team.
            </p>
            <p className="mt-4 text-[14px] font-semibold text-slate-900">
              {companyContact.whatsappNumber}
            </p>
          </a>

          <a
            href={companyContact.emailHref}
            className="rounded-[8px] border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-[8px] bg-[#fff4e8] text-[#c46a1d]">
              <Mail size={20} />
            </div>
            <h2 className="mt-4 text-[18px] font-semibold text-slate-900">Email Support</h2>
            <p className="mt-2 text-[14px] leading-6 text-slate-600">
              Send RFQs, project requirements, or policy questions to our support mailbox.
            </p>
            <p className="mt-4 text-[14px] font-semibold text-slate-900">
              {companyContact.supportEmail}
            </p>
          </a>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <InfoSection title="Support Details">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Clock3 size={18} className="mt-1 text-slate-500" />
                <div>
                  <p className="font-semibold text-slate-900">Business Hours</p>
                  <ul className="mt-2 space-y-1">
                    {businessHours.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <p className="font-semibold text-slate-900">Registered Office</p>
                <div className="mt-2 space-y-1">
                  <p>{companyContact.legalName}</p>
                  {companyContact.addressLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-semibold text-slate-900">How We Help</p>
                <p className="mt-2">
                  Our team supports product selection, quotation follow-ups, order
                  assistance, delivery escalations, and account-related questions. For
                  the fastest response, include your order number, enquiry number, or
                  product reference when you contact us.
                </p>
              </div>
            </div>
          </InfoSection>

          <InfoSection title="Support Channels">
            <div className="space-y-4">
              {supportChannels.map((channel) => (
                <div
                  key={channel.id}
                  className="rounded-[8px] border border-slate-200 bg-slate-50 px-4 py-4"
                >
                  <p className="font-semibold text-slate-900">{channel.title}</p>
                  <p className="mt-1 text-[14px] text-slate-600">{channel.description}</p>
                  <p className="mt-2 text-[14px] font-semibold text-slate-900">
                    {channel.displayValue}
                  </p>
                </div>
              ))}
            </div>
          </InfoSection>
        </div>

        <InfoSection title="Team Contacts">
          <div className="grid gap-4 md:grid-cols-2">
            {salesRepCards.map((rep) => (
              <div key={rep.id} className="rounded-[8px] border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#eef4ff] text-[#2f67e8]">
                    <Users size={18} />
                  </div>
                  <div>
                    <p className="text-[18px] font-semibold text-slate-900">{rep.name}</p>
                    <p className="mt-1 text-[14px] text-slate-600">
                      {rep.role} - {rep.region}
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-1 text-[14px] text-slate-700">
                  <p>{rep.phoneDisplay}</p>
                  <p>{rep.email}</p>
                </div>
              </div>
            ))}
          </div>
        </InfoSection>
      </div>
    </section>
  );
}
