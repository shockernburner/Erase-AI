# Price every round as if it will be published

EraseAI's deck prices each round higher than the market will probably pay at its revenue, and it overstates how much the founder keeps. Each new round issues new shares at a new price per share. Every existing holder keeps the same number of shares, so their percentage falls, but their stake is worth more whenever the new price is above the last one. Who absorbs the new option pool, and on what terms, decides where the dilution lands. When the deck model is rerun with the option pool placed in the pre-money, as investors normally require, the founder holds **about 43.6% after the seed and 33.0% after Series B**, against the 46% and 35% the deck shows. The seed would sell **about 32%**, while the median priced seed sells 19.5% and fewer than 10% of seeds sell 30% or more. The Series A pre-money of about **US$45.6M** sits at the 2025 US median, but EraseAI would have **US$1.1M of ARR**, at the bottom of the range of companies that raise a Series A. At IPO, every earlier round becomes public record. A US prospectus lists every share sale in the three years before the offering, with its price. Hong Kong requires each pre-IPO investor's cost and discount to the IPO price. Singapore locks up the discounted shares of anyone who bought within 12 months of the listing application. Anthropic's history shows what scale buys: its multiple to run-rate revenue fell from about 60x to about 20x as revenue grew, and it listed in November 2026 at about 1.55x its last private round. DeepSeek has not filed. For EraseAI, the deck should price fewer, cleaner rounds against the real benchmarks, and treat the IPO value as a range that has to clear a listing threshold, not as a step-up it is owed.

## Ownership falls each round while value rises, and the pool shuffle decides who pays

The arithmetic is simple, and every holder's position follows from it:

- Post-money = pre-money + new cash.
- The new investor's share = cash ÷ post-money.
- Price per share = pre-money ÷ the fully diluted share count before the round. That count includes any new option pool the investor requires to be created in the pre-money.

In Venture Hacks' standard example, an **US$8M pre-money with a pool equal to 20% of post is really a US$6M valuation**. The price per share falls from the US$1.33 the founders expect to US$1.00, because the new options sit in the pre-money share base ([Venture Hacks](https://venturehacks.com/option-pool-shuffle)). This "option pool shuffle" leaves the new investor's percentage untouched. The pool dilution falls entirely on founders, earlier investors and converted SAFE holders. The Y Combinator post-money SAFE spells this out: its cap is "post" existing options but not post "the new or increased option pool adopted as part of the equity financing" ([Y Combinator](https://www.ycombinator.com/documents)). The practical rule is to compare term sheets on effective pre-money or on price per share, never on headline pre-money. Venture Hacks advises sizing the pool to a 12-to-18-month hiring plan: roughly **10% of post-money if a CEO is in place, about 15% if one must be hired** ([Venture Hacks](https://venturehacks.com/option-pool-shuffle)).

Pre-seed money often arrives on SAFEs or, in Singapore, on the VIMA model documents. VIMA 2.0, from the Singapore Academy of Law and SVCA, added a convertible note to the set, and the pre-Series A instrument is the "CARE" ([Allen & Gledhill](https://www.allenandgledhill.com/vn/publication/articles/22467/sal-and-svca-launexpanded-and-updated-venture-capital-investment-model-agreements); [SVCA](https://svca.org.sg/model-legal-documents)). Under a post-money SAFE, the holder's percentage is fixed at investment ÷ cap; for example, **US$500k on a US$6.7M post-money cap is about 7.5%** ([Y Combinator](https://www.ycombinator.com/documents)). Each additional SAFE therefore dilutes the founders, not earlier SAFE holders, until the priced round dilutes everyone. One secondary source says a Singapore convertible note is a debenture under the Companies Act, while a SAFE is not debt but still a security. Singapore counsel should confirm this ([Raffles Corporate Services](https://rafflescorporateservices.com/?p=5719)).

Headline percentages also hide who gets paid. Cooley's Q4 2025 data show **98% of US deals with a 1x liquidation preference and 96% non-participating**. Pay-to-play appeared in 6.3% of deals, and down rounds were 12.8% of rounds ([Cooley](https://www.cooley.com/news/insight/2026/2026-02-09-q4-2025-venture-financing-report)). With a 1x non-participating preference, common holders receive their headline percentage only once the exit is large enough that every preferred class converts. In the research team's worked waterfall, that point is roughly the last post-money; below it, preferences are paid first. In a down round, broad-based weighted-average anti-dilution moves the conversion price by CP2 = CP1 × (A + B) ÷ (A + C), which is "much smaller" and "far more common" than a full ratchet. In both cases common stock, meaning founders and employees, absorbs the adjustment ([Cooley GO](https://www.cooleygo.com/down-round-financings/)).

US benchmarks, mostly from Carta, show where founders typically land. All Carta figures below come from search-result summaries, because carta.com returned HTTP 403 to the research tools; re-check them before quoting. The median founding team holds **about 56% after a priced seed, about 36% after Series A and about 23% after Series B**. Only about one founding team in five still owns 50% after Series A ([Carta](https://carta.com/data/founder-ownership-full-report/); [Carta](https://carta.com/data/linkedin-founders-rarely-majority-after-series-a/)). Median dilution was about **19.5% at seed and 17.5-17.9% at Series A**, with Series B falling toward 13-16% in 2025 ([Carta](https://carta.com/data/linkedin-dilution-by-venture-round-medians/); [Carta](https://carta.com/data/state-of-private-markets-q4-2025-full-report/)). Skipping a round leaves founders with more ([Carta](https://carta.com/data/founder-ownership-full-report/)). At IPO, small and non-comparable studies put the founding team's median stake at **9-15%**, for example 15% across 104 tech companies ([Crunchbase](https://about.crunchbase.com/blog/founder-equity)) and 9.2% from S-1s ([Halletecco](https://halletecco.substack.com/p/how-much-equity-do-founders-own-at)).

## EraseAI's deck model, rerun with every holder and the pool shuffle

The table below uses the deck's own inputs from `docs/pitch/model/plan.json`:

- Pre-seed priced at the ask, US$2.3M pre-money.
- Later rounds at the midpoint of "forward 12-month ARR × 8 to 12".
- Option pool top-ups of 10% at the seed and 5% at Series A and Series B.

The only change is that each pool top-up is placed in the pre-money, the usual investor demand described above. All figures are computed by me and illustrative, not market quotes.

| Round (month) | ARR at round | Raise | Pre / post-money | New investors | Founder | Pre-seed | Seed | Series A | Series B | Pool | Pre-money ÷ ARR at round |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Pre-seed (1) | ~US$2k | US$0.77M | US$2.3M / 3.1M | 25.0% | 75.0% | 25.0% | | | | 0% | n/a |
| Seed (15) | US$113k | US$3.5M | US$7.5M / 11.0M | 31.9% | 43.6% | 14.5% | 31.9% | | | 10.0% | ~66x |
| Series A (30) | US$1.1M | US$7.0M | US$45.6M / 52.6M | 13.3% | 35.6% | 11.9% | 26.1% | 13.3% | | 13.2% | ~41x |
| Series B (48) | US$7.3M | US$5.0M | US$203.9M / 208.9M | 2.4% | 33.0% | 11.0% | 24.1% | 12.3% | 2.4% | 17.2% | ~28x |

On these numbers the founder's stake is worth about US$4.8M after the seed, US$18.7M after Series A and US$68.9M after Series B, at each round's price. The pre-seed investor's US$0.77M would be worth about US$23M on paper by Series B.

The deck's own formula is founder × (1 − new investors) × (1 − pool). That formula lets the new pool dilute the new investor too, so the seed investor would hold 28.7% rather than the 31.9% it paid for. A lead investor will not accept that, which is why the deck's 46% and 35% founder figures run about 2.5 points high. The rerun also gives the effective seed pre-money: US$7.5M minus the US$1.1M pool, or **about US$6.4M**.

The comparison with market data is what matters for the deck. The seed sells about 32%, well above the **19.5% median**, and fewer than **10% of seed rounds** sell 30% or more ([Carta](https://carta.com/data/linkedin-seed-dilution-30-percent-under-10/)). Together with a pre-seed that sells 25%, the founder falls below the ~56% post-seed median at the very first priced round.

The Series A pre-money of ~US$45.6M is close to the **US$48-49M Carta median for 2025** ([Carta](https://carta.com/data/state-of-private-markets-q1-2025/)). But SVB puts the middle half of 2025 Series A raisers at **US$1M-6.5M of revenue** ([SVB](https://www.svb.com/trends-insights/reports/state-of-the-markets-report/h1-2026/)), and secondary write-ups put the median at about US$2.5-3.3M ([SaaStr](https://saastr.com/340-billion-in-vc-but-fewer-deals-than-any-year-this-decade-10-things)). EraseAI would therefore be asking a median price with bottom-quartile revenue.

The Series B pre-money of ~US$204M is well above the **~US$119M Series B median** reported for Q3 2025 ([Zeni, citing Carta](https://www.zeni.ai/blog/series-b-valuations)). A US$5M raise at that price is 2.4% dilution: a working-capital top-up, not a lead institutional round. The deck already says this.

The step-ups are steep: about 2.1x from pre-seed post to effective seed pre, about 4.2x from seed post to Series A pre in 15 months, and about 3.9x into Series B. The research team found no sourced step-up ratios for 2025-2026. For comparison, the Series C step-up was **1.6x in Q2 2024, down from 2.5x two years earlier** ([Carta](https://carta.com/data/vc-step-up-multiple-q2-2024/)). The ratio of the median Series B pre-money to the median Series A pre-money in Q3 2025 works out to about 2.4x, though the two medians come from different companies.

## Revenue multiples compress as companies scale, from Anthropic to Netskope

At seed and early Series A there is too little revenue to multiply. Prices follow stage medians, round size and the ownership a lead investor wants. ARR multiples take over from Series A or B, and public comparables take over before an IPO. Private SaaS multiples quoted by advisory blogs disagree widely (Series A anywhere from 5-20x ARR, Series B 6-20x), so treat them as indicative only ([ScaleXP](https://www.scalexp.com/blog/saas-benchmarks-arr-valuation/); [saasvaluationmultiple.com](https://saasvaluationmultiple.com/by-stage)). The deck's 8-12x forward ARR sits inside those ranges. Measured against trailing ARR at the round, though, it implies 66x at the seed and 41x at Series A, multiples the evidence shows only for category leaders.

Anthropic is the clearest real history. The step-up at each round, about 2-3x, was smaller than revenue growth over the same interval, so the multiple to run-rate revenue fell every round:

| Round | Date | Post-money | Run-rate revenue | Post ÷ run-rate (calc) | Step-up vs prior post (calc) |
|---|---|---|---|---|---|
| Series E | Mar 2025 | US$61.5B | ~US$1B (start of 2025) | ~60x | ~3.3x |
| Series F | Sep 2025 | US$183B | >US$5B | ~37x | ~3.0x |
| Series G | Feb 2026 | US$380B | US$14B | ~27x | ~2.1x |
| Series H | May 2026 | US$965B | US$47B | ~20.5x | ~2.5x |
| IPO | Nov 2026 | ~US$1.5T fully diluted | US$65B (July 2026) | ~23x | ~1.55x |

Sources: [Seeking Alpha](https://seekingalpha.com/news/4416449-anthropic-reaches-61_5b-valuation-after-latest-funding-round); [Anthropic, Series F](https://www.anthropic.com/news/anthropic-raises-series-f-at-usd183b-post-money-valuation); [Anthropic, Series G](https://www.anthropic.com/news/anthropic-raises-30-billion-series-g-funding-380-billion-post-money-valuation); [CNBC, Series H](https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html); [CNBC, July run-rate](https://www.cnbc.com/2026/08/17/anthropic-says-annualized-revenue-climbed-to-65-billion-in-july.html).

The IPO priced on **18 November 2026 at US$83 a share**, above a US$70-78 range. It sold 980M Class A shares for **US$81.34B**, plus a concurrent **US$26.0B private placement**, and began trading on Nasdaq as "ANT" on 19 November ([SEC FWP](https://www.sec.gov/Archives/edgar/data/2130357/000162828026074937/anthropicpbc-fwppricing.htm); [CNBC](https://www.cnbc.com/2026/11/18/anthropic-ipo-ai-offering-price.html)). The valuation was about **US$1.1T on basic shares and about US$1.5T fully diluted**, and the shares opened at US$111.50 ([Candour Capital](https://candourcapital.com/insights/anthropic-makes-its-nasdaq-debut-shares-rise-17-on-first-trading-day-raising-over-us81-billion-in-ipo/)). Three caveats apply:

- The US$15B of previously committed money in the Series H may have been priced earlier, so that step-up is approximate.
- The 424B4 final prospectus was too large to read, so the valuations come from news reports and the pricing free-writing prospectus.
- The public market priced Anthropic close to its last private run-rate multiple, not at a discount. That reflects scarcity at enormous scale and is not a template for small companies.

**DeepSeek has not filed a prospectus.** Bloomberg reported in July 2026 that it had begun IPO preparations, had held talks with banks and was considering Shanghai's STAR Market, with a filing possible in 2026 and a debut in 2027. It was also reportedly seeking private funding at about US$71B ([Bloomberg Law](https://news.bloomberglaw.com/antitrust/deepseek-is-said-to-prepare-for-ipo-filing-as-soon-as-this-year); [Asia Economy](https://view.asiae.co.kr/en/article/2026071509454936678)). A STAR listing would fall under the CSRC and the Shanghai exchange, not the SEC, so EDGAR is the wrong place to watch. The research team did not run an EDGAR search for DeepSeek, and the newest news it found was from September 2026.

Security companies show the same compression and its downside:

- **Wiz** raised at **US$12B on US$350M of 2023 ARR**, about 34x, and was sold to Google for US$32B in a deal completed in March 2026 ([TechCrunch](https://techcrunch.com/2024/05/07/wiz-raises-1b-at-a-12b-valuation-to-expand-its-cloud-security-platform-through-acquisitions); [TechCrunch](https://techcrunch.com/2026/03/11/google-completes-32b-acquisition-of-wiz)).
- **Cyera** was reported at about 80x ARR, a figure the company disputed ([Yahoo Finance](https://finance.yahoo.com/markets/stocks/articles/cyera-eyes-12b-valuation-80x-225056672.html)).
- **Netskope** went public at **about US$7.3B on US$707M ARR**, about 10x, growing about 33%. That nearly matched its US$7.5B round from 2021 ([SecurityWeek](https://www.securityweek.com/netskope-raises-over-908-million-in-ipo/); [Crunchbase News](https://news.crunchbase.com/public/netskope-ipo-moves-higher-nasdaq-ntsk/)).
- **Rubrik** listed at roughly 7x its US$784M subscription ARR (calc from its [424B4](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)).
- **Snyk** shows the cost of overpricing. After a US$8.5B round in 2021, it raised flat-to-down at US$7.4B, and its shares later traded on the secondary market at about **US$3.3B** ([TechCrunch](https://techcrunch.com/2022/12/12/snyk-scores-another-196m-as-valuation-drops-12-to-7-4b-valuation/); [Calcalist](https://www.calcalistech.com/ctechnews/article/rjmblssui)).

Other 2024-2025 IPOs mostly priced at or below their private peaks: **Klarna** at about US$15B against its 2021 peak, and **CoreWeave** below its own range ([SiliconANGLE](https://siliconangle.com/2025/09/10/klarna-surges-14-6-nyse-debut-buy-now-pay-later-giant-goes-public/); [Renaissance Capital](https://www.renaissancecapital.com/IPO-Center/News/110124/ai-focused-cloud-computing-provider-coreweave-prices-downsized-ipo-at-40)). Secondary sales track the primary price: Carta finds a **median 0% discount** even for tenders a year or more after a round ([Carta](https://carta.com/sg/en/data/tender-offer-update-h1-2026/)). For Southeast Asia, the research found no dataset on last private round versus IPO price, only anecdotes that IPO ranges are set well below private rounds and that SEA exit value fell 32% in 2025 ([Hyphen Partners, citing Bain](https://hyphenpartners.substack.com/p/ep-189-the-new-capital-test-for-southeast)).

## Listing documents publish each round's price, rights and discount to the IPO price

A US prospectus does not state a valuation; readers assemble one from the filing. The cover gives the price and the share count. "The Offering" and "Capitalization" show preferred stock converting into common immediately before closing; Rubrik's **74.2M preferred shares** converted this way. "Dilution" shows what new buyers lose immediately per share (US$36.06 at Rubrik). "Principal Stockholders" gives each holder of 5% or more, with their percentage of shares and votes. "Critical Accounting Estimates" sets out the history of the common stock's fair value, and the IPO itself triggers a stock-compensation charge (US$621.5M at Rubrik). Lock-ups typically run **180 days** ([Rubrik 424B4](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)).

Standard SEC practice adds more detail. The research team inferred this from the filing structure; no law-firm guide was read. Part II Item 15 lists every unregistered share sale in the past three years with its price. The related-party section lists each preferred financing that insiders bought into. The financial statement notes give each preferred series' issue price, liquidation preference and conversion terms.

Protections that late investors negotiated also become public. Square's 2015 S-1 disclosed an IPO ratchet promising Series E investors a 20% return. Square priced at US$9, below the US$18.56 trigger, and issued about **10.3M extra shares** to those investors ([BuzzFeed News](https://www.buzzfeednews.com/article/williamalden/square-promised-some-venture-capital-backers-a-20-return)). In 2014-2015 tech IPOs, such ratchets were triggered in about 20% of cases ([TechCrunch](https://techcrunch.com/2016/01/27/the-surprisingly-not-terrible-effect-of-all-those-late-stage-fundings-on-ipos/)). The price itself is set by bookbuilding against demand: Figma, Netskope and Anthropic raised their ranges, while CoreWeave cut both its price and its share count ([Renaissance Capital](https://www.renaissancecapital.com/IPO-Center/News/113567/cybersecurity-firm-netskope-prices-ipo-at-19-the-high-end-of-the-upwardly)).

Hong Kong is the most explicit. The prospectus must disclose, for each pre-IPO investor:

- their identity;
- the date and consideration paid;
- **their cost per share and its discount to the IPO price**;
- any special rights and whether those rights survive listing;
- their lock-up.

Investments must be settled **more than 28 clear days before the listing application**; otherwise the first day of trading is pushed to 120 clear days after completion ([HKEX GL43-12](https://www.hkex.com.hk/-/media/HKEX-Market/Listing/Rules-and-Guidance/Archive/Guidance-Letters/gl43-12_mu1703.pdf); [Charltons](https://www.charltonslaw.com/legal/ipo/pre-IPO-investment-in-Hong-Kong.pdf)). These points come from search summaries and law-firm notes, because the primary PDFs did not load. Since August 2025, shares under lock-up do not count toward HKEX "free float" ([HKEX](https://www.hkex.com.hk/News/Regulatory-Announcements/2025/2508012news?sc_lang=en)).

Singapore enforces the same idea through a moratorium rather than a disclosure list. Under Mainboard Rule 229, a company that lists on market capitalisation locks up its promoters' entire holdings for six months, then 50% of them for six more. Investors holding **5% or more who paid for shares within 12 months before the application** have a formula-based "cheap" portion locked for six months ([SGX Rulebook](https://rulebook.sgx.com/node/4900)).

The listing thresholds also bound what an IPO-ready EraseAI must reach:

- **SGX:** since 29 October 2025, Mainboard Rule 210(2) accepts S$10M pre-tax profit, or a profitable company with a S$150M market cap, or **operating revenue plus a S$300M market cap** ([SGX RegCo](https://api2.sgx.com/sites/default/files/2025-10/20251029%20Response%20Paper%20-%20A%20Shift%20to%20a%20More%20Disclosure-Based%20Regime.pdf)).
- **HKEX:** Chapter 18C (specialist technology) needs at least HK$4bn under temporary thresholds that run to 31 August 2027 ([HKEX/SFC](https://www.hkex.com.hk/News/Regulatory-Announcements/2024/240823news?sc_lang=en)), and its listings so far are AI models, chips and robotics companies.
- **Nasdaq:** in 2025 it raised its minimum public float under the net-income standard to US$15M ([Nasdaq](https://ir.nasdaq.com/news-releases/news-release-details/nasdaq-proposes-changes-its-listing-standards)).

The deck puts the year-6 IPO valuation at **US$253-422M**, or 6-10x its projected US$42.2M ARR. That multiple is in line with Netskope's and Rubrik's listings, and the low end only just clears SGX's S$300M (roughly US$230M; no exchange rate was sourced). A loss-making EraseAI fits SGX Rule 210(2)(c) or Catalist. HKEX 18C and the Chapter 8 revenue tests are out of reach at that scale.

## Conclusion

Disclosure works backwards into the rounds. Every price EraseAI agrees from about year 3 onward is likely to appear in a prospectus next to the IPO price, every special right will have to be ended or explained, and a cheap late round triggers a Singapore moratorium. That argues for a few changes to the deck:

- **Show the full cap table with the pool placed in the pre-money.** Show every holder, not only the founder: roughly 43.6% after the seed and 33% after Series B.
- **Size the pre-seed and seed to sell nearer 15-20% each.** One option is a smaller seed, or a post-money SAFE or VIMA CARE at the pre-seed that converts at the seed (illustrated after this list).
- **Present the Series A on the evidence.** It is a median price on bottom-quartile revenue, so either keep the price and admit it rests on the plan being met, or show a lower case.
- **Drop the US$5M Series B at US$204M pre.** Model either no Series B (skipping a round preserves founder ownership) or venture debt. A strategic round at that size and price will not attract a lead investor.
- **Use only standard terms:** 1x non-participating preference, broad-based weighted-average anti-dilution and no IPO ratchets, so nothing has to be unwound at listing.

To illustrate the SAFE option (my calculation): US$770k on a post-money cap of about US$3.1M fixes the investor at 25% before the seed. Both the investor and the founder are then diluted by the seed money and the pool, and no share price is set at month 1.

The larger point is that valuation multiples compress with scale. Anthropic fell from about 60x to about 20x run-rate revenue, and Netskope listed at about 10x ARR. The deck should show its IPO case as "clears SGX's S$300M bar at 6-10x ARR", not as a guaranteed step-up from the last private round. For Southeast Asian software, listing prices at or below the last private round have been common.

Several points remain uncertain:

- Every Carta figure in this report comes from a search summary, not the source page.
- The research found no dataset of Singapore pre-seed or seed valuations, which the owner should gather from SGInnovate and peers.
- No Singapore lawyer has checked how VIMA's defaults differ from US terms.
- The research did not cover a Singapore company listing directly in the US as a foreign issuer.
