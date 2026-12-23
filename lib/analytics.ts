import { track } from "@vercel/analytics";

// Custom events, sent to Vercel Web Analytics. Page views are automatic.
// Never put a wallet address, handle or access code in the properties.

type AnalyticsEvent =
  | "access_code_valid"
  | "access_code_rejected"
  | "access_apply_success"
  | "access_apply_error"
  | "click_whitelist"
  | "submit_whitelist_success"
  | "submit_whitelist_error"
  | "submit_whitelist_duplicate"
  | "click_social_x"
  | "click_social_discord"
  | "click_opensea"
  | "wallet_connect_success"
  | "wallet_disconnect"
  | "verse_wallet_signin"
  | "verse_quest_complete"
  | "verse_quest_submit"
  | "verse_leaderboard_search"
  | "view_gallery_lightbox"
  | "scroll_depth_50"
  | "scroll_depth_90";

export function trackEvent(event: AnalyticsEvent, properties?: Record<string, string | number | boolean>) {
  track(event, properties);
}
