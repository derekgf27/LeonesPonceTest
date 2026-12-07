/** The newsletter sign-up (footer, /contacto) only shows once Mailchimp is set up; until then it would only say "not available". */
export function isNewsletterConfigured() {
  return Boolean(process.env.MAILCHIMP_API_KEY && process.env.MAILCHIMP_AUDIENCE_ID);
}
