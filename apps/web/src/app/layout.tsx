import type { Metadata } from "next";
import "./globals.css";
import "./future-play.css";
import "./responsive.css";
import { GuestArcade } from "@/components/GuestArcade";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import DailyChallengeBridge from "@/components/DailyChallengeBridge";
import { PUBLIC_SCORE_SUBMISSIONS_ENABLED } from "@/lib/launchPolicy";
import AnalyticsChoices from "@/components/AnalyticsChoices";
import { ANALYTICS_ENABLED } from "@/lib/publicAnalytics";

const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "";
// Optional Search Console HTML-tag verification, configured in Cloudflare Builds.
const searchConsoleToken = (process.env.GOOGLE_SITE_VERIFICATION || "").trim();

export const metadata: Metadata = {
  metadataBase: new URL("https://webgamearena.com"),
  title: "WebGameArena",
  description: "Play, compete, and build communities in browser-based games.",
  ...(searchConsoleToken ? { verification: { google: searchConsoleToken } } : {}),
  ...(adsenseClientId
    ? {
        other: {
          "google-adsense-account": adsenseClientId,
        },
      }
    : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {

  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <GuestArcade><div className="appShell">
          <SiteHeader />
          <main className="main">{children}</main>
          <SiteFooter><AnalyticsChoices enabled={ANALYTICS_ENABLED} /></SiteFooter>
        </div></GuestArcade>

        {PUBLIC_SCORE_SUBMISSIONS_ENABLED ? <DailyChallengeBridge /> : null}
        {/* Advertising remains paused independently of optional analytics. */}
      </body>
    </html>
  );
}
