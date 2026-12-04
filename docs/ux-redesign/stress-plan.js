// Stress-test plan for the /lab redesign: a couple with every feature in use.
// Run with the dev server up (pnpm dev), on http://localhost:5173/#/lab, pasted into the browser console.
// It OVERWRITES the saved plan in that browser (Reset in the app restores the default plan).
(async () => {
  const m = await import('/src/store/usePlanStore.ts');
  const st = m.usePlanStore.getState();
  st.setPersonA({ name: 'Maya', dob: '1972-04-12', retirementAge: 62, planThroughAge: 95 });
  if (!m.usePlanStore.getState().plan.personB) st.addPersonB();
  st.setPersonB({ name: 'Dev', dob: '1975-09-03', retirementAge: 60, planThroughAge: 93 });
  st.setState('IL');
  st.setAssumptions({ modelACA: true, acaBenchmarkPremium: 9800, acaHouseholdSize: 2, taxableDivYield: 0.018, taxableExemptYield: 0.004, taxAdjLtcgRate: 0.15 });
  st.setPersonAPortfolio({ taxable: 420000, taxableBasis: 260000, traditional: 1350000, roth: 180000, annualContribution: 31000, hsa: 62000, hsaContribution: 8550, hsaCoverage: 'family', hsaReceipts: 14000 });
  st.setPersonBPortfolio({ taxable: 90000, taxableBasis: 70000, traditional: 540000, roth: 95000, annualContribution: 24000, rothBasis: 60000 });
  st.setIncomeStreams([
    { id: 'ss-a', description: 'Social Security', whose: 'A', type: 'SS', startAge: 68, end: { mode: 'lastSurvivor' }, survivorPct: 0, annualAmount: 41000, growthPct: { mode: 'cpi' }, taxablePct: 1, stateTaxablePct: 1 },
    { id: 'ss-b', description: 'Social Security', whose: 'B', type: 'SS', startAge: 67, end: { mode: 'lastSurvivor' }, survivorPct: 0, annualAmount: 24000, growthPct: { mode: 'cpi' }, taxablePct: 1, stateTaxablePct: 1 },
    { id: 'pen-b', description: 'State teachers pension', whose: 'B', type: 'Pension', startAge: 60, end: { mode: 'life' }, survivorPct: 0.5, annualAmount: 28000, growthPct: { mode: 'fixed', rate: 0.02 }, taxablePct: 1, stateTaxablePct: 1 },
    { id: 'ann-a', description: 'SPIA annuity', whose: 'A', type: 'Annuity', startAge: 70, end: { mode: 'years', n: 15 }, survivorPct: 0, annualAmount: 12000, growthPct: { mode: 'fixed', rate: 0 }, taxablePct: 0.7, stateTaxablePct: 1 },
    { id: 'rent', description: 'Rental condo', whose: 'Household', type: 'Other', startAge: 62, end: { mode: 'age', age: 80 }, survivorPct: 1, annualAmount: 18000, growthPct: { mode: 'offset', delta: -0.005 }, taxablePct: 1, stateTaxablePct: 1 },
  ]);
  st.setExpenseStreams([
    { id: 'core', description: 'Core household', whose: 'Household', startAge: 62, end: { mode: 'lastSurvivor' }, survivorPct: 0.75, annualAmount: 96000, inflationPct: { mode: 'cpi' } },
    { id: 'hc', description: 'Health insurance', whose: 'Household', startAge: 62, end: { mode: 'age', age: 95 }, survivorPct: 0.6, annualAmount: 14000, inflationPct: { mode: 'offset', delta: 0.03 }, category: 'medical' },
    { id: 'travel', description: 'Travel', whose: 'Household', startAge: 62, end: { mode: 'age', age: 80 }, survivorPct: 0.5, annualAmount: 22000, inflationPct: { mode: 'cpi' } },
    { id: 'mort', description: 'Mortgage', whose: 'Household', startAge: 62, end: { mode: 'age', age: 70 }, survivorPct: 1, annualAmount: 26000, inflationPct: { mode: 'fixed', rate: 0 }, fixedAmount: true },
    { id: 'give', description: 'Giving', whose: 'Household', startAge: 62, end: { mode: 'lastSurvivor' }, survivorPct: 1, annualAmount: 8000, inflationPct: { mode: 'cpi' }, category: 'charitable' },
  ]);
  for (const e of m.usePlanStore.getState().plan.lumpSumEvents ?? []) st.removeLumpSumEvent(e.id);
  st.addLumpSumEvent({ id: 'inh', description: 'Inherited IRA', whose: 'A', bucket: 'inheritedPreTaxIRA', age: 57, amount: 310000, ownerStartedRmds: true });
  st.addLumpSumEvent({ id: 'home', description: 'Downsize home', whose: 'Household', bucket: 'taxable', age: 72, amount: 350000 });
  st.setTipsLadder({ rungs: [2034, 2035, 2036, 2037, 2038, 2039].map((y, i) => ({ id: 'r' + i, maturityYear: y, adjustedPrincipal: 38000, couponRate: 0.0125, account: 'traditional', whose: 'A' })), balancesIncludeLadder: true });
  return 'stress plan loaded';
})();
