// Contact details and social links. Leave a value empty to hide it.
export const contact = {
  email: "",
  phone: "",
  whatsapp: "", // full link, e.g. https://wa.me/92XXXXXXXXXX
};
export const socials: { label: "Instagram" | "LinkedIn" | "YouTube" | "Facebook" | "WhatsApp"; href: string }[] = [
  { label: "Instagram", href: "" },
  { label: "LinkedIn", href: "" },
  { label: "YouTube", href: "" },
  { label: "Facebook", href: "" },
  { label: "WhatsApp", href: "" },
];
// The contact/lead API route (/api/contact) exists, so forms are on.
export const formsEnabled = true;
