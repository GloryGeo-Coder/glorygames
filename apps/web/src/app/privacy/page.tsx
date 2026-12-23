// apps/web/src/app/privacy/page.tsx

import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { ANALYTICS_ENABLED, ANALYTICS_NOTICE } from "@/lib/publicAnalytics";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Privacy Policy | WebGameArena",
  description:
    "Read the WebGameArena Privacy Policy to understand what information may be collected, how it is used, how advertising cookies may work, and how player privacy is protected.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy | WebGameArena",
    description:
      "Learn how WebGameArena handles player information, gameplay data, cookies, analytics, advertising cookies and safety.",
    url: "https://webgamearena.com/privacy",
    siteName: "WebGameArena",
    type: "website",
    locale: "en_ZA",
  },
};

export default function PrivacyPage() {
  return (
    <>
    <InfoPage
      eyebrow="Privacy Policy"
      title="Your privacy matters when you play."
      description="This Privacy Policy explains how WebGameArena may collect, use and protect information when players visit the website, create an account, play games, use chat features, interact with leaderboards, or view advertising."
      updated="4 December 2026"
      sections={[
 {title:"My Statistics",body:["My Arcade counts games and Passport missions from progress in this browser. It can also remember a standalone game's highest reported points and the date its first extra score was recorded (wga.my-arcade.best.v1 keys). These extra records stay on this device until cleared. Under My Statistics you can pause recording or clear the extra records independently of recent launches. Games can still keep their own saves and scores. Public score submissions are separate."]},
 {title:"Arcade Clubs",body:["Joining or creating a private club sends a random browser key to our multiplayer service. We use a derived identifier to remember your membership. Club members see generated aliases, roles, posted scores, titles and shared achievements. Anyone with a current membership code can join while space remains. Captains can manage membership and share separate championship codes. A rival can preview the club name and emblem. Paired clubs also see team totals and results. We do not publish the member list on the public leaderboard.",
 "Membership and club history persist across weeks. Leaving or removal deletes your membership, current contribution, titles and alias from internal results. Shared awards and completed totals remain. The last departure removes the club and its cabinet. Opponents can retain past team results. Leave before clearing browser data. Contact us about lost access or removal without sending membership keys. Ask a grown-up before joining or creating a club if you are under 18."]},
 {title:"Seasonal World Championships",body:["Practice stays in this browser. A matching run can improve your local weekly best. Entering creates a season entry using the same random Hall key as Knockout trophies. Posting a score reveals your linked Hall alias, scores, positions and earned awards to everyone. These are friendly, browser-reported results. Enter and publish only with a grown-up’s help if you are under 18.",
 "Cloudflare holds a hashed cabinet reference, alias, scores, update times, qualification and award records until removed. Choosing a league also stores a hashed league reference and team position. People with the active league code can see top contributors. League names and codes are omitted from global results. Closing a league stops access to its team view. The championship entry remains separate.",
 "Open any month of the season on the original browser and choose Remove my season entry to delete that season’s scores, team association and trophies. Clearing site data loses control of your entry. Contact privacy@webgamearena.com with your alias and season for help. Do not send your browser key. Copies, logs and backups may persist."]},
        { title: "Tournament Hall of Fame", body: [
          "A Knockout Cup winner can choose to keep a championship after the private bracket closes. Cloudflare stores a separate result reference, a hashed cabinet reference, an assigned Hall alias, game, date, number of players and winning score or outcome until the winner deletes the record or we remove it. We use those records to show trophies, titles and rankings. The temporary bracket remembers which cabinet claimed the result. The Hall does not keep the invite, bracket or opponent names.",
          "Collected wins start private. Publishing lists the alias, result details and record label publicly. The same alias connects wins across cups. Make a win private or delete it from My trophies. Your browser holds the random cabinet key. Anyone using that browser can manage its wins. Clearing site data loses access and leaves stored records in place. Contact privacy@webgamearena.com with the record label if you need removal. Never send your key. Provider logs and backups may last longer.",
          "Certificates are made on your device. Sharing sends the details shown on the image to your chosen destination, even for private wins. Others can keep copies. Ask a grown-up before publishing or sharing if you are under 18."
        ]},
        { title: "My Arcade on this device", body: [
          "This browser remembers your favourites and the last eight games you launch from the site. My Arcade uses these lists and supported game saves and achievements to suggest other games locally. Anyone sharing this browser profile can see them, even after sign-out.",
          "Remove a favourite with its heart. In My Arcade you can clear recent games or switch history off. These controls leave game saves and passport stamps intact. Clearing all site data can erase everything. We do not send these lists, saves or stamps to Google Analytics.",
          "Private knockout tournaments use Cloudflare for temporary player references, assigned nicknames, pairings, readiness, scores, results and recent emoji reactions. Anyone with a player invite can enter before the draw if there is space. Spectator links let people see the bracket and cheer. The host can close the tournament early. Otherwise active storage expires after 24 hours. This browser keeps return codes and random player references for up to 12 tournaments and removes expired entries when you return. Clearing site data loses your place and any host controls. Private leagues use Cloudflare to retain a host reference, team names, crests and banner designs, up to five host announcements, season records, game lineups, dates and team results. Standings and trophies follow from those results. Anyone with a league or match invite can see league records and join open matches. The host can delete the league. League storage expires 90 days after creation or the latest host update or completed match. Provider logs and backups may persist longer. This browser remembers league codes, titles, host status and a random return reference until site data is cleared, a guest forgets a league or a removed league is revisited. Clearing browser data loses host controls. League history survives individual room closure. Keep personal details out of announcements. Championship certificates are created on your device. Sharing sends the league title, team design, season and result to your chosen destination. Certificates omit invite codes and announcements. Multiplayer rooms use Cloudflare to hold room codes, temporary player references, assigned nicknames, team choices and names, ready status, games, round times, scores and championship points. Anyone with a player code can join an open lobby or watch. A spectator link lets people view the room standings, team names, round updates and podium and send preset emoji reactions. It gives no player place or league management access. Share links privately. Spectators use a temporary random browser reference. We keep up to 32 recent reactions with a hashed reference for rate limiting in the room until replaced, cleared for the next round or removed with the room. Reactions appear anonymously for 12 seconds. No game screen, camera or microphone feed is shared. Scores update automatically during play, outside public rankings. Optional victory cards are made on your device. Sharing sends the displayed winners and result to the destination you choose, without your room code. Cloudflare limits repeated room requests by network address. Rooms close after one hour or when the host closes them. Room data is then scheduled for removal from active storage. Provider backups and operational logs may last longer. This browser keeps up to 12 return places and clears expired ones when you revisit Rooms. Shared links cannot be recalled. Weekly tournaments keep your best runs, random weekly entry codes and trophies in this browser. Playing a tournament alone does not publish a tournament score. If you choose to publish, the site uses the code to generate a weekly nickname and stores your score with public scores. Your nickname, game, date, score and rank may appear on tournament, daily and global boards. The site checks published standings to award trophies here. Clearing browser data removes local trophies and entry codes but does not remove public scores. Contact us for removal. Challenge Arena keeps up to 12 playable attempts, 100 match results and 100 shared score references in this browser. These include games, arcade nicknames, times, targets, scores and random match references. Local records group rivals by nickname. New links include random references so this browser can recognise returned results. Anyone receiving a link or a card can see and forward the game, nicknames and scores. Clearing site data removes local records but cannot recall shared copies. Each game records the day you last met its passport goal in this browser. This lets the site check daily missions and weekly goals. For streaks, this browser remembers which weeks you completed a goal. For the Arcade Championship it keeps qualifying game completion dates by season, so past results and exclusive profile rewards remain available here. My Arcade uses these weeks, your stamps and your cups to unlock milestones and avatars. Your arcade nickname, avatar, frame, title and pinned achievements stay in this browser and are visible to anyone using the same browser profile. These rewards do not appear on the public leaderboard. This browser also keeps the weeks you won an Arcade Cup so you can revisit and share trophies. Clearing site data removes them. You can share individual badges and trophies or make a player card in your browser. The player card shows your arcade nickname, character, frame, title and chosen highlights. Preview it before sharing. Its link opens the recipient’s own My Arcade. The app or website you choose handles what you send under its own privacy settings. Check who can see your post."
        ] },
        ...(ANALYTICS_ENABLED ? [{ title: "Optional adult analytics", body: [
          "With adult opt-in, the site counts visits, game launches, first control input and focused seconds with recent activity. Google receives game titles and activity events. A temporary random code links the latest game to the open site tab locally. It is never sent to the server. Withdrawing or closing the original tab stops reporting. Our Cloudflare counter stores only daily totals by game for 30 UTC days. Network addresses are processed for rate limiting. No scores, individual keys pressed, account details or chat are included.",
          "Google Analytics 4 is provided by Google under its standard service and data-processing terms. When you explicitly allow it, requests disclose your IP address and browser/device information to Google, and first-party cookies identify the browsing session. We send page views using approved public-page titles and catalogue paths. Query strings, fragments, referring URLs, account routes, chat text, scores, emails, account identifiers and form entries are excluded from our analytics events. This does not make analytics anonymous.",
          "Google may process information outside South Africa, including in the United States and other countries where Google and its subprocessors operate. Google signals, advertising personalization, enhanced measurement and Google Ads links are disabled for this setup. No optional analytics is required for play or sign-in.",
          "The Analytics account permits Google support staff to access Analytics data for troubleshooting, contributions to aggregated industry insights, and business recommendations using the Google Analytics administrative account information. The broader Google products & services sharing option is off. These account choices do not enable advertisements or Google signals.",
          "The choice is for adults using the browser themselves; it is a self-declaration, not identity or age verification and not parental permission to track a child. If you are under 18, unsure, or sharing with a child, continue without analytics. Before handing the browser to someone else, withdraw in Analytics settings. A reload or new document requires another opt-in; consent is not taken from your account.",
          "User/event retention is set to two months without resetting on new activity. This setting does not delete standard aggregated reports. Analytics settings lets you withdraw; withdrawal stops further collection, clears this property's browser cookies and reloads the page to remove the loaded tag. It does not recall data already received by Google. Contact privacy@webgamearena.com for privacy requests; do not send passwords or unnecessary child information."
        ] }] : []),

{"title": "Current guest-play launch", "body": ["Families, including under-18s, can browse and play available games without creating an account. Parents and guardians should help children choose suitable games and take regular breaks.", "Public chat, score submissions, daily challenges and historical leaderboards are available. Existing account sign-in remains available. New registration and reviews remain paused.", ANALYTICS_NOTICE]},
{"title": "Current service providers and local saves", "body": ["Cloudflare hosts and protects the website and receives technical request information such as IP addresses and browser/request details. Neon provides the database for existing account and historical platform records.", "Game progress and settings may be stored locally in your browser. These local saves are not an account backup and may be lost if browser data is cleared. Supported games can submit scores: global scores require an existing signed-in account; daily challenges also accept a guest nickname. Public leaderboard entries can include older stored scores.", "Messages sent to support@, privacy@, games@ or ads@webgamearena.com pass through Cloudflare Email Routing to the operatorâ€™s monitored Gmail inbox. Do not send passwords, identity documents, payment details or unnecessary information about children.", "Some games offer educational source links. Following a link opens a separate website whose privacy practices apply. Those links are different from advertising or analytics integrations."]},
        { title: "Community information and abuse prevention", body: [
          "Community posts are published by the team. Signed-in players can add or remove a like and submit a comment for review. The database links likes and comments to an account. Visitors see like totals and approved comment text. The public discussion omits player account names and email addresses. Use the support contact to report a published comment.",
          "Chat nicknames, messages and timestamps are visible to players on that game page. The chat view shows recent messages; this does not automatically delete older stored messages. Reports hide a message from public chat and retain the message reference, reporting time and reporting account identifier where signed in.",
          "Scores store the game, score, mode or challenge, nickname, time and account reference where signed in. Nicknames, games and scores appear publicly, including historical entries; account emails and password hashes are excluded from public responses. Scores are reported by games and are not independently certified or a basis for prizes.",
          "To limit spam and repeated submissions, the server keeps keyed identifiers derived from an account or network address, counts and expiry times. These are pseudonymous information. Expired counters are removed during later community requests, so they may remain longer during inactivity or in recovery backups. This does not enable advertising or optional analytics.",
          "Chat has message-length, content and rate checks, and a Report control. Automated checks cannot identify all unsafe content. Avoid personal details, use Report for inappropriate messages and contact support@webgamearena.com for safety concerns or privacy@webgamearena.com for privacy requests."
        ] },
        {
          title: "1. Information we may collect",
          body: [
            "Account information such as display name, email address and login details if players create an account.",
            "Gameplay information such as scores, leaderboard entries, game progress, daily challenge activity and selected game categories.",
            "Technical information such as browser type, device type, pages visited, approximate usage time, referring pages and basic performance information.",
            "Chat or community content if a player uses game chat or other interactive features.",
            "Cookies or similar technologies used for login sessions, preferences, analytics, advertising, security and site improvement.",
          ],
        },
        {
          title: "2. How we use information",
          body: [
            "To operate the website and make games playable in the browser.",
            "To create and manage accounts where account features are available.",
            "To save scores, display leaderboards and support daily challenges.",
            "To improve game performance, fix errors and understand which games players enjoy.",
            "To keep accounts secure and prevent misuse, spam, harmful behaviour or abuse of chat and leaderboard features.",
            "To measure site performance and understand how visitors discover and use WebGameArena.",
            "To support advertising, sponsorships or analytics if these services are enabled on the website.",
          ],
        },
        {
          title: "3. Leaderboards and public activity",
          body: "If you submit a score, your display name or player name may appear on public leaderboards. Players should avoid using sensitive personal information as a display name.",
        },
        {
          title: "4. Chat and community features",
          body: "Game chat and community features may display messages to other players. Players should not share private information in chat, including addresses, phone numbers, passwords, personal contact details or sensitive information. Messages may be hidden, reported or moderated if they break the Community Guidelines.",
        },
        {
          title: "5. Cookies and analytics",
          body: "WebGameArena may use cookies or similar technologies to keep players logged in, remember preferences, measure site usage, support security and improve the player experience. More details are available in the Cookie Policy.",
        },
        {
          title: "6. Google advertising cookies",
          body: [
            "Third-party vendors, including Google, may use cookies to serve ads based on a user's prior visits to WebGameArena.com or other websites.",
            "Google's use of advertising cookies enables Google and its partners to serve ads to users based on visits to WebGameArena.com and/or other sites on the Internet.",
            "Users may opt out of personalized advertising by visiting Google Ads Settings.",
            "Users may also be able to opt out of some third-party vendors' use of cookies for personalized advertising by visiting industry opt-out pages such as aboutads.info, where available.",
          ],
        },
        {
          title: "7. Third-party advertising and services",
          body: [
            "If WebGameArena displays advertising, advertising partners may use cookies, web beacons or similar technologies to deliver, measure and improve ads.",
            "Third-party vendors and ad networks may serve ads on WebGameArena and may use their own cookies or similar technologies according to their own privacy policies.",
            "WebGameArena aims to keep advertising clearly separated from gameplay, navigation buttons, chat controls and other interactive areas to reduce accidental clicks.",
          ],
        },
        {
          title: "8. Children and younger players",
          body: "WebGameArena is designed to be player-friendly and broadly accessible. Younger players should use the platform with guidance from a parent or guardian, when choosing games and learning safe online habits. Chat and leaderboard names and content are visible to other visitors. Parents and guardians should guide younger players, choose non-identifying nicknames and help them report inappropriate content. New registration remains paused.",
        },
        {
          title: "9. Data protection and security",
          body: "Reasonable steps are taken to protect player information, including limiting access, using secure authentication practices and improving platform security over time. No online service can guarantee complete security.",
        },
        {
          title: "10. Player choices",
          body: [
            "Players may choose not to create an account and still browse available games where supported.",
            "Players can avoid using chat if they do not want to share messages publicly.",
            "Players can manage cookies through their browser settings. Blocking some cookies may affect login, leaderboard or preference features.",
            "Players can opt out of personalized advertising through Google Ads Settings where Google advertising is used.",
            "Players can request help with account or privacy questions by contacting privacy@webgamearena.com.",
          ],
        },
        {
          title: "11. Data retention",
          body: "WebGameArena may retain account, score, leaderboard, chat moderation and technical information for as long as needed to operate the platform, resolve issues, protect users, prevent abuse and comply with applicable requirements.",
        },
        {
          title: "12. Changes to this policy",
          body: "This Privacy Policy may be updated as WebGameArena adds new features, games, accounts, analytics, advertising or community tools. The updated date will show when changes were last made.",
        },
        {
          title: "13. Contact",
          body: [
            "For privacy questions, contact privacy@webgamearena.com.",
            "For player support, contact support@webgamearena.com.",
            "For game issues or submissions, contact games@webgamearena.com.",
          ],
        },
      ]}
    />
    {ANALYTICS_ENABLED ? <p className="container"><a href="https://policies.google.com/technologies/partner-sites" rel="noreferrer">How Google uses information from sites or apps that use its services</a> Â· <a href="https://policies.google.com/privacy" rel="noreferrer">Google Privacy Policy</a></p> : null}
    </>
  );
}
