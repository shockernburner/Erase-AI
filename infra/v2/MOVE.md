# Moving eraseai.ai from Replit to AWS (v2)

Replit stays fully intact (app, database, secrets) for at least 30 days after
the switch. Nothing on Replit is deleted by any step here.

## How it is built (lowest idle cost)

- One Fargate task, 0.5 vCPU / 1 GB, scales to 2 on CPU. No NAT gateway: the
  task has a public IP but accepts traffic only from the load balancer.
- RDS PostgreSQL 16, db.t4g.micro, one zone, encrypted, 14-day backups,
  deletion protection. Load balancer + WAF (rate limit and AWS managed rules).
- `MODE=paused` removes the load balancer, WAF and tasks and stops the
  database (a few dollars a month while idle).

## Switches in `infra/v2/settings.env`

| Setting | Meaning |
|---|---|
| `MODE=running/paused` | AWS copy on or off. |
| `LIVE=false/true` | Where eraseai.ai points (Replit or AWS). `true` is refused unless the switch checks pass. |
| `RESTORE_DUMP=dumps/<name>.dump` | Copies that Replit dump into the AWS database once. |
| `RESTORE_FORCE=yes` | Only needed to copy over the database after `LIVE=true`. |

## Safety built into the pipeline

1. **Database copy**: snapshot first; the dump is read fully; it is loaded into
   a new database; only with zero errors is it swapped in, and the previous
   database is kept as `eraseai_before_<time>`. Row counts per table and the
   Stripe webhook address are printed in the run summary.
2. **Stripe**: before `LIVE=true` the app runs without `PUBLIC_BASE_URL`, so it
   never creates or deletes Stripe webhooks. `LIVE=true` is refused unless the
   copied database shows the webhook at `https://eraseai.ai/api/stripe/webhook`
   (then AWS reuses Replit's webhook and deletes nothing).
3. **DNS**: Route 53 holds a copy of every GoDaddy record
   (`infra/v2/dns/eraseai.ai.json`); each run compares GoDaddy and Route 53
   record by record. Nameservers move only when all read "same". The website
   record keeps pointing at Replit until `LIVE=true`; rollback is `LIVE=false`.
4. **Switch checks** (`LIVE=true`): nameservers on Route 53, certificate issued,
   `STRIPE_SECRET_KEY` present, a Replit dump copied in, webhook address right.

## Order

1. Rehearsal: owner uploads a dump, `RESTORE_DUMP=dumps/rehearsal-1.dump`,
   `MODE=running`; compare the printed row counts with Replit.
2. Owner fills `eraseai/live-settings` (Secrets Manager) with the Replit
   secrets except `DATABASE_URL` and `REPLIT_*`.
3. Owner exports the GoDaddy zone; it is compared with the records file.
4. Owner changes the nameservers at GoDaddy to the 4 Route 53 ones (the site
   still runs on Replit), at least 2 days before the switch.
5. Switch day: if the webhook check needs it, add `PUBLIC_BASE_URL=https://eraseai.ai`
   on Replit and republish; Replit is put in read-only use (no checkouts) for
   the minutes of the final copy; final dump; `RESTORE_DUMP=dumps/final.dump`
   and `LIVE=true` in one commit.
6. Rollback at any time in the first 30 days: `LIVE=false` (data written on
   AWS after the switch would need copying back; ask first).
