import Link from "next/link";
import ReportDraft from "./ReportDraft";
export const metadata = {
  title: "Report a concern | WebGameArena",
  robots: { index: false, follow: true },
};
export default function Report() {
  return (
    <article
      style={{
        maxWidth: 720,
        margin: "2rem auto",
        padding: "0 16px",
        lineHeight: 1.65,
        overflowWrap: "anywhere",
      }}
    >
      <h1>Report a concern</h1>
      <p>
        If something makes you uncomfortable, leave the game or conversation. If
        you’re under 18, ask a trusted adult to help. If someone is in immediate
        danger, contact local emergency services.
      </p>
      <h2>What happens when you report?</h2>
      <p>
        In game chat, Report hides the message on your screen and asks the site
        to hide it publicly. Check the result. If delivery fails, retry or
        contact support below. Hide chat closes the conversation on that page.
      </p>
      <p>
        For a Community post, comment, leaderboard, club or other concern, email
        support. Community comments go through editor review before publication.
        A published comment stays visible until an editor removes it.
      </p>
      <ReportDraft />
      <p>
        For a privacy or removal request, contact{" "}
        <a className="boardSafety" href="mailto:privacy@webgamearena.com">
          privacy@webgamearena.com
        </a>
        .
      </p>
      <Link className="boardSafety" href="/parents-safety">
        Parents &amp; Safety
      </Link>
      {" · "}
      <Link className="boardSafety" href="/community-guidelines">
        Community guidelines
      </Link>
    </article>
  );
}
