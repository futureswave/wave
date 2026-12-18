// The site's absolute origin, without a trailing slash, so `${SITE_URL}/path`
// never produces "//path" (the production env value ends in "/").
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://vanthverse.com").replace(/\/+$/, "");
