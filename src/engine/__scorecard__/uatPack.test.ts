import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { importPlanFromJSON } from '../../storage/exportImport';
import { optimizerView } from '../strategy/savedPlan';
import { optimizerKey } from '../strategy/optimizerInput';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from './scenarios';
import { PERSONAS, UAT_DIR, personaJSON, personaPlan, uatFile } from './uatPack';

/** UAT pack checks (fast tier, no optimizer): every uat/*.json is a persona file, matches the
 *  generator, imports through the app's Import and gives the optimizer the persona's plan.
 *  Regenerate: `UPDATE_UAT=1 pnpm vitest run src/engine/__scorecard__/uatPack.test.ts`. */

beforeAll(pinDate);
afterAll(unpinDate);

describe('UAT pack', () => {
  const scenarios = fullScenarios();

  it('the directory holds exactly one file per persona', () => {
    const files = fs.readdirSync(UAT_DIR).filter((f) => f.endsWith('.json')).sort();
    expect(files).toEqual(PERSONAS.map(uatFile).sort());
  });

  for (const p of PERSONAS) {
    it(`${p.id} (${p.scenario}) matches the generator and imports`, () => {
      const plan = personaPlan(p, scenarios);
      const file = path.join(UAT_DIR, uatFile(p));
      const json = personaJSON(p, plan);
      if (process.env.UPDATE_UAT === '1') fs.writeFileSync(file, json);
      const raw = fs.readFileSync(file, 'utf8');
      expect(raw).toBe(json);

      const imp = importPlanFromJSON(raw);
      expect(imp.error).toBeUndefined();
      expect(imp.plan!.strategy.active).toBe('optimizer');
      expect(optimizerKey(optimizerView(imp.plan!))).toBe(optimizerKey(plan));
    });
  }
});
