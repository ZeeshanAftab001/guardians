// Edit these values. Later, move payments/contact into the API "settings" table.
export const SITE = {
  name: "The Guardians",
  tagline: "For people, with people",
  email: "info@example.org",
  phone: "+92 300 0000000",
  whatsapp: "923000000000", // international format, no + or spaces
  address: "Islamabad, Pakistan",
  social: {
    facebook: "https://www.facebook.com/theguardians91",
    instagram: "",
    youtube: "",
  },
  payments: {
    easypaisa: { title: "Account title here", number: "03XX-XXXXXXX" },
    bank: {
      bank: "Allied Bank",
      title: "Account title here",
      number: "XXXX-XXXXXXXXXXXX",
      iban: "PK00ABPA0000000000000000",
    },
  },
};
