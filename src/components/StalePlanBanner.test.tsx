/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import type { SavedPlan } from '../schemas/savedPlan';
import type { UserGoal } from '../engine/recommender';
import { sampleSaved, optimizedSaved, staleSaved } from '../engine/__testutil__/savedPlans';

// Mock the stores so we can control what usePlanStore/useOptimizerStore return
// without needing a real localStorage-backed persist layer in jsdom.
const mockPlan = vi.fn<[], SavedPlan>(() => sampleSaved());
const mockPendingPlan = vi.fn<[], SavedPlan | null>(() => null);

const runOptimizer = vi.fn(async () => ({ kind: 'applied' }));
vi.mock('../store/usePlanStore', () => ({
  usePlanStore: (selector: (s: object) => unknown) => selector({ plan: mockPlan() }),
}));
vi.mock('../store/useOptimizerStore', () => ({
  useOptimizerStore: (selector: (s: object) => unknown) => selector({ pendingPlan: mockPendingPlan() }),
}));
vi.mock('../store/strategyActions', async (importOriginal) => ({ ...(await importOriginal<object>()), runOptimizer }));

// Import after mocks are set up
const { default: StalePlanBanner } = await import('./StalePlanBanner');

const renderBanner = () => render(<StalePlanBanner />);
const withActive = (p: SavedPlan, active: 'manual' | 'optimizer'): SavedPlan => ({ ...p, strategy: { ...p.strategy, active } });
/** The goal pill moved after the run; the result keeps the goal it was built for. */
const withGoal = (p: SavedPlan, goal: UserGoal): SavedPlan => ({ ...p, strategy: { ...p.strategy, optimizer: { ...p.strategy.optimizer, goal } } });
const reoptimize = () => fireEvent.click(screen.getByRole('button', { name: /Re-optimize/ }));

describe('StalePlanBanner', () => {
  beforeEach(() => {
    runOptimizer.mockClear();
    mockPlan.mockReturnValue(sampleSaved());
    mockPendingPlan.mockReturnValue(null);
  });

  it('renders nothing when there is no result', () => {
    expect(renderBanner().container.firstChild).toBeNull();
  });

  it('renders nothing when the result is fresh', () => {
    mockPlan.mockReturnValue(optimizedSaved());
    expect(renderBanner().container.firstChild).toBeNull();
  });

  it('renders nothing while "Set it myself" is active, even with a stale result kept', () => {
    mockPlan.mockReturnValue(withActive(staleSaved(), 'manual'));
    expect(renderBanner().container.firstChild).toBeNull();
  });

  it('when stale, explains and re-optimizes in place without leaving the page', async () => {
    const plan = staleSaved();
    mockPlan.mockReturnValue(plan);
    renderBanner();
    expect(screen.getByText(/Your plan changed after the optimizer ran/i)).toBeTruthy();
    expect(screen.queryByText(/goal changed/i)).toBeNull();
    expect(screen.queryByText(/Back to Inputs/i)).toBeNull();
    reoptimize();
    await waitFor(() => expect(runOptimizer).toHaveBeenCalledWith(expect.objectContaining({ plan })));
  });

  it('when only the goal changed, says so and re-optimizes the selected goal, not the old one', async () => {
    const plan = withGoal(optimizedSaved(), 'min-retirement-age');
    mockPlan.mockReturnValue(plan);
    renderBanner();
    expect(screen.getByText(/Your goal changed after the optimizer ran/i)).toBeTruthy();
    expect(screen.queryByText(/plan changed/i)).toBeNull();
    expect(screen.getByText(/picked for Max End Balance\. Re-optimize to pick one for Earliest Retire\./)).toBeTruthy();
    reoptimize();
    await waitFor(() => expect(runOptimizer).toHaveBeenCalledTimes(1));
    // No goal override: runOptimizer falls back to strategy.optimizer.goal, so the pill is never reverted.
    expect(runOptimizer.mock.calls[0][0]).toEqual(expect.objectContaining({ plan }));
    expect(runOptimizer.mock.calls[0][0]).not.toHaveProperty('goal');
  });

  it('when both the plan and the goal changed, names both', () => {
    mockPlan.mockReturnValue(withGoal(staleSaved(), 'max-sustainable-spending'));
    renderBanner();
    expect(screen.getByText(/Your plan and goal changed after the optimizer ran/i)).toBeTruthy();
    expect(screen.getByText(/pick one for Max Spending and your plan as it is now/)).toBeTruthy();
  });

  it('for a goal whose result waits for Apply, says where to apply it', () => {
    mockPlan.mockReturnValue(withGoal(optimizedSaved(), 'max-sustainable-spending'));
    renderBanner();
    expect(screen.getByText(/waits for you to apply it on the Dashboard/)).toBeTruthy();
    mockPlan.mockReturnValue(staleSaved());
    renderBanner();
    expect(screen.getAllByText(/waits for you to apply it/)).toHaveLength(1);
  });

  it('styles Re-optimize with a button class clarity.css defines', () => {
    mockPlan.mockReturnValue(staleSaved());
    renderBanner();
    expect(screen.getByRole('button', { name: /Re-optimize/ }).className).toBe('btn btn-gold');
  });

  it('renders nothing when pending even if stale', () => {
    mockPlan.mockReturnValue(staleSaved());
    mockPendingPlan.mockReturnValue(optimizedSaved());
    expect(renderBanner().container.firstChild).toBeNull();
  });
});
