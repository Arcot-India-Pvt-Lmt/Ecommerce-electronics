const primaryPhoneDisplay = "+91 9090903837";
const primaryPhoneRaw = "919090903837";
const supportEmail = "sales@glowtronics.com";

export const companyContact = {
  brandName: "Glowtronics",
  legalName: "GLOWTRONICS INDIA PRIVATE LIMITED",
  supportEmail,
  customerCareNumber: primaryPhoneDisplay,
  customerCareNumberRaw: primaryPhoneRaw,
  whatsappNumber: primaryPhoneDisplay,
  whatsappNumberRaw: primaryPhoneRaw,
  addressLines: ["Bengaluru - 560022"],
  whatsappHref: `https://wa.me/${primaryPhoneRaw}`,
  callHref: `tel:+${primaryPhoneRaw}`,
  emailHref: `mailto:${supportEmail}`,
};

export const salesRepCards = [
  {
    id: "rep-ananya",
    name: "Ananya Sharma",
    role: "Inside Sales Representative",
    region: "Industrial Projects",
    phoneDisplay: primaryPhoneDisplay,
    phoneRaw: primaryPhoneRaw,
    email: supportEmail,
    whatsappHref: `https://wa.me/${primaryPhoneRaw}`,
    callHref: `tel:+${primaryPhoneRaw}`,
    emailHref: `mailto:${supportEmail}`,
  },
  {
    id: "rep-raghav",
    name: "Raghav Mehta",
    role: "Key Account Manager",
    region: "Business Buying Support",
    phoneDisplay: primaryPhoneDisplay,
    phoneRaw: primaryPhoneRaw,
    email: supportEmail,
    whatsappHref: `https://wa.me/${primaryPhoneRaw}`,
    callHref: `tel:+${primaryPhoneRaw}`,
    emailHref: `mailto:${supportEmail}`,
  },
];

export const supportChannels = [
  {
    id: "whatsapp",
    title: "WhatsApp Support",
    description: "Chat with our team for faster product and order help.",
    actionLabel: "Open WhatsApp",
    actionHref: companyContact.whatsappHref,
    displayValue: companyContact.whatsappNumber,
  },
  {
    id: "call",
    title: "Customer Care",
    description: "Speak directly with support for urgent assistance.",
    actionLabel: "Call Now",
    actionHref: companyContact.callHref,
    displayValue: companyContact.customerCareNumber,
  },
  {
    id: "email",
    title: "Email Support",
    description: "Send your enquiry details and our team will respond.",
    actionLabel: "Send Email",
    actionHref: companyContact.emailHref,
    displayValue: companyContact.supportEmail,
  },
];
