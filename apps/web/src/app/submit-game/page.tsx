// apps/web/src/app/submit-game/page.tsx

import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Developer guidelines | WebGameArena",
  description:
    "Technical, control and safety guidelines for browser games on WebGameArena. Public game submissions are closed.",
  alternates: {
    canonical: "/submit-game",
  },
  openGraph: {
    title: "Developer guidelines | WebGameArena",
    description:
      "Read the browser, mobile and player safety guidelines for WebGameArena games.",
    url: "https://WebGameArena.com/submit-game",
    siteName: "WebGameArena",
    type: "website",
    locale: "en_ZA",
  },
};

export default function SubmitGamePage() {
  return (
    <InfoPage
      eyebrow="For developers"
      title="Developer guidelines"
      description="Public game submissions are closed. These guidelines describe the controls, file structure and player safety checks for games on WebGameArena."
      cta={{
        label: "Browse Current Games",
        href: "/games",
      }}
      sections={[
        {
          title: "What kind of games fit WebGameArena?",
          body: [
            "Mobile-first HTML5 games that work smoothly on phones, tablets and desktop browsers.",
            "Games with clear controls, quick loading times and simple player onboarding.",
            "Arcade, puzzle, adventure, educational, racing, casual, strategy and family-friendly games.",
          ],
        },
        {
          title: "Technical requirements",
          body: [
            "The game should run from a standard index.html file.",
            "Assets should be organised clearly inside the game folder.",
            "The game should support responsive canvas or layout scaling.",
            "The game should avoid unnecessary external dependencies that can break loading.",
            "The game should be tested on Chrome, Edge and mobile browsers where possible.",
          ],
        },
        {
          title: "Player safety requirements",
          body: [
            "Games should be appropriate for a broad player audience.",
            "Avoid harmful, hateful, sexually explicit or exploitative content.",
            "Avoid deceptive mechanics, misleading rewards or unsafe downloads.",
            "If a game includes chat or user-generated content, moderation and safety should be considered.",
          ],
        },
        {
          title: "Recommended game folder structure",
          body: [
            "index.html — the main game entry point.",
            "game.js — the main gameplay logic.",
            "styles.css — responsive game styling.",
            "assets/ — images, sounds, sprites and backgrounds.",
            "game.json — optional metadata such as title, description, category and tags.",
          ],
        },
        {
          title: "Suggested metadata",
          body: [
            "Title and short description.",
            "Primary category such as Arcade, Adventure, Puzzle, Educational or Racing.",
            "Tags such as mobile, touch, platformer, reflex, learning or casual.",
            "Recommended age suitability and any important gameplay notes.",
          ],
        },
        {
          title: "Game credits and corrections",
          body: "For a correction to a published game or a question about asset credits, send the game title and page address to games@webgamearena.com.",
        },
      ]}
    />
  );
}