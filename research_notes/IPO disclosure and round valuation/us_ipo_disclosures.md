# US IPO disclosures: prior funding, capital structure and valuation (S-1 / F-1 / 424B4)

Research date: 2026-11-28. Method: SEC EDGAR filings fetched directly where possible (Rubrik 424B4, Anthropic EDGAR filing index), otherwise Renaissance Capital and major news outlets. Tool budget was limited (about 18 calls), so several case-study figures could only be confirmed from news coverage, not from the filing text itself. Anything I know only from memory and could not re-check this session is listed under **Gaps**, not under Cited Findings.

## Which S-1 sections cover pre-IPO investment, capital structure and valuation, and what each contains

### Takeaway
A US IPO prospectus does not state a "valuation" anywhere as such. Investors piece it together from the cover-page price, the share counts in "The Offering" and "Capitalization", and the "Dilution" tables. Prior rounds appear as preferred stock that converts into common stock immediately before closing. Founder and VC stakes appear in "Principal Stockholders", and late-stage investor protections appear in "Description of Capital Stock" and the financial-statement notes.

### Cited Findings
- **Cover page and The Offering (Prospectus Summary):** these give the price per share and the number of shares offered, plus the underwriters' option. Rubrik's 424B4 cover shows $32.00 per Class A share, 23,500,000 shares, and an underwriters' option of up to 3,525,000 more. The Offering summary also states the share counts after the offering: 175,932,212 Class A plus Class B shares outstanding. — [Rubrik 424B4, cover and Prospectus Summary](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)
- **Conversion of preferred stock at IPO (The Offering / Capitalization):** Rubrik had "74,182,559 shares of redeemable convertible preferred stock outstanding as of January 31, 2024". These automatically convert into an equal number of Class B shares immediately before closing. A further 5,400,000 shares of "convertible founders stock" convert on the same basis. — [Rubrik 424B4, The Offering / Capitalization](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)
- **Dilution:** this section shows the immediate dilution to IPO buyers. At Rubrik's $32.00 price, new investors "will suffer immediate dilution of $36.06 per share". Dilution can exceed the price paid because pro forma net tangible book value was negative. — [Rubrik 424B4, Risk Factors referencing Dilution](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)
- **Voting control and principal stockholders (dual-class):** after Rubrik's IPO, Class B holders held about 86.9% of shares and 99.3% of voting power. Executive officers, directors and 5% holders together held about 55.8% of shares and 63.6% of voting power. — [Rubrik 424B4, The Offering / Risk Factors](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)
- **Key metrics in MD&A and the Summary (ARR):** Rubrik discloses "Subscription ARR" of $784.0 million as of January 31, 2024, in its Key Business Metrics table. Fiscal 2024 revenue was $627.9 million (up from $599.8 million) and the net loss was $(354.2) million. — [Rubrik 424B4, Prospectus Summary / Summary Consolidated Financial Data](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)
- **Stock-based compensation triggered by the IPO:** Rubrik "will recognize approximately $621.5 million of stock-based compensation expense" in the quarter the IPO completes. This is the catch-up charge on RSUs with a liquidity-event condition. Rubrik also had 29,296,462 RSUs to be settled in Class B shares (net settlement) and 3,185,020 Class B shares issuable on option exercise. — [Rubrik 424B4, Risk Factors](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)
- **Critical Accounting Estimates (409A / fair value of common stock):** Rubrik lists "common stock valuations" as a critical accounting estimate. This is where S-1s give the history of the board's fair-value (409A) determinations before the IPO. — [Rubrik 424B4, Risk Factors referencing Critical Accounting Estimates](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)
- **Lock-ups (Shares Eligible for Future Sale / Underwriting):** Rubrik's directors, officers and "holders of substantially all" common stock were locked up for "a period of 180 days from the date of this prospectus". The lock-up could end early when an open trading window begins after the earnings release for the quarter ending July 31, 2024. Goldman Sachs could release shares at any time. — [Rubrik 424B4, Risk Factors](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)
- **Material commercial ties with investors (Certain Relationships / Risk Factors):** Rubrik discloses a commitment "to spend $220 million over the course of up to 10 years for the use of Azure" under its Microsoft alliance. Microsoft is also a Rubrik investor; the investor detail was not extracted. — [Rubrik 424B4, Risk Factors](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)

### Inferences
- Typical map, based on the Rubrik filing's structure and standard SEC practice:
  - **Prospectus Summary / The Offering:** shares outstanding before and after, conversion of preferred stock, option, RSU and warrant overhang.
  - **Capitalization:** actual, pro forma (preferred converted) and pro forma as adjusted (plus IPO proceeds).
  - **Dilution:** net tangible book value per share, dilution per share, and a table of shares purchased, total consideration and average price paid by existing holders versus new investors.
  - **MD&A:** key metrics (ARR, net retention, customers above $100k) and Critical Accounting Estimates (409A history, SBC).
  - **Principal Stockholders:** Reg S-K Item 403 beneficial ownership by each 5% holder, director and officer, with % of shares and votes.
  - **Certain Relationships and Related Party Transactions:** Reg S-K Item 404; lists each recent preferred financing purchased by insiders, with series, price per share and dollar amount.
  - **Description of Capital Stock:** classes, votes, conversion terms, registration rights, anti-takeover provisions.
  - **Shares Eligible for Future Sale:** lock-ups, Rule 144, registration rights.
  - **Part II, Item 15 (Recent Sales of Unregistered Securities):** every share and preferred issuance in the past three years with prices.
  - **Financial-statement notes:** each preferred series' issue price, liquidation preference and conversion terms.
  - The preferred-series price table I could not extract from Rubrik (see Gaps) normally sits in these notes and in Item 15.
- "Valuation at IPO" in press reports is either basic market cap (shares outstanding × price) or fully diluted (adding options, RSUs and warrants). The same IPO can therefore be reported at different values. Figma was reported at $19.3B, about $19.4B fully diluted and about $19.8B.

### Gaps
- Rubrik's Dilution table, its Principal Stockholders table and its preferred-series (Series A–G) issue prices were not reached. The 427k-character filing was read only to character 300,000, so the end of the filing (Principal Stockholders, Description of Capital Stock, F-pages) was not read.
- Law-firm IPO guides (Latham, Cooley, Goodwin, WSGR) were not fetched within the call budget. The section map above is therefore an inference, not a quoted guide.

## Case studies: last private valuation vs IPO valuation, revenue/ARR, multiples, founder stakes, up or down round

### Takeaway
2024–2025 tech IPOs mostly priced **at or below their 2021 private peaks**: Klarna far below, and Netskope roughly flat. Rubrik, Figma and Netskope still had strong first-day "pops". Figma priced just under Adobe's abandoned $20B offer. Anthropic (Nov 2026) is the outlier: news reports put its IPO at about $1.5T versus a $965B post-money private round months earlier, a large up-round, though the figures below come from news coverage, not the 424B4. Klarna's IPO is the clearest example of a down round relative to the peak.

### Cited Findings

**Rubrik (NYSE: RBRK, April 2024)**
- The IPO priced at $32.00 per share and sold 23.5M shares. Subscription ARR was $784.0M (Jan 31, 2024), FY2024 revenue $627.9M and net loss $(354.2)M. — [Rubrik 424B4](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)
- 74.2M preferred shares converted at the IPO. New investors suffered immediate dilution of $36.06 per share. — [Rubrik 424B4](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)
- Post-IPO shares outstanding were 175,932,212 (Class A + B). At $32 that implies a basic market cap of about $5.6B (my arithmetic). — [Rubrik 424B4](https://www.sec.gov/Archives/edgar/data/1943896/000119312524118478/d359771d424b4.htm)

**CoreWeave (Nasdaq: CRWV, March 27, 2025)**
- CoreWeave priced at $40, **below the $47–$55 range**. It raised $1.5B by selling 37.5M shares (2% secondary), 11.5M fewer shares than planned. — [Renaissance Capital](https://www.renaissancecapital.com/IPO-Center/News/110124/ai-focused-cloud-computing-provider-coreweave-prices-downsized-ipo-at-40)
- The valuation was about $23B fully diluted. 2024 revenue was about $1.9B, of which Microsoft accounted for 62% per the prospectus. Debt was about $8B at year-end 2024. — [Yahoo Finance](https://finance.yahoo.com/news/nvidia-backed-coreweave-prices-ipo-020005634.html)

**Figma (NYSE: FIG, July 30–31, 2025)**
- Figma priced at $33, above a range that had been raised from $25–$28 to $30–$32. It raised about $1.2B and was valued at $19.3B. The book was about 40x oversubscribed, and the stock closed its first day above $177, up about 250%. — [Figma IR](https://www.figma.com/blog/ipo-pricing/); [Renaissance Capital](https://www.renaissancecapital.com/IPO-Center/News/112450/by-design-figma-prices-ipo-at-33-above-the-upwardly-revised-range); [The Register](https://www.theregister.com/2025/07/31/ipo_figma/); [Axios](https://www.axios.com/2025/07/31/figma-ipo-stock-adobe)
- The IPO valuation was "a little less than the $20 billion Adobe was going to spend" in the abandoned acquisition. Fully diluted figures were reported at about $19.4B, and about $19.8B per WSJ. — [The Register](https://www.theregister.com/2025/07/31/ipo_figma/); [Bloomberg](https://www.bloomberg.com/news/articles/2025-07-30/figma-said-expected-to-price-ipo-above-range-at-33-per-share)

**Klarna (NYSE: KLAR, Sept 10, 2025; Swedish parent, filed on F-1)**
- The IPO valued Klarna at about $15.11B (Reuters), far below its 2021 private peak. A 2022 private round had marked it at $6.7B, so the IPO was **up versus the 2022 down round and down versus the 2021 peak**. The book was oversubscribed about 25x and it raised about $1.37B. — [SiliconANGLE](https://siliconangle.com/2025/09/10/klarna-surges-14-6-nyse-debut-buy-now-pay-later-giant-goes-public/); [Yahoo Finance/Reuters](https://finance.yahoo.com/news/klarna-set-price-much-awaited-134120088.html); [Fortune](https://fortune.com/2025/09/02/klarna-ipo-bnpl-unicorn-3-reasons-why-fell-69-percent/)
- Morningstar framed it as a "$14 billion IPO valuation". The difference from $15.11B is likely basic versus fully diluted counting. — [Morningstar](https://www.morningstar.com/stocks/whats-behind-klarnas-14-billion-ipo-valuation)

**Netskope (Nasdaq: NTSK, Sept 18, 2025)**
- Netskope priced at $19, the top of a range raised twice (originally $15–$17, then $17–$19). It sold 47.8M shares and raised $908M. — [Renaissance Capital](https://www.renaissancecapital.com/IPO-Center/News/113567/cybersecurity-firm-netskope-prices-ipo-at-19-the-high-end-of-the-upwardly); [Bloomberg Tax](https://news.bloombergtax.com/daily-tax-report-state/cybersecurity-firm-netskope-said-to-price-ipo-at-19-per-share)
- The IPO valuation was about $7.3B, "nearly matching" its 2021 ICONIQ-led round at $7.5B. That makes it **roughly flat to slightly down versus the last private round**. It reached about $8.6B after day one (closing price $22.49). The initial target had been "up to $6.5B". — [Crunchbase News](https://news.crunchbase.com/public/netskope-ipo-moves-higher-nasdaq-ntsk/); [The Star/Reuters](https://www.thestar.com.my/tech/tech-news/2025/09/08/cybersecurity-firm-netskope-eyes-up-to-65-billion-valuation-in-us-ipo)
- Lightspeed was expected to gain a windfall of more than $1B from its Netskope stake. — [Bloomberg Law](https://news.bloomberglaw.com/private-equity/netskope-debut-to-deliver-over-1-billion-windfall-to-lightspeed)

**Anthropic (Nasdaq, November 2026), the newest data point**
- EDGAR (company "Anthropic, PBC", CIK 0002130357) shows: S-1 filed 2026-10-26; S-1/A amendments 2026-11-02, 11-10 and 11-17; S-1MEF (Rule 462(b) upsizing) 2026-11-18; **424B4 final prospectus 2026-11-19**. — [EDGAR filing list](https://www.sec.gov/cgi-bin/browse-edgar?company=anthropic&type=S-1&dateb=&owner=include&count=40); [424B4 index](https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/0001628280-26-074944-index.htm)
- The S-1 reports that Anthropic had raised "an aggregate of $141.1 billion" as of June 30, 2026, and held $112.4B in cash plus $19.3B in short-term investments. — [Unite.ai summary of the S-1](https://unite.ai/anthropic-files-s-1-registration-statement-for-nasdaq-ipo); [S-1](https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm)
- Capital structure per the S-1 coverage: Class A (offered, 1 vote); **Class F** (one share held by a Founder LLC of seven co-founders, 50.1% of general voting power); Class N (strategic partners, no general vote, converts to A on transfer); Class E (employees, limited vote); and **Class T**, which has no economic rights and lets the Long-Term Benefit Trust elect the Class T directors, a board majority. Anthropic qualifies as a "controlled company" under Nasdaq rules. — [Unite.ai](https://unite.ai/anthropic-files-s-1-registration-statement-for-nasdaq-ipo); [InvestmentNews](https://www.investmentnews.com/equities/anthropic-files-for-ipo-as-ai-giant-nears-1t-valuation/266819)
- The confidential draft S-1 was submitted June 1, 2026, days after a funding round at $965B post-money. — [The Next Web](https://thenextweb.com/news/anthropic-ipo-confidential-filing-openai-race-965-billion); [NHPR/NPR](https://www.nhpr.org/2026-06-01/ai-giant-anthropic-files-paperwork-for-an-ipo)
- The IPO priced at **$83 per share**, above the $70–$78 range, for a valuation of about $1.5T. Anthropic also sold about $26B in a concurrent private placement. Shares opened at $111.50 (+34%). Reports conflict on shares sold: 980M shares and $81.3B raised in one report, and 956,351,354 shares and about $79.38B gross in another. — [TechCrunch](https://techcrunch.com/2026/11/18/anthropic-reportedly-prices-ipo-at-83-a-share-above-projected-range/?type=AI); [The Next Web](https://thenextweb.com/news/anthropic-ipo-prices-83-share-1-5-trillion-record-raise); [TechRepublic](https://www.techrepublic.com/article/news-anthropic-ipo-nasdaq-trading-debut/); [CoinCodex](https://coincodex.com/article/95629/anthropic-stock-priced-at-83-tops-spacex-with-record-81b-ipo/)

### Inferences
- **Up or down versus the last private round:**
  - Anthropic: strongly up (about $1.5T versus $965B, about +55%, news figures).
  - Figma: priced below the $20B Adobe deal value but, per memory (unverified), above its 2024 employee tender at about $12.5B.
  - Netskope: about flat to slightly down versus $7.5B (2021).
  - Klarna: well below the 2021 peak but more than 2x the 2022 round.
  - CoreWeave: priced below its range, at about $23B fully diluted. My recollection that its late-2024 secondary was around $23B is unverified, so treat it as about flat.
- **EV/revenue at IPO, rough market-cap/revenue using the cited figures; debt and cash are not adjusted, so these are not true EV:**
  - Rubrik: about $5.6B / $627.9M revenue, about 9x; about 7x on $784M Subscription ARR.
  - CoreWeave: about $23B / $1.9B, about 12x on trailing revenue, and much higher on EV once its $8B of debt is added.
  - Netskope: no sourced ARR, so not computed.
- **Pattern:** strong books (Figma 40x, Klarna 25x) let issuers raise ranges, yet first-day pops still mean the IPO price left money on the table. This is the classic IPO underpricing that Ritter's data quantify. I did not fetch Ritter's figures (see Gaps).

### Gaps
- Not verified this session, from memory only; check before citing:
  - Reddit (March 2024): $34 price, about $6.4B valuation versus the 2021 private round at about $10B (a down round); 2023 revenue about $804M.
  - Figma: 2024 revenue about $749M and 2024 tender about $12.5B.
  - Klarna: $40 price.
  - Netskope ARR: about $707M.
  - SailPoint (Feb 2025): $23, about $12.8B. It is a Thoma Bravo PE re-IPO, not a VC preferred-stock story.
  - CoreWeave's 2024 private and secondary valuations.
- Founder ownership % at IPO (Principal Stockholders tables) was not extracted for any company. Bipul Sinha (Rubrik), Dylan Field (Figma), Sebastian Siemiatkowski (Klarna) and the CoreWeave founders all need the filing tables.
- Total preferred raised per company was not extracted.
- Anthropic's 424B4 (about 14 MB of HTML) exceeded the fetch limit. Price, share count, valuation and revenue therefore come from news, not the prospectus. Its revenue and run-rate figures were not found; one summary reports only "1,368% YoY growth" for Q2 2026, which seems implausible and should be verified in the filing. The Amazon and Google stakes were also not found.

## How the IPO price is set, and IPO ratchets / protections for late-stage investors

### Takeaway
The price comes out of a bookbuilding process: a filed range, a roadshow, demand from institutional investors, then a final price, often with range revisions. Late-stage private investors have sometimes negotiated "IPO ratchets" that give them extra shares if the IPO prices below a threshold. Square (2015) is the documented case; the extra shares are disclosed in the S-1's capital stock and dilution sections.

### Cited Findings
- **Bookbuilding in practice:**
  - Figma's range moved from $25–$28 to $30–$32, and it priced at $33.
  - Netskope's range was raised twice, from $15–$17 to $17–$19, and it priced at the top.
  - CoreWeave cut both its price (to $40, versus $47–$55) and its share count.
  - Anthropic priced at $83 versus a $70–$78 range and filed an S-1MEF under Rule 462(b) to register additional shares.
  — [The Register](https://www.theregister.com/2025/07/31/ipo_figma/); [Renaissance (Netskope)](https://www.renaissancecapital.com/IPO-Center/News/113567/cybersecurity-firm-netskope-prices-ipo-at-19-the-high-end-of-the-upwardly); [Renaissance (CoreWeave)](https://www.renaissancecapital.com/IPO-Center/News/110124/ai-focused-cloud-computing-provider-coreweave-prices-downsized-ipo-at-40); [TechCrunch (Anthropic)](https://techcrunch.com/2026/11/18/anthropic-reportedly-prices-ipo-at-83-a-share-above-projected-range/?type=AI); [EDGAR](https://www.sec.gov/cgi-bin/browse-edgar?company=anthropic&type=S-1&dateb=&owner=include&count=40)
- **Square's IPO ratchet (S-1, 2015):**
  - Series E investors paid $15.46 per share. If the IPO priced below $18.56, they would receive extra common shares as if the IPO price were $18.56, a guaranteed return of about 20%.
  - Square priced at $9 and issued about 10.3M additional shares, worth about $92.7M at the IPO price.
  — [BuzzFeed News](https://www.buzzfeednews.com/article/williamalden/square-promised-some-venture-capital-backers-a-20-return); [TechCrunch](https://techcrunch.com/2015/11/10/squares-s-1-of-ratchets-and-unicorn-valuations/); [Cooley reprint](https://www.cooley.com/-/media/cooley/pdf/reprints/techipostriggeringmoreratchetsinshakymarket.pdf)
- **Prevalence:** a Fenwick & West study found that ratchets diluted pre-IPO shares by about 3% on average in 2014–2015 tech IPOs, and were triggered in about 20% of cases. Box and Nutanix also granted ratchets; Nutanix's Series D was protected to a 33% return. This is reported in secondary coverage; I did not read the Fenwick study itself. — [TechCrunch 2016](https://techcrunch.com/2016/01/27/the-surprisingly-not-terrible-effect-of-all-those-late-stage-fundings-on-ipos/); [The Information (Nutanix)](https://feature.theinformation.com/articles/nutanix-granted-ratchet-to-vc-investors)
- One TechCrunch piece gives Square's IPO price as about $13. That conflicts with the $9 in Cooley and BuzzFeed; $9 matches the share-payout math. — [TechCrunch 2016](https://techcrunch.com/2016/01/27/the-surprisingly-not-terrible-effect-of-all-those-late-stage-fundings-on-ipos/)

### Inferences
- Other common late-stage protections, which I did not research here, are liquidation preferences (senior, 1x or more), which fall away when preferred converts at the IPO, and "qualified IPO" conversion thresholds. These are found in the charter, summarised in Description of Capital Stock and in the notes to the financial statements. A down-priced IPO can force a negotiated waiver when the IPO price is below the qualified-IPO threshold.

### Gaps
- Jay Ritter's average first-day return data and the law-firm guides (Latham, Cooley, Goodwin, WSGR) were not fetched within the call budget.
- No 2024–2026 example of a triggered IPO ratchet was found.

## Has Anthropic or DeepSeek filed an S-1/F-1 or prospectus?

### Takeaway
**Anthropic: yes.** Anthropic, PBC (CIK 0002130357) filed a public S-1 on 2026-10-26 and a final 424B4 prospectus on 2026-11-19, and listed on Nasdaq. These are confirmed on EDGAR. **DeepSeek: no prospectus found.** Reports from July to September 2026 say it is preparing a possible mainland China listing (Shanghai STAR Market) with a filing at the end of 2026 or in early 2027. That would not be an SEC S-1 or F-1.

### Cited Findings
- Anthropic's EDGAR record: S-1 2026-10-26 (333-299633), three S-1/As, S-1MEF 2026-11-18, 424B4 2026-11-19. — [EDGAR](https://www.sec.gov/cgi-bin/browse-edgar?company=anthropic&type=S-1&dateb=&owner=include&count=40); [424B4 index](https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/0001628280-26-074944-index.htm)
- DeepSeek, per Bloomberg (July 2026): IPO preparations started, with a possible filing this year for a 2027 debut. It has held talks with banks (CITIC Securities is reported) and is considering the STAR Market. It is reportedly seeking private funding at about $71B. — [Bloomberg Law](https://news.bloomberglaw.com/antitrust/deepseek-is-said-to-prepare-for-ipo-filing-as-soon-as-this-year); [Asia Economy](https://view.asiae.co.kr/en/article/2026071509454936678); [ProPakistani](https://propakistani.pk/2026/07/15/deepseek-plans-to-go-public-eyes-71-billion-valuation/)

### Inferences
- A STAR Market listing would be governed by CSRC/SSE prospectus rules, not SEC Form F-1, so EDGAR is not the place to watch for DeepSeek.

### Gaps
- I did not run an EDGAR search for "DeepSeek" or "Hangzhou DeepSeek" (call budget). Newest DeepSeek news found was from September 2026.
