export type ChangeKind = 'feature' | 'fix' | 'cosmetic';

export interface Change {
  kind: ChangeKind;
  title?: string;
  text: string;
  bullets?: string[];
}

export interface Release {
  version: string;
  date: string;
  summary?: string;
  changes: Change[];
}

export const RELEASES: Release[] = [
  {
    version: '2.5.0',
    date: '2026-12-22',
    summary: 'FireOpt moves to 2027 federal and state tax law on January 1.',
    changes: [
      {
        kind: 'feature',
        title: '2027 tax law',
        text: 'From January 1, plans start in 2027 and use the 2027 federal tax brackets, deductions, account limits, Medicare IRMAA tiers and ACA figures. New York and Illinois tax now follows each state’s law more closely.',
        bullets: [
          'Your saved optimizer result is marked out of date. Press Re-optimize to refresh it.',
          'Update your account balances to January 1. A notice reminds you until you do.',
          'New York: the standard deduction, the $20,000 retirement exclusion (from age 59½) and the brackets stay at their legal amounts, and the scheduled rate cuts apply. Expect more New York tax over a lifetime, about a third more in our tests.',
          'Illinois: the extra $1,000 exemption at 65 no longer grows with inflation, and no exemption applies above $250,000 of income ($500,000 joint). Expect about 1% more Illinois tax over a lifetime.',
        ],
      },
      {
        kind: 'fix',
        title: 'Better plans when savings run short',
        text: 'When no strategy could fund the whole plan, the optimizer kept its first guess, which could waste the standard deduction and pay more tax than needed. It now finds the strategy that leaves the least spending unfunded.',
        bullets: [
          'Saved results stay as they are. Press Optimize to get the better plan.',
        ],
      },
      {
        kind: 'fix',
        title: 'Smaller fixes',
        text: 'The Taxes page no longer calls New York a no-income-tax state. A January 1 birthday no longer counts as December 31 in time zones west of UTC.',
      },
    ],
  },
  {
    version: '2.4.1',
    date: '2026-12-13',
    summary: 'Bracket-fill conversions stay inside your bracket, Medicare IRMAA figures agree everywhere, and the Why column is shorter.',
    changes: [
      {
        kind: 'fix',
        title: 'Bracket-fill conversions stay inside your bracket',
        text: 'Conversions could push income past the ceiling you picked. They are now sized after the year’s withdrawals, so income stops at the ceiling. A widowed spouse’s years use the single-filer bracket.',
        bullets: [
          'Saved results built with bracket-fill conversions are marked out of date. Press Optimize to refresh.',
        ],
      },
      {
        kind: 'fix',
        title: 'Medicare IRMAA figures agree',
        text: 'The IRMAA chart, table, Why notes and optimizer rationale now show the same income and surcharge tier for each year.',
      },
      {
        kind: 'cosmetic',
        title: 'Shorter Why notes',
        text: 'Withdrawal notes say what was drawn and why, without the optimizer’s internal percentages. Repeated explanations appear once, and the most important note comes first.',
      },
    ],
  },
  {
    version: '2.4.0',
    date: '2026-12-03',
    summary: 'A new optimizer finds better plans, every goal now avoids early-withdrawal penalties before 59½, and you can lock an expense’s amount. Monte Carlo’s Optimize for Robustness step is gone.',
    changes: [
      {
        kind: 'feature',
        title: 'A better optimizer',
        text: 'Re-optimizing now finds a better plan. "Optimize for me" uses a new search engine. On our test set it matches or beats the old optimizer on almost every goal and plan, with every result passing the same safety checks.',
        bullets: [
          'Your saved results stay as they are. A plan you optimized before this release isn’t marked out of date and keeps its strategy until you press Optimize again. Its projected numbers can still change where the tax corrections below apply.',
        ],
      },
      {
        kind: 'feature',
        title: 'Withdrawals before 59½',
        text: 'Every goal now avoids early-withdrawal penalties. Max End Balance and Max Spending used to draw from IRAs and 401(k)s before 59½ without counting the 10% penalty; only Earliest Retirement avoided it. Now all goals hold off pre-tax withdrawals until each person reaches 59½ (by birth month). This applies to each spouse separately.',
        bullets: [
          'New option: "Allow withdrawals before 59½ (pays the 10% penalty)", in Inputs › Optimization Goal and on the Dashboard’s Optimize tab, shown while someone is under 59½. Leave it unchecked to avoid the penalty.',
          'The penalty now shows up. It appears in the Projections "Early WD Penalty" column (shown when non-zero), the cash-flow Sankey, the Dashboard’s all-in tax, and lifetime-tax explanations. A warning says who chose the early draw: you, in "Set it myself", or the optimizer, when it had no other option.',
          'New field: "Roth contributions (optional)", under the Roth balance of anyone under 59½. Contributions can come out early without tax or penalty; only earnings are penalized.',
        ],
      },
      {
        kind: 'feature',
        title: 'Lock an expense’s amount',
        text: 'The new lock button on an expense row keeps that amount fixed when Max Spending or the spending slider scales your spending (inflation still applies). Example: gifts held at the annual gift-tax exclusion.',
        bullets: [
          'New Projections columns: Realized Gain and Total Outflow. A warning appears when a brokerage account’s cost basis looks wrong.',
        ],
      },
      {
        kind: 'feature',
        title: 'Optimize for Robustness removed',
        text: 'The Monte Carlo page no longer has the "Optimize for Robustness" step. It never raised the chance of success by a meaningful amount and took a minute or more to run. The rest of the page works as before.',
        bullets: [
          'To raise your chance of success, change your spending, your retirement age, or your stock and bond mix.',
        ],
      },
      {
        kind: 'cosmetic',
        title: 'Clearer explanations',
        text: 'The decision trace and tax notes are more precise:',
        bullets: [
          'The decision trace quotes tax ceilings for your filing status. Before, a single filer saw married-filing-jointly figures.',
          'Roth conversion notes say who set the amount: you, the optimizer, or the conversion mode.',
          'Bracket wording now says "federal tax bracket" and notes that Social Security taxation can push the real marginal rate higher. Tax Drag lines read "Federal / State Bracket Rate".',
        ],
      },
      {
        kind: 'fix',
        title: 'Two tax calculations corrected',
        text: 'Two errors fixed. Press Optimize again to get a plan tuned to the corrected rules.',
        bullets: [
          'Capital gains: when your ordinary income is below the standard deduction, the unused deduction now lowers your taxable gains. Before, federal tax was too high in those years.',
          'ACA subsidies: the 400% income cliff now uses the correct poverty guidelines, so it sits about $2,000 lower ($84,600 for two).',
        ],
      },
      {
        kind: 'fix',
        title: 'Stale-plan banner',
        text: '"Re-optimize" now uses the goal you picked on Inputs, not the old result’s goal.',
      },
      {
        kind: 'fix',
        title: 'Optimizer Rationale for Earliest Retirement and Max Spending',
        text: 'The "What it beat" table no longer shows the same amount on every row.',
        bullets: [
          'Alternatives that run out of money now say when, for example "runs out in 2076 (1 yr early)". Before, each showed the same negative amount. They are listed after the alternatives that stay funded, latest first.',
          'The rationale now opens with the solved answer, such as "Earliest retirement: Alex at 56", and the table says every alternative was tested at that age or spending level.',
        ],
      },
      {
        kind: 'fix',
        title: 'Custom blend conversions',
        text: 'In "Set it myself", a custom blend’s conversion amounts are now the only Roth conversions. Before, a Manual conversion schedule entered earlier could still add conversions in years the blend left blank.',
      },
    ],
  },
  {
    version: '2.3.1',
    date: '2026-10-30',
    summary: 'A surviving spouse now gets the right Social Security benefit when the other spouse dies before claiming, and HSA contributions stop at the Social Security age you entered.',
    changes: [
      {
        kind: 'fix',
        title: 'Survivor Social Security when a spouse dies before claiming',
        text: 'If a spouse’s Plan Through Age came before their Social Security start age, the survivor kept only their own benefit. The survivor now gets the larger of their own benefit and a survivor benefit based on the spouse who died:',
        bullets: [
          'Death before 67: 100% of the full-retirement-age benefit, worked out from the Social Security amount and start age you entered (for example, $55,000 at 70 is about $44,355 at 67).',
          'Death at 67 or later, before claiming: that amount plus the delayed credits earned up to the age of death.',
          'The survivor benefit is reduced when the survivor starts it before their own full retirement age: 71.5% at 60, rising to 100% at 67. It cannot start before 60.',
          'Survivor benefits for a spouse who had already claimed are unchanged, apart from the same reduction for a survivor younger than 67.',
        ],
      },
      {
        kind: 'fix',
        title: 'Social Security age now taken from your income streams',
        text: 'HSA contributions stop when you claim Social Security (if after 65), because claiming enrolls you in Medicare. That age, the HSA plan notes, the optimizer’s explanation and the TIPS builder’s "Bridge to Social Security" hint now use the start age of your Social Security income stream. Before, they could use a default age you could not see or change. If your projection moves, click Re-optimize to refresh a saved optimizer result.',
      },
    ],
  },
  {
    version: '2.3.0',
    date: '2026-10-20',
    summary: 'Give to charity straight from your IRA, add your health savings account, and hold a TIPS ladder that pays a fixed real income, with a builder that sizes it for you.',
    changes: [
      {
        kind: 'feature',
        title: 'Qualified charitable distributions (QCDs)',
        text: 'Each expense row now has a Category: General, Medical or Charitable. From age 70½, charitable giving is paid straight from your IRA. It is left out of your taxable income (and, once required withdrawals start, counts toward them), which can lower tax on Social Security, Medicare surcharges and state tax. Couples use each spouse\u2019s own $111,000 limit.',
        bullets: [
          'The Projections table has a new Giving column group: Giving (all Charitable rows, with a tooltip splitting QCD from other giving), QCD and Charity deduction. The RMD tooltip shows how much went to charity.',
          'The Sankey has a Charity node for all your giving: QCDs flow to it straight from Pre-tax, and other giving (before 70\u00bd, above the limit, or to a donor-advised fund) from your other money. The cash-flow charts show QCDs going to charity instead of counting them as cash.',
          'The Taxes page shows what QCDs save you compared with paying the same gifts in cash.',
          'Only gifts paid directly to a public charity qualify. For a donor-advised fund or a private (non-operating) foundation, untick "Paid directly to a public charity" on the row. The gift is then taxed like General spending: paid from your other accounts, with no QCD and no charity deduction. Unlike a General row, it still shows as giving in the Sankey and the Giving column.',
          'New plan notes appear when a charitable row can\u2019t be paid as QCDs because the IRA is empty, or when a gift is marked as not paid to a public charity.',
        ],
      },
      {
        kind: 'feature',
        title: 'Charitable deduction without itemizing',
        text: 'From 2026, cash gifts to public charities that a QCD didn\u2019t cover get a deduction even if you take the standard deduction: up to $1,000, or $2,000 for a couple. It drops to $1,000 when only one of you is left.',
      },
      {
        kind: 'feature',
        title: 'Health savings account (HSA)',
        text: 'Enter an HSA for each person in Portfolio: balance, yearly contribution, self or family coverage, and unreimbursed receipts. Mark expense rows as Medical and the HSA pays them tax-free, plus any Medicare income surcharge once the HSA owner is 65, from the age you choose (65 by default). Bills paid from other accounts before then are kept as receipts you can claim later. If your other accounts run out, the HSA is the last resort, with tax and a 20% penalty before 65 on anything that isn\u2019t medical.',
        bullets: [
          'Unreimbursed receipts are one pot for the household. Medical bills paid from other accounts before the HSA starts paying are added to it. The tool cashes receipts in only if your other accounts run out: tax-free, and before any taxed non-medical draw. Until then they matter at the end of the plan, where the part of the HSA covered by receipts counts as tax-free in your after-tax ending value. Receipts are a fixed dollar amount and don\u2019t grow with inflation.',
          'Contributions follow the 2026 limits, with the $1,000 catch-up from 55, and stop at 65 (or at your Social Security claim age if later).',
          'Retiring before 65? Tick "Keep contributing after I retire" to model an HSA-eligible ACA plan. The contribution is deducted from your federal income and, outside California, your state income, which can lower ACA income and raise your subsidy. The Taxes page shows the net effect over all the contribution years.',
          'The HSA counts in your balances, charts, Monte Carlo runs and the after-tax ending value (the part above your receipts is taxed like pre-tax money).',
          'The Projections table has an HSA column group, the Sankey shows HSA money going to medical bills, and the Taxes page shows what the HSA does for you.',
          'New plan notes cover contributions over the limit, contributions after Medicare, spouses sharing one family limit, early non-medical draws, and California\u2019s different HSA rules.',
        ],
      },
      {
        kind: 'feature',
        title: 'TIPS ladder',
        text: 'Enter your inflation-protected bonds as rungs in Portfolio (or paste them from a spreadsheet): maturity year, adjusted principal, coupon, par, and the account that holds them. The bonds follow inflation rather than market returns, so the years they cover are the same in every market scenario. Taxable rungs owe federal tax each year on the inflation increase, even though you get no cash until maturity, and that income is exempt from state tax. Rungs in an IRA count toward your required withdrawals, and rungs in a Roth are never taxed.',
        bullets: [
          'Three ways to start: + Enter bonds I own (one row per bond from your statement), Paste from CSV, or Build a ladder\u2026 (plans new bonds for an income you choose).',
          '"My account balances above already include these bonds" is ticked by default, because a brokerage statement shows one total. The plan takes the rungs out of that account and only the rest is invested at market returns; each tile on the card shows what stays invested. Untick it if the bonds are extra money on top of the balances you entered.',
          'Who owns a rung: taxable and Roth balances are pooled for the household, so those rungs are Household. A pre-tax rung must belong to one person. It comes out of that person\u2019s pre-tax balance, counts toward their required withdrawal, and passes to the survivor.',
          'Bonds are held to maturity and never sold early. At maturity a bond pays at least its par value.',
          'The ladder shows as a hatched band inside its account\u2019s color on the charts, and the Projections table has a TIPS column group (balance, coupon, inflation accrual, maturity, taxable income, unmet RMD).',
          'Monte Carlo runs and historical stress tests carry the ladder, so its value shows there. The Monte Carlo page suggests raising Equity % for the rest of your portfolio.',
          'New plan notes cover rungs larger than their account, taxable rungs and phantom income, an IRA that cannot pay its required withdrawal because it is held in bonds, and running short while bonds are still held.',
        ],
      },
      {
        kind: 'feature',
        title: 'TIPS ladder builder',
        text: 'Build a ladder\u2026 on the TIPS card sizes the rungs for you. Enter an income per year in today\u2019s dollars, the ages it should cover, the real yield and the account to buy from. It shows each rung, the cost today and the account\u2019s balance before and after, then adds the rungs to any you already have.',
        bullets: [
          'It opens with example values (about $40,000 a year for eight years from your retirement age), so the table you see first is a preview, not a ladder you already have. Change the inputs and it updates. Nothing is added until you click Add rungs to ladder at the bottom; the rungs then appear on the TIPS card, where you can edit or remove them. If the button is greyed out, the message above it says why.',
          'Each rung is bought at par with a coupon equal to the real yield, and each year\u2019s rungs pay the target income in that year\u2019s dollars.',
          'The money stays in your balance and the plan sets the bonds apart from it. The builder won\u2019t spend more than the account has left.',
        ],
      },
      {
        kind: 'feature',
        title: 'With vs without the ladder',
        text: 'After a Monte Carlo run, Compare shows the chance of success and the 10th-percentile end balance with your ladder and with the same money left in its accounts.',
      },
      {
        kind: 'fix',
        title: 'Saved optimizer results may show as out of date',
        text: 'Capital gains you realize when selling taxable investments now count toward the income that decides how much of your Social Security is taxed. Projections for many plans shift slightly, so a saved optimizer result may show as out of date after you upgrade. Click Re-optimize to refresh it.',
      },
    ],
  },
  {
    version: '2.2.3',
    date: '2026-10-17',
    summary: 'Roth conversion strategies you choose are no longer switched off when you re-optimize.',
    changes: [
      {
        kind: 'fix',
        title: 'Chosen Roth conversion strategy is kept on Re-optimize',
        text: 'Re-optimizing no longer resets your Roth conversions to "None" when you picked a manual schedule, bracket-fill or auto-window under "Optimize for me". The optimizer still tunes your withdrawals around the conversions you chose. The "must beat no conversions by 0.1%" check now applies only when you let the optimizer decide conversions.',
      },
    ],
  },
  {
    version: '2.2.2',
    date: '2026-10-07',
    summary: 'A refreshed approach to how your strategy settings, optimizer results and Re-optimize work together, plus a stricter bar for recommending Roth conversions.',
    changes: [
      {
        kind: 'fix',
        title: 'Refreshed approach to strategy and optimizer results',
        text: 'Your strategy choices now save right away and behave the same on every page. "Set it myself" and "Optimize for me" each keep their own settings, so switching tabs never loses your optimized strategy. Re-optimize turns on whenever your plan changed since the last run. Changing your goal now marks results as out of date, and the Dashboard no longer shows a duplicate out-of-date banner. Discard restores your previous goal. Older plan files import again.',
      },
      {
        kind: 'fix',
        title: 'Roth conversions must earn their place',
        text: 'The optimizer now recommends Roth conversions only when they improve your after-tax ending balance by at least 0.1% over doing no conversions. Before this change, near-ties defaulted to the conversion plan, leading to unnecessary early tax payments with little or no benefit. The bracket-fill comparison now also tries the 12% and 22% brackets. You can still choose any conversion strategy yourself under "Set it myself."',
      },
    ],
  },
  {
    version: '2.2.1',
    date: '2026-10-06',
    summary: 'Re-optimize lights up again after you edit manual Roth conversion amounts.',
    changes: [
      {
        kind: 'fix',
        title: 'Re-optimize after editing manual conversions',
        text: 'Changing a manual Roth conversion amount on the Dashboard now turns the Re-optimize button on, so you can refresh your withdrawal order to fit the new amounts. You stay on the Dashboard while you edit. Setting an amount back to what it was turns the button off again.',
      },
    ],
  },
  {
    version: '2.2.0',
    date: '2026-10-03',
    summary: 'Inherited accounts you already received, a clearer Cash Flow chart, both ages on charts for couples, a per-account What-If return slider, and accuracy fixes for inherited accounts, year-end cash, and plans that run out of money.',
    changes: [
      {
        kind: 'feature',
        title: 'Inherited accounts you already received',
        text: 'Inherited Pre-Tax and Roth IRAs from up to 10 years ago can now be added to your plan. These were previously left out without notice.',
        bullets: [
          'Enter your age in the year the original owner died and the account balance on January 1 of this year.',
          'A note under the row shows how many years are left to empty the account.',
          'New checkbox for inherited Pre-Tax IRAs takes the IRS yearly minimum each year when the original owner had already started required withdrawals (mostly people about 81 or older at inheritance).',
          'New warnings flag past-dated Taxable or Inherited HSA events (left out of the plan) and inherited accounts whose 10-year deadline has passed.',
        ],
      },
      {
        kind: 'feature',
        title: 'Clearer yearly Cash Flow chart',
        text: 'Both sides of the chart now always add up to the same total.',
        bullets: [
          'The full Roth conversion flows into the Roth account.',
          'Taxes paid from brokerage appear as their own source. Tax is split by how much taxable income each source adds, so Roth withdrawals never feed a tax bar.',
          'Paycheck contributions and one-time money received now appear.',
        ],
      },
      {
        kind: 'feature',
        title: 'Both ages on charts for couples',
        text: 'Charts show one age row per person, labeled by name. Hovering a year shows both ages. Each age stops after that person\'s plan-through age.',
      },
      {
        kind: 'feature',
        title: 'What-If return slider keeps your per-account rates',
        text: 'The slider shifts Taxable, Traditional, and Roth by the same number of points from each account\'s saved return, and shows the blended result (e.g. "+1.0% pts → 6.5%"). Saving the scenario keeps each account\'s shifted rate.',
      },
      {
        kind: 'fix',
        title: 'Inherited account accuracy',
        text: 'Three fixes for plans with inherited accounts.',
        bullets: [
          'The 10-year deadline now runs through the end of the 10th year after the year of death. The account was being emptied one year early.',
          'Your own required minimum withdrawal no longer includes the inherited IRA balance, which had forced extra withdrawals and tax.',
          'Inherited HSA money and inherited IRA and Roth withdrawals were counted twice (as spending money and as a brokerage deposit). Ending balances are now lower by that amount plus growth.',
        ],
      },
      {
        kind: 'fix',
        title: 'Years that end short of cash',
        text: 'Two fixes for how the plan covers a shortfall.',
        bullets: [
          'The extra withdrawal follows your withdrawal order or custom blend, so a 0% Roth age window is respected. Its tax now includes Social Security, Medicare surcharge, and ACA effects, and the plan keeps drawing until the year is paid. This stops plans from being marked as running out of money while savings remain.',
          'With Pay taxes from brokerage on, the unfunded spending shown in the year money runs out is now correct. It was shown too low.',
        ],
      },
      {
        kind: 'fix',
        title: 'Manual conversion edits keep your results',
        text: 'Editing a manual Roth conversion amount after optimizing no longer shows "Your inputs have changed." Changing the conversion type still asks you to re-run.',
      },
      {
        kind: 'fix',
        title: 'How-To guide updates',
        text: 'Corrected guidance for one-time events and inherited IRAs.',
        bullets: [
          'Taxable one-time events go into brokerage with no tax, so enter the after-tax amount. Examples include cash inheritances, home-sale proceeds, and insurance payouts.',
          'Inherited IRA example matches the corrected deadline and explains the new yearly minimum checkbox.',
        ],
      },
      {
        kind: 'cosmetic',
        title: 'Table and column tweaks',
        text: 'Small layout and labeling changes.',
        bullets: [
          'One-Time Income Events table gives the Amount column more room.',
          'The Projections Lump Sum column shows money added to your accounts (Taxable one-time events and inherited IRA and Roth starting balances). Inherited HSA money appears only in Inherited Inc.',
        ],
      },
    ],
  },
  {
    version: '2.1.1',
    date: '2026-09-20',
    summary: 'Two fixes to the Roth conversion controls on the Dashboard and Inputs page.',
    changes: [
      { kind: 'fix', text: 'Editing the age window or details for Bracket-Fill and Fixed Amount conversions on the Dashboard no longer pops an error asking you to go back to inputs. The edit sheet now opens directly.' },
      { kind: 'fix', text: 'The Inputs page now shows Edit age window and Edit details links under Bracket-Fill, Fixed Amount, and Manual conversion options, matching the Dashboard behavior. Previously those detail fields were only reachable from the Dashboard.' },
    ],
  },
  {
    version: '2.1.0',
    date: '2026-09-17',
    summary: 'Monte Carlo redesign with persistent results, Roth conversion accuracy fix, optimizer preset improvements, Cash Flow chart redesign, and two bug fixes.',
    changes: [
      { kind: 'feature', text: 'Monte Carlo page is now a two-step flow: run a simulation first, then optionally run Optimize for Robustness. The optimizer tests your withdrawal order and Roth conversions across many market histories and shows the result as a green strip with an Apply option when it finds a meaningful improvement, or a grey strip explaining that your current strategy is already doing as well as it can. Simulation results now persist when you visit other pages and return, and are automatically cleared if you change any inputs in between.' },
      { kind: 'feature', text: 'Roth conversion accuracy: the optimizer was recommending conversions that converted money and then immediately withdrew it in the same year, accomplishing nothing. Phantom conversions are now blocked, and the Roth Converted figure on the Dashboard reflects only real repositioning.' },
      { kind: 'feature', text: 'Optimizer preset strategies (bracket-fill, Roth-first, and others) are now fully considered alongside the main search. Previously they were discarded even when they outperformed the optimizer result.' },
      { kind: 'feature', text: 'Pay IRA withdrawal taxes from brokerage moved to the Inputs page so it is easier to find. It defaults to on for new plans.' },
      { kind: 'feature', text: 'Optimizer explain column: the WHY column now shows correct bracket room and headroom figures for optimizer-driven conversion years.' },
      { kind: 'feature', text: 'Monte Carlo equity mix setting now stays put when you navigate away and return. It was resetting to 60% on each visit.' },
      { kind: 'feature', text: 'Cash Flow chart redesigned: tax flows now come from the accounts that actually generated them, Roth conversions get their own ribbon, and ACA premiums appear as a separate use node.' },
      { kind: 'fix', text: 'Optimizer freshness: if you change your plan after running the optimizer, a gate now blocks the results pages and asks you to re-run or discard the outdated strategy. Previously, a stale optimizer result was silently applied to changed inputs.' },
      { kind: 'fix', text: 'New York state tax: three corrections applied. The $20,000 per-person retirement income exclusion is now honored. The NY standard deduction is applied before bracket math. NY progressive brackets (4% to 9.65%) replace the prior flat 6.5% estimate. For a typical retired NY couple this can reduce projected state tax by $3,000 to $5,000 a year.' },
    ],
  },
  {
    version: '2.0.2',
    date: '2026-09-09',
    summary: 'Three accuracy fixes: income and Social Security streams are now correctly gated to the retirement phase, and the custom blend window upper age now uses the household horizon for couples.',
    changes: [
      { kind: 'fix', text: 'Custom blend window upper age now uses the household plan-through age for couples. The blend policy editor was capping the "To age" field against Person A\'s plan-through age only, cutting the blend window short in plans where Person B has a later plan-through age. The cap now matches the value used by the optimizer and projection engine.' },
      { kind: 'fix', text: 'Income streams (pension, dividend, other) no longer appear in pre-retirement years. The retirement-phase gate that already applied to expense streams was missing from income streams — causing pension and other income to show up during the accumulation phase. The gate now applies to each stream based on whose retirement it tracks (Person A, Person B, or either for Household streams). Income and expense stream start ages are also clamped at the point you save the field, so a below-retirement value can never reach the projection engine regardless of how you navigate away.' },
      { kind: 'fix', text: 'Social Security income is now gated by retirement phase, consistent with income streams. Previously, SS streams could fire during the accumulation phase if the stream\'s start age was reached before retirement. The same per-person gate (A-tagged on Person A\'s retirement, B-tagged on Person B\'s, Household on either) now applies to SS. Survivor-phase SS is unaffected — in the survivor phase both persons were retired, so the gate is always open.' },
    ],
  },
  {
    version: '2.0.1',
    date: '2026-09-04',
    summary: 'Three accuracy fixes from the tax-calculation audit: correct marginal rate display when bracket-fill conversions hit the ceiling exactly, Social Security state-tax inclusion, and ordinary dividends now counted in the NIIT base.',
    changes: [
      { kind: 'fix', text: 'Marginal rate no longer jumps to 32% when a bracket-fill conversion fills the 24% bracket exactly. IEEE 754 rounding left a sub-cent residual above the 24%/32% boundary, causing the TaxDrag chart to display 32% for every year with active conversions. The actual tax owed was always correct; only the displayed marginal rate was wrong.' },
      { kind: 'fix', text: 'Social Security income is now included in the state tax base when a per-stream State Taxable % is set. Two layers of dead code caused SS to be silently excluded regardless of that setting — the Custom state profile\'s "applied to all income including SS" note was not being honored. Plans using a custom flat-rate state with SS income will see corrected (higher) state tax in projection years where SS is taxable.' },
      { kind: 'fix', text: 'Ordinary dividends are now included in the Net Investment Income Tax base alongside qualified dividends and LTCG. IRC §1411 requires this; the prior calculation used only LTCG as a proxy. Impact is proportional to the ordinary-dividend yield on taxable balances — roughly $380/year per $10K of ordinary dividends for NIIT-exposed plans.' },
    ],
  },
  {
    version: '2.0.0',
    date: '2026-09-03',
    summary: 'Set a legacy floor when maximizing spending, year-by-year decision explanations, optimizer rationale summary, and five accuracy fixes including complete Medicare IRMAA costs.',
    changes: [
      { kind: 'feature', text: 'Legacy target for Max Spending: when your goal is "Maximize My Spending," you can now set a minimum after-tax amount to leave behind — in today\'s dollars. Retirement Optimizer finds the highest spending level that still meets the target. If the target is out of reach, it tells you the gap and shows the best achievable amount so you can decide whether to adjust.' },
      { kind: 'feature', text: 'Strategy explainer — two views to understand the plan Retirement Optimizer built. First, a year-by-year breakdown shows why each withdrawal and conversion amount was chosen — which bracket it was filling, what the tax cost was, and how each decision fits the overall plan. Second, an optimizer rationale summary (available after running the optimizer) walks through the overall strategy it chose, including whether a legacy constraint changed the recommended spending level and by how much.' },
      { kind: 'fix', text: 'Medicare Part D surcharges were missing. Higher-income retirees pay IRMAA surcharges on Part D (prescription drug) coverage, not just Part B. Only Part B was included, understating total Medicare costs for affected households. Both surcharges are now included.' },
      { kind: 'fix', text: 'Medicare surcharge amounts now adjust for inflation. IRMAA thresholds were already indexed to CPI but the surcharge dollar amounts themselves were not. Both are now adjusted together, so projected Medicare costs in future years are more accurate.' },
      { kind: 'fix', text: 'Roth conversion amounts corrected when capital gains are taxed at higher-than-zero rates. In those years, the bracket-fill conversion was over-converting by roughly the age-65 standard deduction bonus. The calculation is now correct.' },
      { kind: 'fix', text: 'Bracket-fill income ceiling was cut in half for single filers. The ceiling that determines how much to convert or withdraw before hitting the next tax bracket was calculated at half the correct value for single filers. Fixed.' },
      { kind: 'fix', text: 'Date-of-birth chip now shows your exact age, and simulation-year alert wording is clearer.' },
    ],
  },
  {
    version: '1.9.1',
    date: '2026-08-31',
    summary: 'Two defect fixes: manual Roth conversion table now extends through the survivor\'s end age, and the optimizer\'s bracket-fill conversion ceiling is no longer capped by the withdrawal bracket-fill setting.',
    changes: [
      { kind: 'fix', text: 'Manual Roth conversion schedule now shows rows through the survivor\'s end age. For couples where Person B outlives Person A\'s plan-through age, the per-year entry table was cutting off early — rows for the survivor phase were missing.' },
      { kind: 'fix', text: 'The "Optimizer decides" bracket-fill conversion ceiling is no longer restricted by the withdrawal bracket-fill ceiling. When the withdrawal ordering was set to bracket-fill, the conversion bracket dropdown in the optimizer tab was incorrectly filtered to the same ceiling. Only the "Set it myself" conversion bracket should respect that limit; the optimizer should always be free to search all brackets.' },
    ],
  },
  {
    version: '1.9.0',
    date: '2026-08-31',
    summary: 'Spousal IRA support for retired spouses, 32% bracket in bracket-fill controls, and a more accurate Roth conversion benefit comparison.',
    changes: [
      { kind: 'feature', text: 'Roth Conversion Benefit now compares against a properly adapted no-conversion baseline — one that re-optimizes the withdrawal strategy — rather than an arbitrary counterfactual. The Roth Conversion Impact chart also switches to after-tax balances so the gap at the end of the plan matches the benefit figure exactly. Changing conversion settings now clears the prior optimizer result (with a notification) so the comparison stays valid.' },
      { kind: 'feature', text: 'Spousal IRA contributions: when one spouse retires before the other, the retired spouse can now receive an IRA contribution funded by the working partner\'s earned income (IRC §219(c)). Enter an annual amount in the retired person\'s portfolio section and choose Traditional or Roth. The tool enforces the IRS annual limit (with catch-up for age 50+, both indexed to inflation), applies the contribution only during the years one spouse is working and the other is retired, and shows a dedicated "Spousal IRA" column in the Projections table so you can see exactly when it starts and stops.' },
      { kind: 'feature', text: '32% federal bracket is now selectable in both the withdrawal-ordering and Roth conversion bracket-fill dropdowns, giving finer control over how far into the tax brackets to draw or convert each year.' },
      { kind: 'feature', text: 'The Help guide (?) now opens in a new browser tab so you can read it alongside the input form without losing your place.' },
      { kind: 'feature', text: 'A note under the Expenses section (and in the help guide) clarifies that federal and state taxes, Medicare IRMAA surcharges, and ACA premiums should not be entered as expense rows — Retirement Optimizer calculates them automatically.' },
      { kind: 'feature', text: 'The Portfolio section header now shows "balances as of Jan 1, [year]" so it is clear that opening balances should reflect the January 1 starting position, matching how the engine runs a full-year simulation.' },
    ],
  },
  {
    version: '1.8.0',
    date: '2026-08-27',
    summary: 'Tax-aware optimization, new income stream types, a redesigned age and stream model, and a plan-warnings system — plus eight targeted accuracy fixes.',
    changes: [
      // Features
      { kind: 'feature', text: 'Tax-Adjusted Balance tile on the Dashboard shows your portfolio\'s estimated after-tax value: pre-tax accounts (401k/IRA) and taxable unrealized gains are discounted by configurable flat rates; Roth is counted at full value. Click "breakdown →" to see the per-bucket arithmetic and what the flat-rate model does not capture (state tax, NIIT, IRMAA). Two new Portfolio inputs — Pre-Tax Accounts rate (default 22%) and Unrealized Gains rate (default 15%) — control the haircut. Setting both to 0% hides the tile entirely.' },
      { kind: 'feature', text: 'Optimizer now maximizes after-tax ending balance instead of gross portfolio value when the Max End Balance goal is selected. Before this change, the optimizer treated $1 of Roth identically to $1 of a Traditional IRA, which caused a systematic bias toward under-converting. Now $1 of Roth is worth more to the optimizer because it requires no future tax payment, producing more aggressive conversion recommendations for plans where after-tax value matters.' },
      { kind: 'feature', text: 'Two new income stream types: Tax-Exempt Income (muni bond interest) and VA / Disability. Tax-Exempt Income is federally tax-free but still counts toward Social Security provisional income, ACA income, and Medicare IRMAA income as required by law — so the ACA subsidy and IRMAA surcharge calculations remain correct. VA / Disability income is invisible to all tax surfaces. If you enter both a Tax-Exempt Income stream and a tax-exempt portfolio yield in Portfolio settings, a warning appears to prevent double-counting the same dollars.' },
      { kind: 'feature', text: 'Tax-Exempt Yield field in Portfolio: enter the fraction of your taxable account return that comes from muni interest (e.g. 1.5%). Like dividend yield, the reinvested portion grows your cost basis so future withdrawals are not taxed again on the same dollars. The yield still flows through Social Security and ACA/IRMAA income calculations as required.' },
      { kind: 'feature', text: 'Distribute vs. Reinvest election in Portfolio: elect to have taxable-account dividends and exempt interest paid out to cash rather than automatically reinvested. Tax treatment is the same either way — dividends are taxed when earned regardless. The difference is cash-flow: distributing means those dollars go toward expenses without triggering a share sale, reducing realized capital gains. Example: a taxable account generating $18K/year in dividends that you elect to distribute covers $18K of spending with no LTCG event; reinvesting means the engine sells shares to meet the same $18K, creating a taxable gain.' },
      { kind: 'feature', text: 'Plan Through Age now serves as both the mortality horizon and the simulation end age for each person. The separate Passing Age field has been removed. Your saved plan is migrated automatically: each person\'s Plan Through Age is set to the later of their retirement age and their old Passing Age. No more "ghost years" in the projection where spending is charged but retirement income has already stopped.' },
      { kind: 'feature', text: 'Stream Until control: each income and expense stream now has four modes for setting when it ends — "At age" (an explicit cutoff age, same as before), "End of life" (automatically tracks the stream owner\'s Plan Through Age), "Last survivor" (continues until the longer-lived spouse\'s Plan Through Age — useful for joint expenses like housing), and "For N years" (runs for a fixed number of years regardless of age). Existing streams are migrated to "At age" with their prior stop age preserved.' },
      { kind: 'feature', text: 'Survivor % on income and expense streams: each stream now has a field for the fraction that continues after the owner\'s death. Examples: an individual-life pension would be 0%; a joint-and-50% survivor pension would be 50%; a household expense like rent that does not shrink when a spouse dies would be 100%. Previously the app assumed all streams stopped at the owner\'s death.' },
{ kind: 'feature', text: 'Plan warnings strip: a banner above the input panels surfaces three previously-silent modeling issues. (1) A stream is assigned to Person B but no Person B is configured. (2) A stream\'s stop age is earlier than its start age. (3) A manual Roth conversion is scheduled before retirement. For the third case: the app does not collect your pre-retirement wages, so the displayed tax cost for those conversions is understated — the conversion would actually be stacked on top of your salary and taxed at a higher marginal rate. The warning also appears inline in the manual conversion editor so you see it while entering amounts.' },
      // Fixes
      { kind: 'fix', text: 'Social Security survivor benefit was returning $0 in years after the deceased spouse\'s Plan Through Age. If your plan runs past when the first spouse dies, the survivor\'s SS income was being under-counted from that point forward. Fixed: the survivor benefit is now calculated correctly through the end of the plan.' },
      { kind: 'fix', text: 'Phantom Social Security income before a stream\'s start age: if you configured an SS stream starting at 70 but the app calculated your claim age as 67, it was generating 3 extra years of SS income (ages 67–69) from a fallback path. Fixed: if you have any SS stream configured for a person, the engine treats income before your stream\'s start date as intentionally $0.' },
      { kind: 'fix', text: 'Income streams with a taxable percentage below 100% were contributing only the taxable portion to spendable cash. For example, a $30K pension that is 50% state-taxable was counting as only $15K toward expenses. Fixed: the full gross amount now flows to cash flow; only the taxable portion goes through tax calculations.' },
      { kind: 'fix', text: 'IRMAA and ACA income calculations corrected for tax-exempt interest. Both must include tax-exempt interest income per their respective statutes. The previous calculation excluded it, which could overstate ACA subsidies and understate IRMAA surcharges for plans with muni interest or a tax-exempt portfolio yield.' },
      { kind: 'fix', text: 'Switching to "Optimizer decides" for Roth conversions no longer silently preserves a prior manual conversion schedule in pre-retirement years. If you had manually entered conversion amounts and then switched modes, the old amounts were still being applied before retirement — inflating the pre-retirement tax bill and triggering unnecessary account sales to cover it. Fixed at both layers: newly saved plans write a clean state, and existing plans with this combination are also corrected on load.' },
      { kind: 'fix', text: 'Portfolio depletion detection was incorrectly showing "Fully Funded" even when spending stopped being met. Portfolio balances decay gradually and never reach exactly zero, so the old "balance ≤ 0" check never fired. The engine now uses a direct spending-gap test: "Funded through Age X" now means the last age where all expenses were actually covered.' },
      { kind: 'fix', text: 'The Projections table was showing a non-zero Standard Deduction and Senior Bonus in pre-retirement years where all other tax columns were zero. A deduction only applies against income; before retirement, the app does not model wages. These columns now show "—" in years with no ordinary income or capital gains. Exception: if you have a manually scheduled Roth conversion in a pre-retirement year, the deduction still appears because it is genuinely being applied to that conversion\'s tax.' },
{ kind: 'fix', text: '"Whose" selector in income, expense, and lump-sum rows no longer lists Person B as an option when no second person is configured in the plan.' },
      { kind: 'fix', text: 'Two optimizer paths (the bracket-fill competitor check and the min-retirement-age candidate scoring) were reading from gross portfolio balance instead of the configured optimization objective. Both now use the same objective as the main optimizer search, so the winner selection is internally consistent.' },
      // Cosmetic
      { kind: 'cosmetic', text: 'Page max width increased from 960 to 1024 px to fit the wider stream rows introduced with the Until and Survivor % controls.' },
{ kind: 'cosmetic', text: '"Years Funded" tile removed from the Plan Summary banner — the information is now part of the status badge (e.g. "✓ Fully Funded · 30 yrs").' },
      { kind: 'cosmetic', text: 'Portfolio return fields redesigned: a composition strip below the three rate inputs labels dividend yield and tax-exempt yield as sub-components of the taxable return, making the relationship between the numbers clearer.' },
      { kind: 'cosmetic', text: 'Input padding tightened across all input pages, fitting more fields on screen without scrolling.' },
      { kind: 'cosmetic', text: 'How-To Guide updated: new "How Ages Work" section covering Plan Through Age semantics, the four Until modes, and Survivor %.' },
    ],
  },
  {
    version: '1.7.1',
    date: '2026-08-19',
    summary: 'Fix: inherited IRA balance excluded from Roth conversion.',
    changes: [
      { kind: 'fix', text: 'Inherited pre-tax IRAs can no longer be used as a source for Roth conversions. The inherited balance (tracked separately under the SECURE Act 10-year depletion rules) was incorrectly included in the traditional account balance available for conversion, allowing both manual and bracket-fill conversions to draw from funds that are legally ineligible. The inherited balance is now excluded from the conversion cap in all modes.' },
    ],
  },
  {
    version: '1.7.0',
    date: '2026-08-17',
    summary: 'Bracket-fill accuracy fixes: correct withdrawal room formula, senior bonus deduction for 65+ filers, and smarter brokerage tax-sourcing.',
    changes: [
      { kind: 'fix', text: 'Bracket-fill withdrawals now correctly fill to the target bracket. An arithmetic error in the room calculation caused the engine to treat the standard deduction as consuming bracket space rather than creating it. As a result, bracket-fill was withdrawing significantly less from the Traditional account than intended. Plans using bracket-fill withdrawal will see higher traditional draws in retirement and more accurate tax projections.' },
      { kind: 'fix', text: 'Senior bonus deduction (OBBBA) is now included in bracket-fill conversion and withdrawal sizing for taxpayers 65+. The ~$6,000/person deduction was omitted from all three bracket-ceiling calculations: the pre-loop conversion estimate, the final conversion amount, and the withdrawal room formula. This caused under-conversion and under-withdrawal for 65+ filers using bracket-fill strategy.' },
      { kind: 'fix', text: 'Pay-taxes-from-brokerage no longer generates unnecessary capital gains when other income sources already cover part of the tax bill. Previously the engine pulled the full tax burden from the brokerage account even when Social Security, pension, or other income had already absorbed a portion, triggering avoidable LTCG and NIIT. Now only the net shortfall is drawn from brokerage.' },
      { kind: 'fix', text: 'Changing the Roth conversion mode on the Goals page now correctly resets the optimizer result. Previously, switching modes (e.g. from Bracket-Fill to None) could silently retain a stale optimizer flag, causing the old conversion amounts to persist when you next ran a projection.' },
    ],
  },
  {
    version: '1.6.0',
    date: '2026-08-16',
    summary: 'Marginal tax rate on charts, nominal-dollar inputs for conversions and blends, bracket-fill funding gap safeguard, and a more accurate ACA subsidy calculation.',
    changes: [
      { kind: 'feature', text: 'Marginal tax rate now appears as a step-line on the Federal Tax Drag and State Tax Drag charts alongside the existing Effective Rate line. Shows the bracket your next dollar of income falls into, year by year — useful for spotting Roth conversion windows and RMD cliffs.' },
      { kind: 'feature', text: 'Custom Blend and Manual Conversion inputs now respect the Nominal/Real display toggle. When Nominal $ is selected, the Traditional Account Cap, Fixed Conversion Amount, and per-age manual conversion entries show and accept future nominal values; the engine converts them to today\'s dollars using your inflation assumption before running.' },
      { kind: 'feature', text: 'The optimizer now tests a bracket-fill withdrawal strategy with no Roth conversions as an explicit competitor. For plans with large traditional accounts, this catches cases where maximizing withdrawals from tax-deferred accounts beats a conversion-heavy approach that is locally optimal but not globally so.' },
      { kind: 'fix', text: 'ACA subsidies were overstated in plans with Social Security income. ACA MAGI must include non-taxable Social Security (IRS definition), while IRMAA MAGI does not. The engine now uses the correct definition for each calculation, which may modestly reduce projected ACA subsidies for plans relying on SS income.' },
      { kind: 'cosmetic', text: 'The MAGI column is removed from the Projections table. Instead, hovering over the ACA Premium and IRMAA columns shows a tooltip with the MAGI value used for that specific calculation.' },
      { kind: 'fix', text: 'Bracket-fill withdrawal ceiling override: when taxable and Roth accounts are fully depleted and spending cannot be covered within the bracket-fill ceiling, the engine now draws the shortfall from the traditional account even if it exceeds the ceiling. Previously, this gap went unfunded, effectively ending retirement income. When this override fires, a warning banner on the Dashboard and Projections table shows the age range where it occurred so you can adjust your strategy.' },
      { kind: 'fix', text: 'The State Tax Drag chart was blank for plans using a custom flat-rate state tax. The chart now displays correctly and shows both effective and marginal state tax rates.' },
    ],
  },
  {
    version: '1.5.0',
    date: '2026-08-13',
    summary: 'Tax sourcing from brokerage, smarter ACA subsidy optimization, retirement-age shift improvements, and a redesigned Projections table.',
    changes: [
      { kind: 'feature', text: 'Pay taxes from brokerage: a new option on the Strategy page lets you cover your tax bill from your taxable account first, keeping your IRA withdrawals focused on spending. Useful when you want to preserve tax-deferred growth or manage your taxable income more precisely.' },
      { kind: 'feature', text: 'The optimizer now actively hunts for the ACA subsidy sweet spot. If your projected income is above the 400% FPL cliff in the years before Medicare, it tests whether pulling slightly less from your IRA keeps you in the subsidy band — a strategy that can be worth thousands per year but is easy to miss.' },
      { kind: 'feature', text: 'The optimizer now compares deferring all Roth conversions to after age 65 against doing them earlier. This prevents it from settling on a pre-Medicare conversion that looks good in isolation but is worse than waiting until ACA constraints are no longer a factor.' },
      { kind: 'feature', text: 'Retirement-age adjustments — from the optimizer or the What-If slider — now automatically shift any expense streams you pinned to start at retirement. Your plan stays internally consistent without manual cleanup.' },
      { kind: 'feature', text: 'Projections table redesigned: columns are now grouped into Income, Withdrawals, Spending, Taxes, and Balances with color-coded sections. Column headers stay pinned as you scroll in any direction. Qualified and ordinary dividend columns added.' },
      { kind: 'feature', text: 'Monte Carlo and historical sequence tests now run with your What-If Bar settings applied. Previously they always used your saved plan, ignoring any live slider adjustments.' },
      { kind: 'fix', text: 'Early retirement feasibility check improved: the min-retirement-age optimizer now verifies whether you can cover spending from taxable and Roth accounts alone before concluding a given age is infeasible. Some retirement ages that were previously rejected are now correctly accepted.' },
      { kind: 'fix', text: 'Bracket-fill Roth conversions were under-converting in years where your income is below the standard deduction. The full available headroom up to your target bracket is now used correctly.' },
      { kind: 'fix', text: 'The standard deduction shown in the Projections table now includes the senior bonus deduction for taxpayers 65+, matching the actual tax calculation.' },
      { kind: 'fix', text: 'Annual Spending on the Dashboard now shows the correct first year of retirement spending, ignoring any gap years with zero spending before retirement income kicks in.' },
      { kind: 'fix', text: 'Running the optimizer with the Max Sustainable Spending or Min Retirement Age goal now correctly shows the pending Apply-to-Plan banner, consistent with the v1.4.0 behavior for other goals.' },
      { kind: 'cosmetic', text: 'Projections table has four new tax columns: MAGI, Standard Deduction, Senior Bonus Deduction, and Taxable Income — in that order, showing the full deduction waterfall before tax is calculated.' },
      { kind: 'cosmetic', text: 'Dividend yield can now be entered with two decimal places (e.g. 1.75%) instead of one.' },
      { kind: 'cosmetic', text: 'Monte Carlo trials capped at 10,000. The input now enforces this limit when typing.' },
      { kind: 'cosmetic', text: 'Side panels (How-To Guide, Release Notes, Customize sheet) no longer render behind chart content on desktop.' },
    ],
  },
  {
    version: '1.4.0',
    date: '2026-08-10',
    summary: 'OBBBA senior deduction, ACA start age, stable max-spending optimizer, Apply-to-Plan flow, and UX cleanup.',
    changes: [
      { kind: 'feature', text: 'Senior bonus deduction (OBBBA): the engine now applies the $6,000/person above-the-line deduction for taxpayers 65+ for tax years 2025–2028. Phases out at $0.06 per dollar of MAGI above $75K (Single) / $150K (MFJ). Calculated automatically — no user input required.' },
      { kind: 'feature', text: 'ACA enrollment start age: when ACA modeling is on, you can now set the age each person enters the marketplace. Useful when a gap period is covered by COBRA or a spouse\'s employer plan before switching to ACA.' },
      { kind: 'feature', text: 'Apply-to-Plan flow: the optimizer result is now previewed on the Dashboard before being committed. An ⚡ banner shows the result is pending; click Apply to Plan to save it or Discard to abandon it. This lets you compare the projected outcome before overwriting your plan.' },
      { kind: 'feature', text: 'Annual Spending hero stat added to the Dashboard, showing first-retirement-year net spending in today\'s dollars (or nominal, matching the display mode toggle).' },
      { kind: 'feature', text: 'Roth conversion mode controls moved inline on the Inputs page alongside the goal selector — no longer buried in a separate panel. Optimizer decides / None / Bracket-Fill / Fixed Amount / Manual are all visible before running.' },
      { kind: 'fix', text: 'Max-sustainable-spending optimizer now produces consistent results across runs. It seeds from an amortization estimate (the real withdrawal that drains the portfolio to zero by plan-to age), eliminating the run-to-run variance caused by anchoring at 1× current spending.' },
      { kind: 'fix', text: 'Projection and optimizer windows now extend to whichever spouse lives longer. Previously the window was capped at Person A\'s plan-to age, cutting the projection short for couples where Person B is configured to live longer.' },
      { kind: 'fix', text: 'Importing a plan now correctly resets DOB fields for both spouses and clears the optimizer goal selection when the imported plan has no prior optimization result.' },
      { kind: 'fix', text: 'Navigation tabs (Dashboard, Projections, Taxes, Monte Carlo) are now always accessible. The gate that disabled them when inputs changed since the last optimizer run has been removed.' },
      { kind: 'cosmetic', text: 'What-If spending slider now shows absolute dollar amounts instead of a percentage multiplier. Range auto-scales to ±2.5× current expenses; step size is proportional to spending level.' },
      { kind: 'cosmetic', text: 'Income and expense start ages are now clamped to the relevant person\'s retirement age, preventing entries that predate retirement.' },
    ],
  },
  {
    version: '1.3.0',
    date: '2026-08-06',
    summary: 'Dividend/interest yield modeling, per-person spousal RMD rollover, and smarter conversion explainer.',
    changes: [
      { kind: 'feature', text: 'Taxable account dividend and interest yield: enter the yield portion of your taxable return (e.g. 2%) and the qualified-dividend split. Dividends are taxed annually — ordinary dividends at your income rate, qualified dividends at LTCG rates — and the reinvested amount grows your cost basis, reducing future capital gains on withdrawal.' },
      { kind: 'feature', text: 'Spousal IRA rollover and per-person RMDs: when one spouse passes, their traditional IRA balance automatically rolls over to the survivor\'s account. RMDs are now calculated per-person using each individual\'s age and SECURE 2.0 start age, and stop for the deceased spouse immediately.' },
      { kind: 'feature', text: 'Optimizer explainer now quantifies the dollar benefit of your Roth conversion strategy versus doing no conversions at all, with plan-specific reasoning based on traditional account share, RMD exposure, and pension income.' },
      { kind: 'fix', text: 'Social Security benefit amounts in survivor scenarios corrected — inflation adjustment was missing from the SS stream calculation after one spouse\'s death.' },
    ],
  },
  {
    version: '1.2.0',
    date: '2026-08-04',
    summary: 'CPI-linked growth rates, lump-sum inherited accounts, and How-To Guide expansion.',
    changes: [
      { kind: 'feature', text: 'Income and expense growth rate: three modes — Tracks CPI (grows with your plan\'s inflation assumption), CPI ± Adjust (inflation plus a fixed offset), and Fixed Rate (locked percentage independent of CPI).' },
      { kind: 'feature', text: 'Four new lump-sum account types: Inherited IRA, Inherited Roth IRA, Inherited Taxable, and Joint/Revocable Trust.' },
      { kind: 'cosmetic', text: 'How-To Guide expanded: growth rate mode comparison table for income and expenses, updated income stream examples reflecting CPI modes, updated lump-sum section covering all four new account types.' },
    ],
  },
  {
    version: '1.1.0',
    date: '2026-08-02',
    summary: 'Lump-sum events, min-retirement-age optimizer, per-stream state tax, and accuracy fixes.',
    changes: [
      { kind: 'feature', text: 'Lump-sum events: schedule one-time deposits or withdrawals (inheritance, home sale, bonus, tuition) at any future age from the Portfolio page.' },
      { kind: 'feature', text: 'Per-stream state taxable %: override the taxable fraction for each income stream when using a custom flat-rate state tax.' },
      { kind: 'feature', text: 'Min-retirement-age optimizer now searches below age 55, applying penalty-free asset boundary logic to determine feasibility.' },
      { kind: 'feature', text: 'RMD start age derived from date of birth per SECURE Act / SECURE 2.0 thresholds (age 73 or 75 depending on birth year).' },
      { kind: 'fix', text: 'Surviving spouse now files Single in the year following death (not after an incorrect 2-year grace period).' },
      { kind: 'fix', text: 'Configurable bracket-fill withdrawal ceiling; Roth conversion gate corrected; stale 2025 federal tax constants removed.' },
      { kind: 'fix', text: 'Conversion bracket ceiling cap no longer incorrectly applied when withdrawal strategy is not bracket-fill.' },
      { kind: 'fix', text: 'Min-retirement-age search floored at the person\'s current age — the optimizer no longer suggests retiring in the past.' },
      { kind: 'fix', text: 'Re-optimize banner clears correctly after applying a saved plan (plan key stored on apply).' },
      { kind: 'fix', text: 'Input UX: default return rate normalized on load; label and spacing cleanup across input pages.' },
    ],
  },
  {
    version: '1.0.0',
    date: '2026-07-30',
    summary: 'First public release.',
    changes: [
      { kind: 'feature', text: 'ACA marketplace premium and APTC subsidy shown as a distinct cash-flow line in charts and projections table.' },
      { kind: 'feature', text: 'Custom flat-rate state tax option for states not individually modeled.' },
      { kind: 'feature', text: 'Historical sequence analysis (cFIREsim-style) — stress-tests the plan against every rolling historical window since 1928.' },
      { kind: 'feature', text: 'Monte Carlo simulation with historical block-bootstrap, stochastic inflation, and stress-scenario detail modal.' },
      { kind: 'feature', text: 'Semi-retirement phase: staggered two-person retirement with different income stop dates.' },
      { kind: 'feature', text: 'Phase 1 accuracy: ACA subsidy math, Social Security provisional income taxation (50%/85% tiers), IRMAA Medicare lookback, and LTCG stacking against ordinary income.' },
      { kind: 'feature', text: 'What-If bar: live overlay sliders for retirement age, return rate, inflation, and spending multiplier without touching the saved plan.' },
      { kind: 'feature', text: 'Roth conversion modes: off, manual fixed amount, auto-window, and bracket-fill to top of a selected bracket.' },
      { kind: 'feature', text: 'Five withdrawal-ordering presets (tax-first, Roth-first, trad-first, proportional, bracket-fill) plus custom age-window blend policies.' },
      { kind: 'feature', text: 'Optimizer: multi-phase coordinate descent over withdrawal splits and Roth conversion amounts, evaluating up to 5,000 projections to maximize inflation-adjusted longevity.' },
      { kind: 'feature', text: 'Post-retirement return slider; 2026 federal tax brackets; filing-status-aware IRMAA tiers.' },
      { kind: 'feature', text: 'Scenario comparison: save and compare up to N named what-if scenarios side by side on the Dashboard.' },
      { kind: 'fix', text: 'DOB year validation prevents silent optimizer crash on implausible birth years.' },
      { kind: 'fix', text: 'Optimizer errors now surface in the UI instead of silently swallowing the exception.' },
      { kind: 'fix', text: 'IL state tax calculation corrected (three missing components restored).' },
      { kind: 'fix', text: 'Custom state tax rate now initializes to 5% instead of 0% when first selected.' },
      { kind: 'cosmetic', text: 'Mobile-first responsive layout with bottom tab bar and sheet-style modals.' },
      { kind: 'cosmetic', text: 'Clarity design system: consistent typography, spacing, and color tokens across all pages.' },
      { kind: 'cosmetic', text: 'Inputs consolidated into a single tabbed page; inflation moved to its own section; growth-rate labels renamed to Expected Returns.' },
    ],
  },
];
