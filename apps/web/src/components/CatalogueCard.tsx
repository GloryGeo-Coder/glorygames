import { Favourite } from "./GuestArcade";
import Link from "next/link";
import type { ReactNode } from "react";
import { GamePreviewCard } from "./GamePreviewCard";
import { gamePagePath } from "@/lib/gamePaths";
import { SKY_TEMPLE } from "@/lib/skyTempleLaunch";
import { GAME_CATALOG } from "@/lib/gameCatalog";

export function CatalogueCard({ slug, title, className, art, children }: {
  slug: string; title: string; className: string; art: ReactNode; children: ReactNode;
}) {
  const href = gamePagePath(slug);
  const clip = slug === SKY_TEMPLE.slug ? "sky-temple" : slug;
  return Object.hasOwn(GAME_CATALOG, slug)
    ? <div className="arcadeTile"><GamePreviewCard clip={clip} href={href} title={title} className={className} art={art}>{children}</GamePreviewCard>
        <Favourite compact slug={slug} title={title} />
      </div>
    : <Link href={href} className={className} aria-label={`Play ${title}`}>{art}{children}</Link>;
}
