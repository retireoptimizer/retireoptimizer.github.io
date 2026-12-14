import { describe, it, expect } from 'vitest';
import { attributeConversionNotes, buildYearDecisions, tidyYearNotes, type YearDecision, type YearDecisionContext } from './yearDecisions';
import { fmtUSD } from '../../lib/format';

const base: YearDecisionContext = {
  year: 2040,
  ageA: 68,
  conv: 0,
  convPolicyZero: false,
  headroomNominal: 52_000,
  maxConv: 600_000,
  ceilForConv: 206_700,
  baseOrdIncome: 154_700,
  tradBalance: 600_000,
  wdTax: 39_900,
  wdTrd: 0,
  wdRth: 0,
  gap: 71_300,
  rmdTaxable: 0,
  bracketOverridden: false,
  spill: undefined,
  spillWindow: undefined,
  isActiveBracketfill: false,
  bracketfillRoom: 0,
};

describe('buildYearDecisions', () => {
  describe('conv-bracket-headroom', () => {
    it('fires and is binding when headroomNominal <= maxConv', () => {
      const ctx: YearDecisionContext = { ...base, conv: 52_000, headroomNominal: 52_000, maxConv: 600_000 };
      const notes = buildYearDecisions(ctx);
      const n = notes.find(x => x.code === 'conv-bracket-headroom');
      expect(n).toBeDefined();
      expect(n!.binding).toBe(true);
      expect(n!.severity).toBe('info');
    });

    it('binding flips at headroomNominal === maxConv (boundary: headroom IS maxConv → bracket binds)', () => {
      const ctx: YearDecisionContext = { ...base, conv: 40_000, headroomNominal: 40_000, maxConv: 40_000 };
      const notes = buildYearDecisions(ctx);
      expect(notes.find(x => x.code === 'conv-bracket-headroom')?.binding).toBe(true);
      expect(notes.find(x => x.code === 'conv-trad-cap')).toBeUndefined();
    });

    it('text contains all amounts fmtUSD-formatted', () => {
      const ctx: YearDecisionContext = { ...base, conv: 52_000, headroomNominal: 52_000, maxConv: 600_000 };
      const { text } = buildYearDecisions(ctx).find(x => x.code === 'conv-bracket-headroom')!;
      expect(text).toContain(fmtUSD(52_000));
      expect(text).toContain(fmtUSD(206_700));
      expect(text).toContain(fmtUSD(154_700));
    });
  });

  describe('zero headroom (audit 2026-12-04)', () => {
    it('$0 of room is never "the full available headroom"', () => {
      const notes = buildYearDecisions({ ...base, conv: 81_159, headroomNominal: 0, convOptimizerSet: true });
      expect(notes.find(x => x.code === 'conv-bracket-headroom')).toBeUndefined();
      expect(notes.find(x => x.code === 'conv-optimizer-policy')).toBeDefined();
    });

    it('a mode-set amount short of the ceiling and the balance names the setting, not the balance', () => {
      const notes = buildYearDecisions({ ...base, conv: 20_000, headroomNominal: 0, maxConv: 600_000 });
      expect(notes.find(x => x.code === 'conv-trad-cap')).toBeUndefined();
      expect(notes.find(x => x.code === 'conv-mode-amount')?.text).toContain(fmtUSD(20_000));
    });
  });

  describe('conv-trad-cap', () => {
    it('fires and is binding when headroomNominal > maxConv', () => {
      const ctx: YearDecisionContext = { ...base, conv: 30_000, headroomNominal: 80_000, maxConv: 30_000 };
      const notes = buildYearDecisions(ctx);
      const n = notes.find(x => x.code === 'conv-trad-cap');
      expect(n).toBeDefined();
      expect(n!.binding).toBe(true);
    });

    it('conv-bracket-headroom is absent when conv-trad-cap fires', () => {
      const ctx: YearDecisionContext = { ...base, conv: 30_000, headroomNominal: 80_000, maxConv: 30_000 };
      expect(buildYearDecisions(ctx).find(x => x.code === 'conv-bracket-headroom')).toBeUndefined();
    });

    it('text contains fmtUSD amounts', () => {
      const ctx: YearDecisionContext = { ...base, conv: 30_000, headroomNominal: 80_000, maxConv: 30_000 };
      const { text } = buildYearDecisions(ctx).find(x => x.code === 'conv-trad-cap')!;
      expect(text).toContain(fmtUSD(80_000));
      expect(text).toContain(fmtUSD(30_000));
    });
  });

  describe('conv-policy-zero', () => {
    it('fires when convPolicyZero=true and conv=0', () => {
      const ctx: YearDecisionContext = { ...base, conv: 0, convPolicyZero: true };
      const notes = buildYearDecisions(ctx);
      const n = notes.find(x => x.code === 'conv-policy-zero');
      expect(n).toBeDefined();
      expect(n!.binding).toBe(true);
    });

    it('does not fire when conv>1 (conversion actually happened)', () => {
      const ctx: YearDecisionContext = { ...base, conv: 10_000, convPolicyZero: true };
      expect(buildYearDecisions(ctx).find(x => x.code === 'conv-policy-zero')).toBeUndefined();
    });
  });

  describe('conv-with-trad-wd', () => {
    it('fires (non-binding) when conv>1 and wdTrd>1', () => {
      const ctx: YearDecisionContext = { ...base, conv: 52_000, wdTrd: 31_400 };
      const notes = buildYearDecisions(ctx);
      const n = notes.find(x => x.code === 'conv-with-trad-wd');
      expect(n).toBeDefined();
      expect(n!.binding).toBe(false);
    });

    it('does not fire when wdTrd=0', () => {
      const ctx: YearDecisionContext = { ...base, conv: 52_000, wdTrd: 0 };
      expect(buildYearDecisions(ctx).find(x => x.code === 'conv-with-trad-wd')).toBeUndefined();
    });

    it('text contains all relevant amounts', () => {
      const ctx: YearDecisionContext = { ...base, conv: 52_000, wdTrd: 31_400, wdTax: 39_900, gap: 71_300 };
      const { text } = buildYearDecisions(ctx).find(x => x.code === 'conv-with-trad-wd')!;
      expect(text).toContain(fmtUSD(52_000));
      expect(text).toContain(fmtUSD(71_300));
      expect(text).toContain(fmtUSD(39_900));
      expect(text).toContain(fmtUSD(31_400));
    });
  });

  describe('conv-during-rmd', () => {
    it('fires (non-binding) when conv>1 and rmdTaxable>1', () => {
      const ctx: YearDecisionContext = { ...base, conv: 18_300, rmdTaxable: 48_100, headroomNominal: 18_300 };
      const notes = buildYearDecisions(ctx);
      const n = notes.find(x => x.code === 'conv-during-rmd');
      expect(n).toBeDefined();
      expect(n!.binding).toBe(false);
    });

    it('text contains RMD and conversion amounts', () => {
      const ctx: YearDecisionContext = { ...base, conv: 18_300, rmdTaxable: 48_100, headroomNominal: 18_300, gap: 92_000 };
      const { text } = buildYearDecisions(ctx).find(x => x.code === 'conv-during-rmd')!;
      expect(text).toContain(fmtUSD(48_100));
      expect(text).toContain(fmtUSD(18_300));
      expect(text).toContain(fmtUSD(92_000));
    });
  });

  describe('qcd-rmd', () => {
    it('fires (non-binding, info) when a QCD was paid, and explains the RMD split', () => {
      const ctx: YearDecisionContext = { ...base, qcd: 25_000, qcdBeyondRmd: 0, rmdGross: 38_200, rmdTaxable: 13_200 };
      const n = buildYearDecisions(ctx).find(x => x.code === 'qcd-rmd')!;
      expect(n).toBeDefined();
      expect(n.binding).toBe(false);
      expect(n.severity).toBe('info');
      expect(n.text).toContain(fmtUSD(25_000));
      expect(n.text).toContain(fmtUSD(38_200));
      expect(n.text).toContain(fmtUSD(13_200));
    });

    it('says no withdrawal was required when the QCD is entirely beyond the RMD', () => {
      const ctx: YearDecisionContext = { ...base, qcd: 20_000, qcdBeyondRmd: 20_000, rmdGross: 0, rmdTaxable: 0 };
      const n = buildYearDecisions(ctx).find(x => x.code === 'qcd-rmd')!;
      expect(n.text).toContain('No withdrawal was required yet');
    });

    it('mentions the amount beyond the requirement when there is one', () => {
      const ctx: YearDecisionContext = { ...base, qcd: 50_000, qcdBeyondRmd: 20_000, rmdGross: 30_000, rmdTaxable: 0 };
      expect(buildYearDecisions(ctx).find(x => x.code === 'qcd-rmd')!.text).toContain(`a further ${fmtUSD(20_000)}`);
    });

    it('does not fire without a QCD', () => {
      expect(buildYearDecisions(base).some(x => x.code === 'qcd-rmd')).toBe(false);
    });
  });

  describe('wd-policy-spill', () => {
    it('fires (binding, caution) on no-window spill', () => {
      const ctx: YearDecisionContext = {
        ...base,
        spill: { kind: 'no-window', amount: 21_800 },
        spillWindow: undefined,
        gap: 64_000,
        wdTax: 7_680, wdTrd: 45_440, wdRth: 10_880,
      };
      const n = buildYearDecisions(ctx).find(x => x.code === 'wd-policy-spill');
      expect(n).toBeDefined();
      expect(n!.binding).toBe(true);
      expect(n!.severity).toBe('caution');
      expect(n!.text).toContain('not covered by any window');
      expect(n!.text).toContain(fmtUSD(21_800));
      expect(n!.text).toContain(fmtUSD(64_000));
    });

    it('fires on trad-cap spill with tradCap in text', () => {
      const ctx: YearDecisionContext = {
        ...base,
        spill: { kind: 'trad-cap', amount: 15_000, tradCap: 10_000 },
        spillWindow: { pctTaxable: 0, pctTraditional: 1, pctRoth: 0 },
        gap: 50_000,
        wdTax: 0, wdTrd: 10_000, wdRth: 40_000,
      };
      const { text } = buildYearDecisions(ctx).find(x => x.code === 'wd-policy-spill')!;
      expect(text).toContain(fmtUSD(10_000));
    });

    it('fires on pct-unhonorable spill', () => {
      const ctx: YearDecisionContext = {
        ...base,
        spill: { kind: 'pct-unhonorable', amount: 10_000 },
        spillWindow: { pctTaxable: 0.4, pctTraditional: 0.6, pctRoth: 0 },
        gap: 50_000,
        wdTax: 20_000, wdTrd: 30_000, wdRth: 0,
      };
      const { text } = buildYearDecisions(ctx).find(x => x.code === 'wd-policy-spill')!;
      expect(text).toContain('too small');
    });

    it('does not fire when spill amount <= 0.01', () => {
      const ctx: YearDecisionContext = { ...base, spill: { kind: 'no-window', amount: 0.005 } };
      expect(buildYearDecisions(ctx).find(x => x.code === 'wd-policy-spill')).toBeUndefined();
    });
  });

  describe('wd-bracket-override', () => {
    it('fires (binding, caution) when bracketOverridden=true and no spill', () => {
      const ctx: YearDecisionContext = {
        ...base,
        bracketOverridden: true,
        gap: 150_000, wdTrd: 80_000, wdTax: 40_000, wdRth: 30_000,
      };
      const n = buildYearDecisions(ctx).find(x => x.code === 'wd-bracket-override');
      expect(n).toBeDefined();
      expect(n!.binding).toBe(true);
      expect(n!.severity).toBe('caution');
      expect(n!.text).toContain(fmtUSD(80_000));
    });

    it('spill takes priority over bracketOverridden', () => {
      const ctx: YearDecisionContext = {
        ...base,
        bracketOverridden: true,
        spill: { kind: 'no-window', amount: 5_000 },
        gap: 50_000, wdTax: 50_000,
      };
      const notes = buildYearDecisions(ctx);
      expect(notes.find(x => x.code === 'wd-policy-spill')).toBeDefined();
      expect(notes.find(x => x.code === 'wd-bracket-override')).toBeUndefined();
    });
  });

  describe('wd-bracketfill-room', () => {
    it('fires (non-binding, info) when isActiveBracketfill and bracketfillRoom>1', () => {
      const ctx: YearDecisionContext = { ...base, isActiveBracketfill: true, bracketfillRoom: 20_000 };
      const n = buildYearDecisions(ctx).find(x => x.code === 'wd-bracketfill-room');
      expect(n).toBeDefined();
      expect(n!.binding).toBe(false);
      expect(n!.text).toContain(fmtUSD(20_000));
    });

    it('does not fire when bracketfillRoom <= 1', () => {
      const ctx: YearDecisionContext = { ...base, isActiveBracketfill: true, bracketfillRoom: 0.5 };
      expect(buildYearDecisions(ctx).find(x => x.code === 'wd-bracketfill-room')).toBeUndefined();
    });
  });

  describe('no spurious notes on clean year', () => {
    it('returns empty array when nothing is notable', () => {
      expect(buildYearDecisions(base)).toHaveLength(0);
    });
  });

  describe('amounts field contains values rendered in text', () => {
    it('conv-bracket-headroom amounts match text', () => {
      const ctx: YearDecisionContext = { ...base, conv: 52_000, headroomNominal: 52_000, maxConv: 600_000 };
      const n = buildYearDecisions(ctx).find(x => x.code === 'conv-bracket-headroom')!;
      for (const v of Object.values(n.amounts ?? {})) {
        if (v > 0) expect(n.text).toContain(fmtUSD(v));
      }
    });

    it('conv-during-rmd amounts match text', () => {
      const ctx: YearDecisionContext = { ...base, conv: 18_300, rmdTaxable: 48_100, headroomNominal: 18_300, gap: 92_000 };
      const n = buildYearDecisions(ctx).find(x => x.code === 'conv-during-rmd')!;
      for (const v of Object.values(n.amounts ?? {})) {
        if (v > 0) expect(n.text).toContain(fmtUSD(v));
      }
    });
  });
});

describe('attributeConversionNotes (F10: who set the conversion)', () => {
  const zero = buildYearDecisions({ ...base, conv: 0, convPolicyZero: true });
  const partial = buildYearDecisions({ ...base, conv: 20_000, convOptimizerSet: true });

  it('the builder names no source', () => {
    for (const n of [...zero, ...partial]) expect(n.text).not.toMatch(/optimizer|manual schedule/i);
  });

  it('optimizer: a zero is the optimizer\'s choice, not a manual schedule', () => {
    const [n] = attributeConversionNotes(zero, 'optimizer').filter((x) => x.code === 'conv-policy-zero');
    expect(n.text).toContain('The optimizer chose zero');
    expect(n.text).not.toMatch(/schedule sets/);
    const [p] = attributeConversionNotes(partial, 'optimizer').filter((x) => x.code === 'conv-optimizer-policy');
    expect(p.text).toContain(`the optimizer set this year's conversion to ${fmtUSD(20_000)}`);
    expect(p.text).toContain(fmtUSD(32_000));
  });

  it('manual: the user\'s schedule, with no optimizer reasoning', () => {
    const [n] = attributeConversionNotes(zero, 'manual').filter((x) => x.code === 'conv-policy-zero');
    expect(n.text).toContain('Your schedule sets the conversion amount to zero');
    const [p] = attributeConversionNotes(partial, 'manual').filter((x) => x.code === 'conv-optimizer-policy');
    expect(p.text).toContain('your schedule set');
    expect(p.text).not.toMatch(/optimizer/i);
  });

  it('absent source leaves the notes unchanged; other notes untouched', () => {
    expect(attributeConversionNotes(zero, undefined)).toBe(zero);
    const other = buildYearDecisions({ ...base, conv: 52_000 });
    expect(attributeConversionNotes(other, 'optimizer')).toEqual(other);
  });
});

describe('attributeConversionNotes: withdrawal spill on an optimizer result', () => {
  // The reported year: the window stores 71/29/0, taxable ran low, the draw came out 52/48/0.
  const spillAt74: YearDecisionContext = {
    ...base, ageA: 74, gap: 50_000, wdTax: 26_000, wdTrd: 24_000, wdRth: 0,
    spill: { kind: 'pct-unhonorable', amount: 9_243 },
    spillWindow: { pctTaxable: 0.71, pctTraditional: 0.29, pctRoth: 0 },
  };
  const spillOf = (notes: ReturnType<typeof buildYearDecisions>) => notes.find((x) => x.code === 'wd-policy-spill')!;

  it('optimizer: says which account ran low and what was drawn, with no window shares', () => {
    const n = spillOf(attributeConversionNotes(buildYearDecisions(spillAt74), 'optimizer'));
    expect(n.text).toBe(`Age 74 — taxable ran low, so the ${fmtUSD(50_000)} needed came from taxable (${fmtUSD(26_000)}) and pre-tax (${fmtUSD(24_000)}).`);
    expect(n.text).not.toMatch(/%|window|honored/);
    expect(n.severity).toBe('info');
  });

  it('manual: the user\'s own split keeps the window explanation', () => {
    const n = spillOf(attributeConversionNotes(buildYearDecisions(spillAt74), 'manual'));
    expect(n.text).toContain('71% taxable / 29% pre-tax / 0% Roth');
    expect(n.severity).toBe('caution');
  });

  it('optimizer: a pre-tax cap is stated as the plan\'s limit', () => {
    const ctx: YearDecisionContext = { ...spillAt74, wdTax: 40_000, wdTrd: 10_000, spill: { kind: 'trad-cap', amount: 5_000, tradCap: 10_000 } };
    const n = spillOf(attributeConversionNotes(buildYearDecisions(ctx), 'optimizer'));
    expect(n.text).toContain(`limits pre-tax withdrawals to ${fmtUSD(10_000)}`);
    expect(n.text).not.toMatch(/%|window|honored/);
  });

  it('optimizer: accounts running out stays a caution', () => {
    const ctx: YearDecisionContext = { ...spillAt74, wdTax: 30_000, wdTrd: 12_000, spill: { kind: 'balance-exhausted', amount: 8_000 } };
    const n = spillOf(attributeConversionNotes(buildYearDecisions(ctx), 'optimizer'));
    expect(n.severity).toBe('caution');
    expect(n.text).toContain(`${fmtUSD(8_000)} of the ${fmtUSD(50_000)} needed could not be withdrawn`);
  });

  it('optimizer: says empty when nothing came from the account', () => {
    const ctx: YearDecisionContext = { ...spillAt74, wdTax: 0, wdTrd: 50_000 };
    expect(spillOf(attributeConversionNotes(buildYearDecisions(ctx), 'optimizer')).text)
      .toBe(`Age 74 — taxable was empty, so the ${fmtUSD(50_000)} needed came from pre-tax (${fmtUSD(50_000)}).`);
  });

  it('optimizer: a following year with the same accounts short adds no note; a change does', () => {
    const at = (ageA: number, wdTax: number, wdTrd: number, wdRth: number) =>
      buildYearDecisions({ ...spillAt74, ageA, wdTax, wdTrd, wdRth, spillWindow: { pctTaxable: 0.5, pctTraditional: 0.5, pctRoth: 0 } });
    const notes = attributeConversionNotes([...at(77, 0, 40_000, 10_000), ...at(78, 0, 40_000, 10_000), ...at(79, 0, 0, 50_000)], 'optimizer');
    expect(notes.filter((x) => x.code === 'wd-policy-spill').map((x) => x.ageA)).toEqual([77, 79]);
  });

  it('optimizer: a year before the first window gets no note', () => {
    const ctx: YearDecisionContext = { ...spillAt74, spill: { kind: 'no-window', amount: 50_000 }, spillWindow: undefined };
    expect(attributeConversionNotes(buildYearDecisions(ctx), 'optimizer').some((x) => x.code === 'wd-policy-spill')).toBe(false);
  });
});

describe('tidyYearNotes (Why column)', () => {
  const note = (ageA: number, code: YearDecision['code'], severity: YearDecision['severity'] = 'info', binding = false): YearDecision =>
    ({ year: ageA - 59, ageA, code, severity, binding, text: `${code} at ${ageA}.` });

  it('a pattern callout shows once per run of years and names where the run ends', () => {
    const notes = [70, 71, 72, 75, 76, 80].map((a) => note(a, 'conv-with-trad-wd'));
    expect(tidyYearNotes(notes).map((n) => n.text)).toEqual([
      'conv-with-trad-wd at 70. The same applies through age 72.',
      'conv-with-trad-wd at 75. The same applies through age 76.',
      'conv-with-trad-wd at 80.',
    ]);
  });

  it('runs are tracked per code; year-specific notes are never collapsed', () => {
    const notes = [70, 71].flatMap((a) => [note(a, 'conv-optimizer-policy', 'info', true), note(a, 'conv-during-rmd'), note(a, 'conv-with-trad-wd')]);
    const out = tidyYearNotes(notes);
    expect(out.filter((n) => n.code === 'conv-optimizer-policy').map((n) => n.ageA)).toEqual([70, 71]);
    expect(out.filter((n) => n.code === 'conv-during-rmd').map((n) => n.ageA)).toEqual([70]);
    expect(out.filter((n) => n.code === 'conv-with-trad-wd').map((n) => n.ageA)).toEqual([70]);
  });

  it('within a year: warnings, then cautions, then binding notes first; years keep their order', () => {
    const notes = [note(70, 'conv-with-trad-wd'), note(70, 'conv-bracket-headroom', 'info', true), note(70, 'wd-policy-spill', 'caution', true), note(71, 'irmaa-tier', 'warning')];
    expect(tidyYearNotes(notes).map((n) => n.code)).toEqual(['wd-policy-spill', 'conv-bracket-headroom', 'conv-with-trad-wd', 'irmaa-tier']);
  });
});
