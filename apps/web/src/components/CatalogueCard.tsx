import Link from "next/link";
import type { ReactNode } from "react";
import { GamePreviewCard } from "./GamePreviewCard";
import { gamePagePath } from "@/lib/gamePaths";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { SKY_TEMPLE } from "@/lib/skyTempleLaunch";

const previews: Record<string, { clip: string; entry: string }> = {
  "brick-blaster": { clip: "brick-blaster", entry: "/games/brick-blaster/index.html" },
  "word-dash": { clip: "word-dash", entry: "/games/word-dash/index.html" },
  [SKY_TEMPLE.slug]: { clip: "sky-temple", entry: "/games/" + SKY_TEMPLE.slug + "/preview3d/index.html" },
};

export function CatalogueCard({ slug, title, className, art, children }: {
  slug: string; title: string; className: string; art: ReactNode; children: ReactNode;
}) {
  const href = gamePagePath(slug);
  const preview = previews[slug];
  return preview
    ? <GamePreviewCard {...preview} href={href} launchHref={gameLaunchPath(slug)} title={title} className={className} art={art}>{children}</GamePreviewCard>
    : <Link href={href} className={className} aria-label={`Play ${title}`}>{art}{children}</Link>;
}
