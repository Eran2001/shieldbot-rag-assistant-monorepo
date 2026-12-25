/* Set in the root .env, and in the host's settings. Both are shown to people, so neither is secret. */
export const SUPPORT_CONTACT = {
  email: import.meta.env.VITE_SUPPORT_EMAIL?.trim() ?? "",
  phone: import.meta.env.VITE_SUPPORT_PHONE?.trim() ?? "",
};
