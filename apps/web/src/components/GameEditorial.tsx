import { profile, difficulty, saves } from "@/lib/gameDiscovery";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { getGameEditorial } from "@/content/gameEditorials";
import FirstWalkthrough from "./FirstWalkthrough";

type Props = {
  slug: string;
  title: string;
  openingAtLaunch?: boolean;
};

const listStyle = {
  color: "rgba(255,255,255,.78)",
  lineHeight: 1.85,
  paddingLeft: 22,
} as const;

const paragraphStyle = {
  color: "rgba(255,255,255,.8)",
  lineHeight: 1.8,
  marginTop: 10,
} as const;

/**
 * Server-rendered, independently authored game guides.
 * Shared by playable pages and game detail pages so all games have
 * meaningful crawlable text without duplicating editorial logic.
 */
export default function GameEditorial({ slug, title, openingAtLaunch = false }: Props) {
  const { stamps } = require("../../public/games/_shared/arcade-passport.js") as {
    stamps: { slug: string; name: string; goal: string; icon: string }[];
  };
  const start = profile(slug);
  const badge = stamps.find(item => item.slug === slug);
  const guide = getGameEditorial(slug);
  if (!guide) {
    return null;
  }

  const narrativeGames = new Set([
    "city-quest-rise-of-the-guardian",
    "climate-rescue-quest",
    "cyber-shield-academy",
    "kasi-quest-2",
    "kasi-quest",
    "lost-jungle-3d-temple-of-the-sun",
    "map-master-africa",
    "neon-orb-defender",
    "physics-force-lab",
    "recycle-rush",
    "science-lab-dash",
    "sky-temple-3d-rise-of-the-relic-master",
    "space-dodger",
    "space-pilot-platformer",
  ]);
  const storyHeading = narrativeGames.has(slug)
    ? "Story and setting"
    : "Premise and setting";

  return (
    <section
      className="section gameEditorialSection"
      aria-labelledby={`guide-${slug}`}
    >
      <div className="sectionTitle">
        <div>
          <span className="badge">Complete game guide</span>
          <h2 id={`guide-${slug}`}>
            Discover {title}{guide.sponsor ? ` - Sponsored by ${guide.sponsor}` : ""}
          </h2>
          <p>
            {openingAtLaunch ? <strong>What saves? </strong> : <>{guide.opening.objective} {guide.opening.tip} </>}{guide.opening.save}
          </p>
          {start && <p style={paragraphStyle} data-opening-rating>
            <strong>{difficulty[start.level]} start &middot; about {start.estimate} &middot; {saves[start.save]}</strong>
          </p>}
          {badge && <p style={paragraphStyle}>
            <strong><span aria-hidden="true">{badge.icon}</span> {badge.name}</strong> &middot; {badge.goal}{" "}
            <a className="passportCollectionLink" href="/my-arcade#passport">Open Arcade Passport</a>
          </p>}
        </div>
        <a className="pill" data-arcade-launch={slug} href={gameLaunchPath(slug)} target="_blank" rel="noopener noreferrer" aria-label={`Play ${title} (opens in a new tab)`}>
          Play {title} →
        </a>
      </div>

      <FirstWalkthrough slug={slug} />
      <article className="heroCard gameDetailPanel" style={{ marginTop: 16 }}>
        <h2>About {title}</h2>
        {guide.overview.map((paragraph, index) => (
          <p key={index} style={paragraphStyle}>
            {paragraph}
          </p>
        ))}
      </article>

      <article className="heroCard gameDetailPanel" style={{ marginTop: 16 }}>
        <h2>{storyHeading}</h2>
        {guide.story.map((paragraph, index) => (
          <p key={index} style={paragraphStyle}>
            {paragraph}
          </p>
        ))}
      </article>

      <div className="gameDetailInfoGrid" style={{ marginTop: 16 }}>
        <article className="heroCard gameDetailPanel">
          <h2>How to play {title}</h2>
          <ol style={listStyle}>
            {guide.howToPlay.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </article>
        <article className="heroCard gameDetailPanel">
          <h2>Desktop and mobile controls</h2>
          <h3>Desktop</h3>
          <ul style={listStyle}>
            {guide.desktop.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ul>
          <h3>Mobile</h3>
          <ul style={listStyle}>
            {guide.mobile.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ul>
          {guide.controller && (
            <>
              <h3>Controller · default layout</h3>
              <p style={paragraphStyle}>{guide.controller}</p>
            </>
          )}
        </article>
      </div>

      <div className="gameDetailInfoGrid" style={{ marginTop: 16 }}>
        <article className="heroCard gameDetailPanel">
          <h2>Features and gameplay mechanics</h2>
          {guide.systems.map((system, index) => (
            <div key={index} style={{ marginTop: 14 }}>
              <h3>{system.title}</h3>
              <p style={paragraphStyle}>{system.body}</p>
            </div>
          ))}
        </article>
        <article className="heroCard gameDetailPanel">
          <h2>Objectives, progress and scoring</h2>
          {guide.progression.map((paragraph, index) => (
            <p key={index} style={paragraphStyle}>
              {paragraph}
            </p>
          ))}
        </article>
      </div>

      <article className="heroCard gameDetailPanel" style={{ marginTop: 16 }}>
        <h2>Tips and strategies for {title}</h2>
        <ul style={listStyle}>
          {guide.tips.map((tip, index) => (
            <li key={index}>{tip}</li>
          ))}
        </ul>
      </article>

      {guide.learning?.length ? (
        <article className="heroCard gameDetailPanel" style={{ marginTop: 16 }}>
          <h2>What you can learn</h2>
          {guide.learning.map((paragraph, index) => (
            <p key={index} style={paragraphStyle}>
              {paragraph}
            </p>
          ))}
        </article>
      ) : null}

      <article className="heroCard gameDetailPanel" style={{ marginTop: 16 }}>
        <h2>Frequently asked questions about {title}</h2>
        {guide.faqs.map(({ q, a }, index) => (
          <div key={index} style={{ marginTop: 16 }}>
            <h3>{q}</h3>
            <p style={paragraphStyle}>{a}</p>
          </div>
        ))}
      </article>
    </section>
  );
}
