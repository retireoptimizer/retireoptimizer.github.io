import { create } from 'zustand';
import type { Plan, Assumptions } from '../schemas/plan';
import { hasLockedExpense, scaleToTotal } from '../engine/fixedExpenses';

/** The fact fields what-if touches; satisfied by both the saved plan and the engine plan. */
export type WhatIfTarget = Pick<Plan, 'personA' | 'personB' | 'expenseStreams'> & {
  assumptions: Pick<Assumptions, 'taxableReturn' | 'tradReturn' | 'rothReturn' | 'inflation'> & { hsaReturn?: number };
};

/** Ephemeral overrides to overlay on the saved plan for "what-if" exploration.
 *  These do NOT persist and never mutate the underlying plan — they exist only
 *  in memory and reset on page reload. The Plan returned by `applyOverrides`
 *  is a shallow-copied projection input. */
export interface WhatIfOverrides {
  retirementAgeA?: number;    // overrides plan.personA.retirementAge
  retirementAgeB?: number;    // overrides plan.personB.retirementAge (ignored if no person B)
  returnRateDelta?: number;   // added to each bucket's persisted return rate (e.g. +0.01 = +1pp)
  inflation?: number;         // overrides plan.assumptions.inflation
  spendingDollars?: number;   // target total annual spending in today's dollars
}

interface WhatIfState {
  active: boolean;             // when false, overrides are ignored
  overrides: WhatIfOverrides;
  setActive: (v: boolean) => void;
  setOverride: <K extends keyof WhatIfOverrides>(key: K, value: WhatIfOverrides[K]) => void;
  reset: () => void;
}

export const useWhatIfStore = create<WhatIfState>()((set) => ({
  active: false,
  overrides: {},
  setActive: (active) => set({ active }),
  setOverride: (key, value) => set((s) => ({
    overrides: { ...s.overrides, [key]: value },
    // First override flip activates the bar implicitly.
    active: s.active || value !== undefined,
  })),
  reset: () => set({ active: false, overrides: {} }),
}));

/** Apply the active what-if overrides to a plan and return a derived plan suitable
 *  for `runProjection`. Returns the input plan unchanged when no overrides are active. */
export function applyWhatIf<T extends WhatIfTarget>(plan: T, w: WhatIfState): T {
  if (!w.active) return plan;
  const o = w.overrides;
  const baseExpenses = plan.expenseStreams;
  const baseSum = baseExpenses.reduce((s, e) => s + e.annualAmount, 0);
  const hasSpending = o.spendingDollars !== undefined && baseSum > 0;
  const hasAny = o.retirementAgeA !== undefined || o.retirementAgeB !== undefined || o.returnRateDelta !== undefined || o.inflation !== undefined || hasSpending;
  if (!hasAny) return plan;

  let next: T = plan;
  if (o.retirementAgeA !== undefined) {
    const oldAge = plan.personA.retirementAge;
    const newAge = o.retirementAgeA;
    if (next.personB) {
      const birthYearA = parseInt(next.personA.dob.slice(0, 4));
      const birthYearB = parseInt(next.personB.dob.slice(0, 4));
      const ageDiff = birthYearB - birthYearA;
      const ageA_when_B_retires = next.personB.retirementAge + ageDiff;
      const oldFirstRetireA = Math.min(oldAge, ageA_when_B_retires);
      const newFirstRetireA = Math.min(newAge, ageA_when_B_retires);
      next = {
        ...next,
        personA: { ...next.personA, retirementAge: newAge },
        expenseStreams: next.expenseStreams.map((s) => {
          if (s.whose === 'A' && s.startAge === oldAge) return { ...s, startAge: newAge };
          if (s.whose === 'Household' && s.startAge === oldFirstRetireA) return { ...s, startAge: newFirstRetireA };
          return s;
        }),
      };
    } else {
      next = {
        ...next,
        personA: { ...next.personA, retirementAge: newAge },
        expenseStreams: next.expenseStreams.map((s) =>
          s.startAge === oldAge ? { ...s, startAge: newAge } : s
        ),
      };
    }
  }
  if (o.retirementAgeB !== undefined && next.personB) {
    const oldAge = plan.personB!.retirementAge;
    const newAge = o.retirementAgeB;
    const birthYearA = parseInt(next.personA.dob.slice(0, 4));
    const birthYearB = parseInt(next.personB.dob.slice(0, 4));
    const ageDiff = birthYearB - birthYearA;
    const ageA_when_oldB_retires = oldAge + ageDiff;
    const ageA_when_newB_retires = newAge + ageDiff;
    const ageA_retires = next.personA.retirementAge;
    const oldFirstRetireA = Math.min(ageA_retires, ageA_when_oldB_retires);
    const newFirstRetireA = Math.min(ageA_retires, ageA_when_newB_retires);
    next = {
      ...next,
      personB: { ...next.personB, retirementAge: newAge },
      expenseStreams: next.expenseStreams.map((s) => {
        if (s.whose === 'B' && s.startAge === oldAge) return { ...s, startAge: newAge };
        if (s.whose === 'Household' && s.startAge === oldFirstRetireA) return { ...s, startAge: newFirstRetireA };
        return s;
      }),
    };
  }
  if (o.returnRateDelta !== undefined || o.inflation !== undefined) {
    const d = o.returnRateDelta ?? 0;
    next = {
      ...next,
      assumptions: {
        ...next.assumptions,
        taxableReturn: next.assumptions.taxableReturn + d,
        tradReturn: next.assumptions.tradReturn + d,
        rothReturn: next.assumptions.rothReturn + d,
        // An explicit HSA rate moves with the others; when absent it already follows the pre-tax rate.
        ...(next.assumptions.hsaReturn !== undefined ? { hsaReturn: next.assumptions.hsaReturn + d } : {}),
        inflation: o.inflation ?? next.assumptions.inflation,
      },
    };
  }
  if (hasSpending) {
    // Scale base expenses proportionally so their relative sizes are preserved (locked rows keep theirs).
    // baseSum is always > 0 here (checked above in hasSpending guard).
    next = {
      ...next,
      expenseStreams: hasLockedExpense(baseExpenses)
        ? scaleToTotal(baseExpenses, o.spendingDollars!)
        : baseExpenses.map((s) => ({
          ...s,
          annualAmount: s.annualAmount * o.spendingDollars! / baseSum,
        })),
    };
  }
  return next;
}
