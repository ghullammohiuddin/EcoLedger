import { describe, expect, it } from 'vitest';
import { AppError } from '../../lib/app-error';
import { calculateEmissions, convertUnit, resolveScope } from './emissions.calculator';

const SAMPLE_FACTORS = {
  ELECTRICITY: {
    id: 'factor-elec',
    resourceType: 'ELECTRICITY' as const,
    unit: 'kWh',
    kgCO2ePerUnit: 0.45,
    scope: 'SCOPE_2' as const,
    sourceLabel: 'Sample (demo data) - grid electricity average',
    validFrom: '2026-01-01T00:00:00.000Z',
  },
  FUEL: {
    id: 'factor-fuel',
    resourceType: 'FUEL' as const,
    unit: 'liters',
    kgCO2ePerUnit: 2.68,
    scope: 'SCOPE_1' as const,
    sourceLabel: 'Sample (demo data) - diesel fuel',
    validFrom: '2026-01-01T00:00:00.000Z',
  },
  WATER: {
    id: 'factor-water',
    resourceType: 'WATER' as const,
    unit: 'cubic meters',
    kgCO2ePerUnit: 0.35,
    scope: 'SCOPE_3' as const,
    sourceLabel: 'Sample (demo data) - water supply and treatment',
    validFrom: '2026-01-01T00:00:00.000Z',
  },
  TRAVEL: {
    id: 'factor-travel',
    resourceType: 'TRAVEL' as const,
    unit: 'kilometers',
    kgCO2ePerUnit: 0.18,
    scope: 'SCOPE_3' as const,
    sourceLabel: 'Sample (demo data) - business travel average',
    validFrom: '2026-01-01T00:00:00.000Z',
  },
  PURCHASED_GOODS: {
    id: 'factor-goods',
    resourceType: 'PURCHASED_GOODS' as const,
    unit: 'USD',
    kgCO2ePerUnit: 0.5,
    scope: 'SCOPE_3' as const,
    sourceLabel: 'Sample (demo data) - simplified spend-based factor',
    validFrom: '2026-01-01T00:00:00.000Z',
  },
};

describe('emissions.calculator (pure functions)', () => {
  it('assigns default scopes per EcoLedger rules', () => {
    expect(resolveScope('ELECTRICITY')).toBe('SCOPE_2');
    expect(resolveScope('FUEL')).toBe('SCOPE_1');
    expect(resolveScope('WATER')).toBe('SCOPE_3');
    expect(resolveScope('TRAVEL')).toBe('SCOPE_3');
    expect(resolveScope('PURCHASED_GOODS')).toBe('SCOPE_3');
  });

  it('calculates Scope 2 electricity (kWh)', () => {
    const result = calculateEmissions(1000, 'kWh', SAMPLE_FACTORS.ELECTRICITY);
    expect(result.scope).toBe('SCOPE_2');
    expect(result.kgCO2e).toBe(450);
    expect(result.convertedQuantity).toBe(1000);
    expect(result.factorSnapshot.sourceLabel).toContain('Sample (demo data)');
  });

  it('converts MWh to kWh for electricity', () => {
    const result = calculateEmissions(2.5, 'MWh', SAMPLE_FACTORS.ELECTRICITY);
    expect(result.convertedQuantity).toBe(2500);
    expect(result.kgCO2e).toBe(1125);
  });

  it('calculates Scope 1 fuel (liters and gallons)', () => {
    const litersResult = calculateEmissions(200, 'liters', SAMPLE_FACTORS.FUEL);
    expect(litersResult.scope).toBe('SCOPE_1');
    expect(litersResult.kgCO2e).toBe(536);

    const gallonsResult = calculateEmissions(10, 'gallons', SAMPLE_FACTORS.FUEL);
    expect(gallonsResult.kgCO2e).toBe(101.449);
  });

  it('calculates Scope 3 water (cubic meters and liters)', () => {
    const m3Result = calculateEmissions(50, 'cubic meters', SAMPLE_FACTORS.WATER);
    expect(m3Result.scope).toBe('SCOPE_3');
    expect(m3Result.kgCO2e).toBe(17.5);

    const litersResult = calculateEmissions(5000, 'liters', SAMPLE_FACTORS.WATER);
    expect(litersResult.convertedQuantity).toBe(5);
    expect(litersResult.kgCO2e).toBe(1.75);
  });

  it('calculates Scope 3 travel (kilometers and miles)', () => {
    const kmResult = calculateEmissions(350, 'kilometers', SAMPLE_FACTORS.TRAVEL);
    expect(kmResult.kgCO2e).toBe(63);

    const milesResult = calculateEmissions(100, 'miles', SAMPLE_FACTORS.TRAVEL);
    expect(milesResult.kgCO2e).toBe(28.9682);
  });

  it('calculates Scope 3 purchased goods (USD)', () => {
    const result = calculateEmissions(1200, 'USD', SAMPLE_FACTORS.PURCHASED_GOODS);
    expect(result.kgCO2e).toBe(600);
  });

  it('rounds results to 4 decimal places', () => {
    const result = calculateEmissions(33.3333, 'liters', SAMPLE_FACTORS.FUEL);
    expect(result.kgCO2e).toBe(89.3332);
  });

  it('rejects zero and negative quantities', () => {
    expect(() => calculateEmissions(0, 'kWh', SAMPLE_FACTORS.ELECTRICITY)).toThrow(AppError);
    expect(() => calculateEmissions(-15, 'liters', SAMPLE_FACTORS.FUEL)).toThrow(AppError);
    expect(() => calculateEmissions(Number.NaN, 'kWh', SAMPLE_FACTORS.ELECTRICITY)).toThrow(AppError);
  });

  it('rejects invalid emission factors', () => {
    expect(() =>
      calculateEmissions(100, 'kWh', { ...SAMPLE_FACTORS.ELECTRICITY, kgCO2ePerUnit: -0.45 })
    ).toThrow(AppError);
    expect(() =>
      calculateEmissions(100, 'kWh', { ...SAMPLE_FACTORS.ELECTRICITY, kgCO2ePerUnit: 0 })
    ).toThrow(AppError);
  });

  it('rejects incompatible units', () => {
    expect(() => convertUnit(100, 'liters', 'kWh', 'ELECTRICITY')).toThrow(AppError);
    expect(() => calculateEmissions(100, 'liters', SAMPLE_FACTORS.ELECTRICITY)).toThrow(AppError);
  });

  it('preserves an immutable factor snapshot even when the source factor is later mutated', () => {
    const mutableFactor = { ...SAMPLE_FACTORS.ELECTRICITY };
    const result = calculateEmissions(100, 'kWh', mutableFactor);

    expect(result.kgCO2e).toBe(45);
    expect(result.factorSnapshot.kgCO2ePerUnit).toBe(0.45);
    expect(Object.isFrozen(result.factorSnapshot)).toBe(true);

    // Mutate the original factor object after calculation
    mutableFactor.kgCO2ePerUnit = 0.6;
    expect(result.kgCO2e).toBe(45);
    expect(result.factorSnapshot.kgCO2ePerUnit).toBe(0.45);
  });
});
