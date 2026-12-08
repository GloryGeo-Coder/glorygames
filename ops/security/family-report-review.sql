-- Owner-only triage in an already authorised private SQL session.
-- Metadata only. No message bodies, reporter identities, addresses or grants.
BEGIN READ ONLY;
SELECT id AS message_reference, "reportedAt" AS reported_at,
       ("hiddenAt" IS NOT NULL) AS hidden
FROM public."ChatMessage"
WHERE "reportedAt" IS NOT NULL
ORDER BY "reportedAt" DESC, id
LIMIT 100;
SELECT count(*) AS awaiting_editor FROM wga_board.comments WHERE NOT approved;
COMMIT;
