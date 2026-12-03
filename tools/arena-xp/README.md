# ArenaXp purchase rehearsal

This is an offline product prototype for WebGameArena. Nothing here accepts money, connects to an account, or grants items in the public games. Open preview.html locally to try the interface. Run `node --test tools/arena-xp/trial.test.mjs` with Node 24 to test the separate accounting model.

## What the player should experience

1. Guests keep free play, favourites, checkpoints and earned stamps. The store requires an eligible account. Show the account name before every purchase on a shared device.
2. The adult buyer chooses a pack with the full rand price and exact number of ArenaXp. Show the balance before and after. A cancelled or unconfirmed payment adds nothing.
3. After verified settlement the account receives ArenaXp once, with a receipt. Show pending orders separately and allow the buyer to return later.
4. Each upgrade shows its exact price, rand equivalent at the applicable rate, effect, supported game and remaining balance. The buyer explicitly confirms spending. Owned permanent items can be equipped again without another charge.
5. The same account can use its items on another device. Clearing game history or a local save must never remove a purchase. Earned achievements and competitive scores are independent of ArenaXp.

## Proposed first release

Start with one fixed-price pack and permanent visual upgrades such as an Aurora paddle in Brick Blaster and a comet trail in Word Dash. Test prices are illustrative. Consider a visible fixed exchange rate and exact top-ups so families can avoid stranded credit. Keep the free campaign intact. Gameplay-changing upgrades should have a separate unranked mode. Avoid transferable credits, cash-out, random paid rewards, recurring charges and time pressure.

Start with adult purchases only. Before any family rollout, decide how to verify buyer eligibility, handle guardian approval, impose limits, support shared devices, explain prices to children and resolve accidental purchases. Do not use the analytics checkbox as purchase consent. No purchase prompts to children. Keep receipts and account balances out of GA4, chat and public profiles.

## Production work still needed

- Confirm WebGameArena's own merchant underwriting explicitly covers closed-loop virtual game credits, including refunds and disputes. Keep the other businesses separate. Confirm pricing, tax treatment, consumer disclosures and credit terms before offering packs.
- Use authenticated server identities and fresh purchase confirmation. Keep a server-side order snapshot of pack version, amount in integer cents, currency, quantity and buyer. Never take these from the browser at settlement. Use an approved provider's hosted checkout and verify signed notifications and payment status server-side. Match merchant, environment, reference, amount and currency. A redirect cannot grant value.
- Port the model to a private transactional store with least-privilege operations, account locking, unique payment references, idempotent spending, immutable receipts, durable entitlements and a reconciliation queue. Test simultaneous spending and recovery from backups before deployment. The SQLite example is sequential and uses synthetic identities. It is not production middleware.
- Implement account inventory, equip/unequip and owned-item restoration in the games themselves. Recheck ownership on the server for any competitive effects. Never trust a guest save as payment evidence.
- Support pending, partial, disputed and out-of-order refunds with auditable adjustments. The model handles completed full refunds only. A spent refund puts the test wallet on hold for review. Never automatically charge a shortfall or erase gameplay.
- Test in provider sandbox with two separate eligible accounts, device changes, interrupted checkout, replayed notifications, refunds and support resolution. Launch behind an independent store switch. Keep signup, advertising and analytics settings separate.

Provider references: [Paystack payment verification](https://paystack.com/docs/v2/za/payments/online/verify-payments) and [refund notifications](https://paystack.com/docs/payments/refunds/). These describe integration mechanics and do not establish merchant approval.
