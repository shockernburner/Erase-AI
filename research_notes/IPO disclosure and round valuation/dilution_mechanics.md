# Ownership and valuation across venture rounds (pre-seed to pre-IPO): dilution mechanics

Researched 2026-11-28. Jurisdiction: most data and model documents are US (Carta, Cooley, YC, NVCA). Singapore points are marked **[SG]**.
Verification tags: **[fetched]** = read on the fetched page; **[snippet]** = seen only in a search-result summary because the page returned HTTP 403 to the fetch tool (all carta.com pages did) and **not verified on a fetched page**; **[computed]** = my own arithmetic (scripts in the session scratchpad), not from a source.

All worked numbers are illustrative (USD; the same mechanics apply in SGD). They are not EraseAI's actual terms or valuations.

---

## 1. Pre-money vs post-money, price per share, and why % falls while value can rise

### Takeaway
Post-money = pre-money + new cash. Price per share = pre-money / fully diluted shares before the new money (including any pool the investor requires to be created in the pre-money). New shares are issued at that price, so every existing holder's share count is unchanged but their % falls; if the price per share is higher than the last round, the value of their stake still rises.

### Cited Findings
- Venture Hacks example: $8M pre-money, $2M cash, $10M post-money, 6M existing shares. The investor's $2M buys 20% of post. [fetched] — [Venture Hacks, "The Option Pool Shuffle"](https://venturehacks.com/option-pool-shuffle)
- The price per share in that example is $8M ÷ (6M existing + 2M new options) = $1.00, not the $1.33 ($8M ÷ 6M) the founders expected, because the pool is counted in the pre-money share base. [fetched] — [Venture Hacks](https://venturehacks.com/option-pool-shuffle)
- Carta: median dilution in Series A rounds was 17.9% in Q1 2025 (down from 20.9% a year earlier); median dilution across seed to Series C fell from about 18% to 16% over 2025. [snippet] — [Carta, State of Private Markets Q1 2025](https://carta.com/data/state-of-private-markets-q1-2025/); [Carta, 2025 in review](https://carta.com/sg/en/data/state-of-private-markets-q4-2025-full-report/)
- Carta: median priced seed round sells 19.5% (5,118 primary priced seed rounds; undated post); fewer than 10% of seed rounds sell 30% or more. [snippet] — [Carta, "How Much Equity Founders Sell in Each Venture Round"](https://carta.com/data/linkedin-dilution-by-venture-round-medians/); [Carta, "Less Than 10 Percent of Seed Rounds Sell 30 Percent or More"](https://carta.com/data/linkedin-seed-dilution-30-percent-under-10/)
- Carta: Series A 17.5% and Series B 15.8% median dilution in Q2 2025; year-end 2025 review says Series B median dilution fell from about 15% to 12.9%. [snippet; the two Series B figures come from different windows] — [Carta, 2025 in review](https://carta.com/data/state-of-private-markets-q4-2025-full-report/)

### Inferences
- Formulas (standard; consistent with the Venture Hacks example):
  - Post-money = Pre-money + New investment.
  - New investor % = New investment ÷ Post-money.
  - Price per share (PPS) = Pre-money ÷ Pre-money fully diluted shares (existing shares + options + converting SAFEs/notes + any new pool placed in the pre-money).
  - New shares issued = New investment ÷ PPS.
  - Each existing holder's new % = their (unchanged) shares ÷ new total shares. With no pool change this is old % × (1 − new investor %); a pool top-up in the pre-money lowers it further.
  - Value of a stake = shares × new PPS, so it rises whenever the new PPS is above the price at the last round, even though the % fell.
- "Valuation" is a price on the latest share sold (typically preferred stock with rights), times all fully diluted shares. It is not a price at which common shares (founder/employee) could be sold. [computed/inference]

### Gaps
- No primary Carta page could be fetched (403); every Carta number above should be re-checked on carta.com before it is quoted.

---

## 2. The option-pool shuffle

### Takeaway
Investors usually require the new or topped-up option pool to be counted in the pre-money. That makes existing holders (founders, earlier investors, SAFE holders) bear all of the pool dilution, lowers the effective pre-money and the price per share, and leaves the new investor's % untouched.

### Cited Findings
- Venture Hacks: an $8M pre-money that includes a pool equal to 20% of post is an **effective valuation of $6M** ($6M existing + $2M new options + $2M cash = $10M post; existing holders get 60%). [fetched] — [Venture Hacks](https://venturehacks.com/option-pool-shuffle)
- Shrinking the pool to 10% raises the effective valuation to $7M and the price to $1.17 ($7M ÷ 6M), a 17% increase, at the same headline $8M pre-money. [fetched] — [Venture Hacks](https://venturehacks.com/option-pool-shuffle)
- Negotiation advice: size the pool to a hiring plan covering 12 to 18 months or the next financing; raise the hiring plan before discussing valuation; roughly 10% post-money if a CEO is in place, about 15% if a CEO hire is needed soon. [fetched] — [Venture Hacks](https://venturehacks.com/option-pool-shuffle)
- LTSE shows the same $8M to $6M effect and suggests negotiating a higher pre-money if the investor will not reduce the pool. [snippet] — [LTSE, "Funding your startup: the impact of the option pool shuffle"](https://ltse.com/insights/funding-your-startup-the-impact-of-the-option-pool-shuffle)
- AngelList: the option pool "is most likely going to come out of the pre-money valuation." [snippet] — [AngelList, Employee option pool](https://angellist.com/learn/employee-option-pool)
- YC post-money SAFE: the cap is "post" existing options and pool, but **not** "the new or increased option pool adopted as part of the equity financing" — i.e. a pool shuffled into the priced round's pre-money dilutes the SAFE holder too. [fetched] — [Y Combinator, SAFE documents](https://www.ycombinator.com/documents)

### Inferences
- Effective pre-money = headline pre-money − (value of new/added pool at the round price). In the worked example below: seed $12M headline → $10.5M effective; Series A $30M headline → $28M effective. [computed]
- Founders should treat "pre-money X with a Y% post-money pool" as a single price, and compare offers on effective pre-money or on price per share. [inference]

### Gaps
- No 2024-2026 dataset on typical pool size required at each stage was found on a fetched page (Carta has a pool-size report; not retrieved).

---

## 3. SAFEs and convertible notes; Singapore equivalents

### Takeaway
A post-money SAFE fixes the SAFE holder's % at conversion (investment ÷ post-money cap) relative to everything except the priced round's new money and new pool; so additional SAFEs dilute the **founders**, not earlier SAFE holders, and the SAFE holder is diluted only by the priced round. Discounts give a lower price than the round price; the investor gets the better of cap or discount. In Singapore, the VIMA model documents include a convertible note and a "CARE" (Convertible Agreement Regarding Equity); US-style SAFEs are also used, and a Singapore convertible note is a debenture under the Companies Act.

### Cited Findings
- YC post-money SAFE: "ownership sold equals the investment amount divided by the valuation cap" (example: $500k on a $6.7M post-money cap ≈ 7.5%). [fetched] — [Y Combinator, SAFE documents](https://www.ycombinator.com/documents)
- Cap = "The highest valuation at which a SAFE converts into shares." Discounts are commonly 10–20%. MFN SAFE "has no valuation cap or discount" and takes the best terms of later SAFEs. [fetched] — [YC](https://www.ycombinator.com/documents)
- Pro rata rights are not in the post-money SAFE; they sit in an optional standard side letter. [fetched] — [YC](https://www.ycombinator.com/documents)
- "The conversion of a SAFE in an equity financing is automatic"; SAFEs convert into preferred stock; YC "standardized on the post-money SAFE in 2018." The post-money cap is "post" all money raised on SAFEs, but not post the equity financing money. [fetched] — [YC](https://www.ycombinator.com/documents)
- [SG] VIMA (Venture Capital Investment Model Agreements) are model documents from the Singapore Academy of Law (SAL) and SVCA. VIMA 2.0 (article dated 3 Oct 2022) added a Convertible Note, Founders' Agreement, IP assignment, ESOP schedule and primer, model constitution and ESG letters, and revised the Term Sheet, Shareholders' Agreement and Subscription Agreement. [fetched] — [Allen & Gledhill, "SAL and SVCA launch expanded and updated VIMA"](https://www.allenandgledhill.com/vn/publication/articles/22467/sal-and-svca-launexpanded-and-updated-venture-capital-investment-model-agreements)
- [SG] The VIMA pre-Series A set includes CARE, under which an investor invests cash in exchange for shares or cash on triggering events; an optional maturity feature lets the holder, after a set date, require conversion at a set valuation (the "Maturity Cap"); the discount is entered as a percentage paid (5% discount entered as 95%). [snippet; SAL page returned 403] — [SAL, Why CARE](https://sal.org.sg/Resources-Tools/VIMA-Premium-Access/Why-CARE); [SVCA model legal documents](https://svca.org.sg/model-legal-documents)
- [SG] SGInnovate is listed among VIMA working-group members/contributors; no source found describing a separate "SGInnovate VIMA" instrument. [snippet] — [Singapore Law Watch, VIMA 2.0 working group](https://singaporelawwatch.sg/About-Singapore-Law/VIMA-20/members-of-the-working-group-and-contributors-1)
- [SG] A convertible note is treated as a debenture under s.4(1) Companies Act 1967; a SAFE carries no interest and no maturity, largely sits outside the debt provisions, but is still a security under the Securities and Futures Act; s.161 shareholder authority is needed before directors issue shares on conversion. [snippet; secondary/promotional source, not a law firm] — [Raffles Corporate Services, Convertible Notes and SAFEs in Singapore (2026)](https://rafflescorporateservices.com/?p=5719)
- Cooley GO: bridge financing in difficult times is often via convertible notes that convert at a discount in the next round. [fetched] — [Cooley GO, Down round financings](https://www.cooleygo.com/down-round-financings/)

### Inferences
- Who bears SAFE dilution: under a **post-money** SAFE, each new SAFE dilutes founders (and pool) only, until the priced round, where SAFE holders are diluted along with founders by the new money and the shuffled pool. Under the older **pre-money** SAFE, SAFE holders diluted each other and the final % was unknown until conversion. [inference from YC page]
- Conversion price under a post-money SAFE ≈ cap ÷ company capitalization immediately before the priced round (excluding the new pool and new money); with a discount, price = min(cap price, round price × (1 − discount)). [computed, standard formula; check the SAFE text]
- Stacking many SAFEs at different caps is the main source of founder surprise at seed: total SAFE % = Σ(investment ÷ cap), all borne by founders before the seed money. [inference]

### Gaps
- Could not fetch the SAL/SVCA CARE text or any Rajah & Tann / Drew & Napier / WongPartnership explainer; Singapore legal points above are from secondary sources and should be checked with Singapore counsel.
- No data found on how common SAFEs vs CARE vs convertible notes are in Singapore pre-seed rounds in 2024-2026.

---

## 4. Pro-rata rights, liquidation preferences, anti-dilution, down rounds and pay-to-play

### Takeaway
These terms decide who gets paid and how much, independent of headline %. Market terms are investor-light today: 1x non-participating preference in about 98%/95-96% of US deals, broad-based weighted-average anti-dilution far more common than full ratchet, pay-to-play in roughly 6-10% of deals in 2025. Preferences matter most in exits at or below the last post-money; anti-dilution matters in down rounds, and it moves dilution from the protected preferred onto common (founders, employees).

### Cited Findings
- Cooley Q2 2025: 98% of deals had a 1x liquidation preference; 95% had non-participating preferred. [snippet] — [Cooley, Q2 2025 Venture Financing Report](https://www.cooley.com/news/insight/2025/2025-08-12-q2-2025-venture-financing-report)
- Cooley Q4 2025: up rounds 79.7%, flat 7.4%, down 12.8% (Q3: 77.3% / 3.3% / 19.3%); 1x liquidation preference 98%; non-participating 96%; pay-to-play 6.3% (Q3 9.9%); recapitalisation 0.9%; redemption 1.8%; accruing dividends 3.6%; median Series C pre-money $367M (Q3 $175M); Series D+ $800M (Q3 $1.3B). [fetched] — [Cooley, Q4 2025 Venture Financing Report](https://www.cooley.com/news/insight/2026/2026-02-09-q4-2025-venture-financing-report)
- Cooley pay-to-play earlier in 2025: 8.8% (Q1 report) or 9.2% (Q2 report's figure for Q1); 10.1% in Q2 2025. Cooley's own figures for the same quarter differ between reports. [snippet] — [Cooley Q1 2025](https://www.cooley.com/news/insight/2025/2025-05-09-q1-2025-venture-financing-report); [Cooley Q2 2025](https://www.cooley.com/news/insight/2025/2025-08-12-q2-2025-venture-financing-report)
- Pro rata: "The right, not the obligation" to invest in a future priced round to keep an ownership percentage. [fetched] — [YC](https://www.ycombinator.com/documents)
- Full ratchet (Cooley GO): preferred becomes convertible into common equal to amount invested ÷ new price; 1,000 shares bought at $10 with a down round at $5 → converts into 2,000 common. [fetched] — [Cooley GO, Down round financings](https://www.cooleygo.com/down-round-financings/)
- Broad-based weighted average (Cooley GO): CP2 = CP1 × (A + B) ÷ (A + C); A = shares outstanding before the issue (including options, warrants, convertibles), B = shares the new money would buy at CP1, C = shares actually issued. The adjustment is "much smaller" and "far more common" than full ratchet, and depends on both the size and price of the down round. [fetched] — [Cooley GO](https://www.cooleygo.com/down-round-financings/)
- The adjustment changes the conversion ratio, not the liquidation preference amount; common (often management) absorbs the dilution; founders often negotiate waivers; investors in down rounds may seek >1x preferences, accruing dividends, participation or warrants, which "could result in the holders of common stock being worse off." [fetched] — [Cooley GO](https://www.cooleygo.com/down-round-financings/)
- Narrow-based variants (excluding options etc. from A) give a bigger adjustment than broad-based. [snippet] — [Orrick glossary](https://www.orrick.com/tech-studio/resources/glossary/Broad-Based-Weighted-Average-Anti-Dilution-Protection); [Cooley GO glossary](https://www.cooleygo.com/glossary/broad-based-weighted-average-anti-dilution-protection/)

### Inferences
- **1x non-participating**: at exit each preferred class takes the greater of (its money back) or (its as-converted share). Below the "conversion point" the class takes its preference first, so common gets less than its headline %. **Participating** preferred takes its money back **and** its % of the remainder (double dip). See worked waterfall in section 6. [computed]
- **Pay-to-play**: existing investors who do not buy their pro-rata in a (usually down) round lose rights, typically by forced conversion of their preferred to common. Mechanics were not covered on a fetched page; this is the standard description. [inference; not verified on a fetched page]
- Headline % can stay identical across two cap tables while payouts differ by millions, depending on preference stack, seniority (pari passu vs stacked), participation and caps. [computed, section 6]

### Gaps
- No fetched 2024-2026 statistic on broad-based weighted average vs full ratchet prevalence (Cooley quarterly reports fetched did not list it); senior vs pari passu prevalence not retrieved.
- Singapore-specific deal-term statistics (e.g. how often VIMA-style deals use participating preferred) not found.

---

## 5. Typical founder ownership by stage, and valuation step-ups

### Takeaway
Carta data (US-heavy): founding team median about 56% after seed, about 36% after Series A, about 23% after Series B, about 16% after Series C. At IPO, small studies of tech IPOs put founders around 9-15% median (team), 12-22% average. Median pre-money in 2025: seed about $16M, Series A about $48-49M, i.e. roughly a 3x step-up, with about 20 months between seed and A.

### Cited Findings
- Carta 2025 Founder Ownership Report (rounds 2020-2024): median founding team owns 56.2% after priced seed, 36.1% after Series A, 23% after Series B. [snippet] — [Carta, Founder Ownership Report 2025](https://carta.com/data/founder-ownership-full-report/)
- Carta July 2025 post (3,500+ US startups): seed 55.1%, Series A 36.6%; founders + option pool add up to a median of about 50% after Series A. [snippet] — [Carta](https://carta.com/data/linkedin-founders-rarely-majority-after-series-a/)
- Carta 2026 Founder Ownership Report (rounds 2021-2025): Series A median 37.5% in digital industries, 30.5% in physical industries; Series B 27.3% for AI founding teams vs 21.8% non-AI; Series C (rounds 2023-2025) 16.1% founders vs 16.8% employee pool. [snippet] — [Carta, 2026 Founder Ownership Report](https://carta.com/data/founder-ownership-2026-full-report/); [Carta SG edition](https://carta.com/sg/en/data/founder-ownership-2026-full-report/)
- Carta March 2026 post: median founding team retains 35.6% after Series A; only about 1 in 5 founding teams own 50% after Series A. [snippet] — [Carta](https://carta.com/data/linkedin-founding-team-ownership-after-series-a/); [Carta](https://carta.com/data/linkedin-founders-rarely-majority-after-series-a/)
- Skipping a round (e.g. seed straight to Series B) leaves founders with more ownership. [snippet] — [Carta, Founder Ownership Report 2025](https://carta.com/data/founder-ownership-full-report/)
- Founder ownership at IPO (no authoritative large study found): Crunchbase list of 104 tech companies, median 15%, average 21%; Founder Collective via Priceonomics, 71 tech IPOs, median 15% (across ~2 founders); Halletecco from S-1s, median 9.2%, average 12.4%; Fred Wilson on a 79-company set, average founder 17%, VC 56%; SaaStr on 34 SaaS IPOs, founding team average 22% (cited by Carta). [snippet; small, non-comparable samples] — [Crunchbase](https://about.crunchbase.com/blog/founder-equity); [Priceonomics](https://priceonomics.com/?p=102); [Halletecco](https://halletecco.substack.com/p/how-much-equity-do-founders-own-at); [AVC](https://avc.com/?p=15644); [Carta](https://carta.com/data/linkedin-saas-founders-ipo-ownership-breakdown/); see also [Fenwick, "What founders actually own at IPO"](https://whatstrending.fenwick.com/post/what-founders-actually-own-at-ipo-and-why-it-matters-now-more-than-ever) (not fetched)
- Carta median pre-money: seed about $16M in Q1 2025 (+18% YoY) and Q3 2025 (record, +14% YoY); Series A $48M (Q1 2025), $47.9M (Q2), $49.3M (Q3, record). Median time seed to Series A 616 days in Q2 2025. [snippet] — [Carta Q1 2025](https://carta.com/data/state-of-private-markets-q1-2025/); [Carta Q3 2025](https://carta.com/sg/en/data/state-of-private-markets-q3-2025-full-report/); [Carta, Series A fundraising Q2 2025](https://carta.com/sg/en/data/series-a-fundraising-q2-2025/)
- Cooley Q4 2025 median pre-money: Series C $367M, Series D+ $800M. [fetched] — [Cooley Q4 2025](https://www.cooley.com/news/insight/2026/2026-02-09-q4-2025-venture-financing-report)

### Inferences
- Seed → Series A step-up ≈ 3x on median pre-money ($48M ÷ $16M), computed from separate cohorts; Carta does not publish this ratio. [computed]
- A founder who raises pre-seed SAFE + seed + A + B with ~15-20% dilution each plus pool top-ups lands near 30-35% after B in the worked example below, above the Carta median of ~23%, because the example uses modest dilution and only one SAFE; real paths with bridges, extra SAFEs or bigger pools look closer to the medians. [computed]
- These are US medians; Singapore rounds are typically smaller and valuations lower, so the same cash buys more %. [inference; no SG dataset found]

### Gaps
- No Singapore or Southeast Asia founder-ownership-by-stage dataset found.
- No fetched Series B to C step-up medians for 2025-2026 (only Cooley's C and D+ pre-money).

---

## 6. Worked multi-round cap table (pre-seed SAFE → seed → Series A → Series B)

### Takeaway
In a plausible path the founders go 100% → 63% → 44% → 34% while their paper value goes from nothing priced → $9.45M → $17.6M → $42.6M. Each round, new shares are issued at a higher price; the pool shuffle and the SAFE conversion are borne by existing holders. All numbers are **[computed]** illustrations using the formulas sourced in sections 1-3.

### Cited Findings
- Formulas and conventions used: post-money SAFE % = investment ÷ post-money cap and excludes the new pool and new money of the priced round ([YC](https://www.ycombinator.com/documents)); pool placed in the pre-money ([Venture Hacks](https://venturehacks.com/option-pool-shuffle)); broad-based weighted average CP2 = CP1 × (A + B) ÷ (A + C) and full ratchet ([Cooley GO](https://www.cooleygo.com/down-round-financings/)). Seed 20%, A 25%, B 20% dilution chosen near Carta's 2025 medians (seed 19.5%, A 17.5-17.9%, B 12.9-15.8%) ([Carta](https://carta.com/data/linkedin-dilution-by-venture-round-medians/), [snippet]).

### Inferences (worked example, all [computed])

**Step 0. Incorporation.** Founders 10,000,000 common shares = 100%. No pool.

**Step 1. Pre-seed: post-money SAFE, $500k at a $5M post-money cap.** Promised 10% (500k ÷ 5M) of capitalisation before the priced round. Nothing is issued yet; the SAFE converts at seed.
- SAFE conversion shares = 10M × 10/90 = 1,111,111. SAFE price = $5M ÷ 11,111,111 = **$0.45/share**.
- A 20% discount would give $0.945 × 0.8 = $0.756, worse for the investor than the cap price, so the cap applies.

**Step 2. Seed: $3M at $12M pre-money ($15M post), pool = 10% of post created in the pre-money.**
- Founders + SAFE = 11,111,111 shares must equal 70% of post (100% − 20% seed − 10% pool) → total 15,873,016 shares.
- **Price $0.945/share** (= $15M ÷ 15,873,016). Effective pre-money = $12M − $1.5M pool = **$10.5M**.

| Holder | Shares | % | Value at $0.945 |
|---|---|---|---|
| Founders | 10,000,000 | 63.0% | $9.45M |
| Pre-seed SAFE (converted) | 1,111,111 | 7.0% | $1.05M |
| Seed investor | 3,174,603 | 20.0% | $3.00M |
| Option pool | 1,587,302 | 10.0% | $1.50M |
| **Total** | **15,873,016** | 100% | $15.0M |

The SAFE holder was promised 10% but ends at 7%: it is diluted by the seed money and the shuffled pool (by design of the post-money SAFE). Its stake is worth 2.1x its $500k on paper.

**Step 3. Series A: $10M at $30M pre ($40M post); pool topped up to 12% of post in the pre-money; the seed fund exercises pro-rata ($2M of the $10M: 20% × $10M).**
- Non-pool existing shares 14,285,714 = 63% of post → total 22,675,737. **Price $1.764/share** (1.87x seed). Pool added 1,133,787 shares; effective pre-money $28M.

| Holder | Shares | % | Value at $1.764 |
|---|---|---|---|
| Founders | 10,000,000 | 44.1% | $17.64M |
| Pre-seed SAFE | 1,111,111 | 4.9% | $1.96M |
| Seed fund (seed pref + A via pro-rata 1,133,787) | 4,308,390 | 19.0% | $7.60M |
| Series A lead ($8M) | 4,535,147 | 20.0% | $8.00M |
| Option pool | 2,721,088 | 12.0% | $4.80M |
| **Total** | **22,675,737** | 100% | $40.0M |

Without pro-rata the seed fund would hold 14.0%; with it, 19.0% (not 20%, because the pool top-up dilutes it). Pro-rata does not cost the founders anything extra here: it only changes who supplies the A money.

**Step 4. Series B: $25M at $100M pre ($125M post); pool topped up to 12% of post again.**
- Total 29,345,071 shares; **price $4.26/share** (2.41x A). Pool added 800,320.

| Holder | Shares | % | Value at $4.26 |
|---|---|---|---|
| Founders | 10,000,000 | 34.1% | $42.60M |
| Pre-seed SAFE | 1,111,111 | 3.8% | $4.73M |
| Seed fund | 4,308,390 | 14.7% | $18.35M |
| Series A lead | 4,535,147 | 15.5% | $19.32M |
| Series B | 5,869,014 | 20.0% | $25.00M |
| Option pool | 3,521,409 | 12.0% | $15.00M |
| **Total** | **29,345,071** | 100% | $125.0M |

Founders' % path: 100 → 63.0 → 44.1 → 34.1. Value path: — → $9.45M → $17.6M → $42.6M. (Carta medians for comparison: ~56 / ~36 / ~23 [snippet].)

**Step 4-alt. Down round instead of Step 4: Series B raises $10M at $1.323/share ($30M pre, 25% off the A price).** 7,558,579 new shares. Effect on Series A preferred (5,668,934 shares, CP1 = $1.764):
- Broad-based weighted average: CP2 = 1.764 × (22,675,737 + 5,668,934) ÷ (22,675,737 + 7,558,579) = **$1.654**; each A share converts into 1.067 common; +377,929 as-converted shares.
- Full ratchet: CP2 = $1.323; each A share converts into 1.333 common; +1,889,645 shares.

| After down round | No anti-dilution | Broad-based WA | Full ratchet |
|---|---|---|---|
| Founders | 33.1% | 32.7% | 31.1% |
| Series A (all A pref) | 18.8% | 19.8% | 23.5% |
| New Series B | 25.0% | 24.7% | 23.5% |
| Pool | 9.0% | 8.9% | 8.5% |

Simplification: in practice the new investor usually sets its price on the post-adjustment fully diluted count so its % is fixed (Cooley GO's examples keep Series B's % fixed), which pushes all the adjustment onto common and the pool. Seed preferred ($0.945) and SAFE shares ($0.45) are below the new price, so they get no adjustment.

**Step 5. Exit waterfall on the Step 4 cap table** (preferences: SAFE/seed shadow $0.5M, seed $3M, A $10M, B $25M = $38.5M total, 1x, pari passu; pool treated as granted and exercised with zero strike; payouts in $M):

| Exit | Holder | Pro-rata by % | 1x non-participating | 1x fully participating (uncapped) |
|---|---|---|---|---|
| $30M (below pref stack) | Founders | 10.22 | **0.00** | 0.00 |
| | Series B | 6.00 | 19.48 | 19.48 |
| $60M (below last post) | Founders | 20.45 | **14.04** | 7.33 |
| | Series B | 12.00 | 25.00 | 29.30 |
| | Series A | 11.59 | 10.00 | 14.15 |
| $125M (= last post) | Founders | 42.60 | 42.60 | 29.48 |
| | Series B | 25.00 | 25.00 | 42.30 |
| $400M | Founders | 136.31 | 136.31 | 123.19 |
| | Series B | 80.00 | 80.00 | 97.30 |

Reading: with 1x non-participating, founders get their headline % only once the exit is high enough that every class converts (here from about the last post-money); below that, preferences take money first. Participation takes value from common at every exit size. A stacked (senior) structure instead of pari passu would shift the $30M and $60M rows further toward later investors.

### Gaps
- Option strike prices, vesting, unvested/forfeited options, tax, and Singapore-specific share-issue formalities are ignored in the example.
- Example uses USD and US-style preferred terms; VIMA term sheets may differ in defaults (not verified).
