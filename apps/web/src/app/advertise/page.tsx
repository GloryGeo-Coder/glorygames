// apps/web/src/app/advertise/page.tsx

import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Sponsorship enquiries | WebGameArena",
  description:
    "Contact WebGameArena about a sponsorship for a named browser game or learning activity.",
  alternates: {
    canonical: "/advertise",
  },
  openGraph: {
    title: "Advertise on WebGameArena",
    description:
      "Discuss sponsorship ideas for individual games and educational activities.",
    url: "https://webgamearena.com/advertise",
    siteName: "WebGameArena",
    type: "website",
    locale: "en_ZA",
  },
};

export default function AdvertisePage() {
  return (
    <InfoPage
      eyebrow="Advertise"
      title="Sponsorship enquiries"
      description="We welcome proposals for individual games and learning activities. Display and in-game advertising are currently paused."
      updated="12 December 2026"
      cta={{
        label: "Explore Games",
        href: "/games",
      }}
      sections={[
        {
          title: "Tell us about the game and the activity",
          body: "Name the game, the audience you hope to reach and what players would do. A materials investigation in Science Lab Dash and a sorting mission in Recycle Rush teach different skills. Tell us which activity fits your proposal and why.",
        },
        {
          title: "What players will see",
          body: "Any agreed sponsorship must be clearly labelled. Game controls, learning certificates and competitive scores stay independent of sponsorship. We review proposals for suitability for a family audience before discussing placement.",
        },
        {
          title: "Advertising enquiries",
          body: [
            "For advertising and sponsorship enquiries, email ads@webgamearena.com.",
            "For general support, email support@webgamearena.com.",
            "For privacy or cookie-related questions, email privacy@webgamearena.com.",
          ],
        },
      ]}
    />
  );
}
