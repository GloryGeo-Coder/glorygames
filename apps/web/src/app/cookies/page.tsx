// apps/web/src/app/cookies/page.tsx

import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { ANALYTICS_ENABLED, ANALYTICS_NOTICE } from "@/lib/publicAnalytics";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Cookie Policy | WebGameArena",
  description:
    "Read the WebGameArena Cookie Policy to understand how cookies and similar technologies may be used for login sessions, analytics, advertising, preferences and platform improvement.",
  alternates: {
    canonical: "/cookies",
  },
  openGraph: {
    title: "Cookie Policy | WebGameArena",
    description:
      "Learn how WebGameArena uses cookies for sessions, preferences, analytics, advertising and player experience improvements.",
    url: "https://webgamearena.com/cookies",
    siteName: "WebGameArena",
    type: "website",
    locale: "en_ZA",
  },
};

export default function CookiePolicyPage() {
  return (
    <InfoPage
      eyebrow="Cookie Policy"
      title="How WebGameArena may use cookies."
      description="This Cookie Policy explains how WebGameArena may use cookies and similar technologies to support login sessions, preferences, analytics, security, advertising and platform improvement."
      updated="4 December 2026"
      sections={[
 {title:"My Statistics",body:["My Arcade counts games and Passport missions from progress in this browser. It can also remember a standalone game's highest reported points and the date its first extra score was recorded (wga.my-arcade.best.v1 keys). These extra records stay on this device until cleared. Under My Statistics you can pause recording or clear the extra records independently of recent launches. Games can still keep their own saves and scores. Public score submissions are separate."]},
 {title:"Arcade Clubs",body:["Creating or joining a club stores a separate random membership key (wga_club_member_v1) in this browser. It keeps your seat and any captain controls when you return. It is not linked to your sign-in. Do not share the key. Leave your club before clearing browser data. Clearing it breaks access and does not delete the club on the server."]},
 {title:"World Championships",body:["This browser remembers your current month’s practice bests in wga_world_best_v1 and clears stale scores when you return to the current month. Matching weekly practice uses the existing weekly storage. Entering uses the same wga_hall_owner_v1 key as your trophy cabinet. Remove your season entries before clearing that key if you want to delete the records."]},
        {title:"Tournament Hall of Fame",body:["When you collect a championship we save a random cabinet key in this browser’s local storage (wga_hall_owner_v1). It lets you return to your trophies and manage visibility. It stays until you clear it. Clearing it removes your access but leaves the separate Cloudflare records and any published results in place. Delete unwanted trophies first. This key is separate from analytics."]},
        { title: "My Arcade on this device", body: [
          "This browser remembers your favourites and the last eight games you launch from the site. My Arcade uses these lists and supported game saves and achievements to suggest other games locally. Anyone sharing this browser profile can see them, even after sign-out.",
          "Remove a favourite with its heart. In My Arcade you can clear recent games or switch history off. These controls leave game saves and passport stamps intact. Clearing all site data can erase everything. We do not send these lists, saves or stamps to Google Analytics.",
          "Private knockout tournaments last up to 24 hours. This browser keeps up to 12 tournament return codes and random player references so you can reopen your place. Expired entries are removed when you return. Clearing site data loses your place and any host controls. Private leagues use Cloudflare to retain a host reference, team names and crests, season records, game lineups, dates and team results. Standings and trophies follow from those results. Anyone with a league or match invite can see league records and join open matches. The host can delete the league. League storage expires 90 days after creation or the latest host update or completed match. Provider logs and backups may persist longer. This browser remembers league codes, titles, host status and a random return reference until site data is cleared, a guest forgets a league or a removed league is revisited. Clearing browser data loses host controls. League history survives individual room closure. Multiplayer rooms use Cloudflare to hold room codes, temporary player references, assigned nicknames, team choices and names, ready status, games, round times, scores and championship points. Anyone with a code can join an open lobby and see room standings. Scores update automatically during play, outside public rankings. Optional victory cards are made on your device. Sharing sends the displayed winners and result to the destination you choose, without your room code. Cloudflare limits repeated room requests by network address. Rooms close after one hour or when the host closes them. Room data is then scheduled for removal from active storage. Provider backups and operational logs may last longer. This browser keeps up to 12 return places and clears expired ones when you revisit Rooms. Shared links cannot be recalled. Weekly tournaments keep your best runs, random weekly entry codes and trophies in this browser. Playing a tournament alone does not publish a tournament score. If you choose to publish, the site uses the code to generate a weekly nickname and stores your score with public scores. Your nickname, game, date, score and rank may appear on tournament, daily and global boards. The site checks published standings to award trophies here. Clearing browser data removes local trophies and entry codes but does not remove public scores. Contact us for removal. Challenge Arena keeps up to 12 playable attempts, 100 match results and 100 shared score references in this browser. These include games, arcade nicknames, times, targets, scores and random match references. Local records group rivals by nickname. New links include random references so this browser can recognise returned results. Anyone receiving a link or a card can see and forward the game, nicknames and scores. Clearing site data removes local records but cannot recall shared copies. Each game records the day you last met its passport goal in this browser. This lets the site check daily missions and weekly goals. For streaks, this browser remembers which weeks you completed a goal. For the Arcade Championship it keeps qualifying game completion dates by season, so past results and exclusive profile rewards remain available here. My Arcade uses these weeks, your stamps and your cups to unlock milestones and avatars. Your arcade nickname, avatar, frame, title and pinned achievements stay in this browser and are visible to anyone using the same browser profile. These rewards do not appear on the public leaderboard. This browser also keeps the weeks you won an Arcade Cup so you can revisit and share trophies. Clearing site data removes them. You can share individual badges and trophies or make a player card in your browser. The player card shows your arcade nickname, character, frame, title and chosen highlights. Preview it before sharing. Its link opens the recipient’s own My Arcade. The app or website you choose handles what you send under its own privacy settings. Check who can see your post."
        ] },
        ...(ANALYTICS_ENABLED ? [{ title: "Optional Google Analytics cookies and your choice", body: [
          "With adult opt-in, the site counts visits, game launches, first control input and focused seconds with recent activity. Google receives game titles and activity events. A temporary random code links the latest game to the open site tab locally. It is never sent to the server. Withdrawing or closing the original tab stops reporting. Our Cloudflare counter stores only daily totals by game for 30 UTC days. Network addresses are processed for rate limiting. No scores, individual keys pressed, account details or chat are included.",
          "We use basic consent mode: Google Analytics is not loaded and sends no consent ping before an adult confirms they are 18 or over, using this browser themselves and chooses Allow analytics. Continue without analytics or Close leaves analytics off and does not block games. The advertising consent categories remain denied.",
          "After opt-in, this property's _ga and _ga_SVTR9HMDJ2 cookies support visitor/session measurement. Google receives identifiers, filtered page views and IP/browser/device request information, potentially outside South Africa. We configure host-only cookies with a one-hour lifetime and no activity-based extension. These identifiers are personal data, not proof of anonymity. Progress/preferences and the essential one-hour sign-in cookie are separate from optional analytics.",
          "Your permission lasts in memory for this document and measurements from the most recent game launched through it. Reloading the original page requires another opt-in. A tab-only setting remembers that we showed the popup, without storing permission. Use Analytics settings in the footer to reopen it or withdraw. Withdrawal disables further collection, clears this property's analytics cookies and reloads the page to remove the tag. Information Google already received is not recalled by withdrawal. Under-18s, unsure visitors and people sharing a browser with a child should continue without analytics."
        ] }] : []),

{"title": "Current guest-play launch", "body": ["Families, including under-18s, can browse and play available games without creating an account. Parents and guardians should help children choose suitable games and take regular breaks.", "Public chat, score submissions, daily challenges and historical leaderboards are available. Existing account sign-in remains available. New registration and reviews remain paused.", ANALYTICS_NOTICE]},
{"title": "Storage during the current launch", "body": ["Games can store progress, sound preferences and other play settings in local browser storage. Local storage may remain until the game replaces it or you clear this site’s browser data. Clearing it can erase saved progress.", "Existing accounts receive an HTTP-only session cookie with a one-hour maximum age when signing in. Older session tokens are no longer accepted; existing users may need to sign in again. A confirmed sign-out invalidates that session on the server, including copied versions of its token, and clears that browser’s session cookie. Other independently signed-in sessions are unaffected. If sign-out cannot be confirmed, an error is shown so you can retry. The server stores a token fingerprint and expiry for revocation, without storing the token itself. Revocation fingerprints are removed after expiry during later sign-outs; they may remain longer if nobody signs out. Browser controls can remove cookies and local storage; this may sign you out and reset games.", "Community abuse limits also keep server-side keyed identifiers derived from an account or network address, counts and expiry times. Expired counters are cleaned during later community requests and can remain longer during inactivity or in backups. These counters are separate from optional analytics cookies.", "Optional analytics is never required to play. Where available, adults can use Analytics settings; declining or closing the choice leaves analytics off. Advertising remains paused."]},
        {
          title: "1. What are cookies?",
          body: "Cookies are small text files stored on your device by a website. Similar technologies may include local storage, pixels, tags, device identifiers or browser storage. They help websites remember information such as login sessions, preferences and basic usage activity.",
        },
        {
          title: "2. Why WebGameArena may use cookies",
          body: [
            "To keep players signed in where account features are available.",
            "To remember basic preferences and improve the player experience.",
            "To help games and pages load correctly.",
            "To understand how players use the platform so we can improve performance, content and game discovery.",
            "To support security, abuse prevention and platform stability.",
            "To support advertising, sponsorships or analytics if these services are enabled on the website.",
          ],
        },
        {
          title: "3. Types of cookies we may use",
          body: [
            "Essential cookies — needed for core website functions such as authentication, security, routing and page operation.",
            "Preference cookies — used to remember settings or interface preferences.",
            "Analytics cookies — used to understand general usage patterns, game popularity and platform performance.",
            "Advertising cookies — used by advertising partners to deliver, measure and improve ads, including personalized ads where permitted.",
            "Security cookies — used to help protect accounts, prevent spam and reduce misuse of community or leaderboard features.",
          ],
        },
        {
          title: "4. Essential cookies",
          body: "Essential cookies help the platform work properly. These may support login sessions, security checks, routing and other core features needed to use the website. Some parts of WebGameArena may not work correctly if essential cookies are blocked.",
        },
        {
          title: "5. Analytics and improvement cookies",
          body: "Analytics may help WebGameArena understand which pages and games are popular, where errors happen and how the platform can be improved. Analytics should be used in a way that supports platform quality and player experience.",
        },
        {
          title: "6. Google advertising cookies",
          body: [
            "Third-party vendors, including Google, may use cookies to serve ads based on a user's prior visits to WebGameArena.com or other websites.",
            "Google's use of advertising cookies enables Google and its partners to serve ads to users based on visits to WebGameArena.com and/or other sites on the Internet.",
            "Users may opt out of personalized advertising by visiting Google Ads Settings.",
            "Users may also be able to opt out of some third-party vendors' use of cookies for personalized advertising through industry opt-out pages such as aboutads.info, where available.",
          ],
        },
        {
          title: "7. Third-party services",
          body: [
            "Some features may rely on trusted third-party tools such as analytics, hosting, security, database, advertising or measurement services.",
            "These services may use cookies or similar technologies according to their own policies.",
            "Where advertising is used, third-party vendors and ad networks may serve ads on WebGameArena and may place or read cookies on a user's browser.",
          ],
        },
        {
          title: "8. Managing cookies",
          body: [
            "Most browsers allow you to block, delete or manage cookies through browser settings.",
            "Blocking some cookies may affect login, leaderboard features, preferences, chat safety controls or other platform functions.",
            "You can manage personalized advertising preferences through Google Ads Settings where Google advertising is used.",
          ],
        },
        {
          title: "9. Ad placement and gameplay",
          body: "WebGameArena aims to keep advertising clearly separated from game windows, play buttons, fullscreen buttons, chat send buttons, navigation controls and other interactive elements to reduce accidental clicks and protect the gameplay experience.",
        },
        {
          title: "10. Changes to this policy",
          body: "This Cookie Policy may be updated as WebGameArena adds new features, analytics, advertising or platform tools. The updated date will show when changes were last made.",
        },
        {
          title: "11. Contact",
          body: [
            "For questions about cookies or privacy on WebGameArena, contact privacy@webgamearena.com.",
            "For player support, contact support@webgamearena.com.",
          ],
        },
      ]}
    />
  );
}
