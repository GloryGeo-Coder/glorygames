import Link from "next/link";
import type { ReactNode } from "react";
import { GamePreviewCard } from "./GamePreviewCard";
import { gamePagePath } from "@/lib/gamePaths";
import { SKY_TEMPLE } from "@/lib/skyTempleLaunch";

const previews: Record<string, string> = {
  "brick-blaster": "brick-blaster",
  "word-dash": "word-dash",
  [SKY_TEMPLE.slug]: "sky-temple",
};

export function CatalogueCard({ slug, title, className, art, children }: {
  slug: string; title: string; className: string; art: ReactNode; children: ReactNode;
}) {
  const href = gamePagePath(slug);
  const preview = previews[slug];
  return preview
    ? <GamePreviewCard clip={preview} href={href} title={title} className={className} art={art}>{children}</GamePreviewCard>
    : <Link href={href} className={className} aria-label={`Play ${title}`}>{art}{children}</Link>;
}
