import { EmissionScope, ResourceType } from '@prisma/client';
import { AppError } from '../../lib/app-error';

export const EMISSIONS_DECIMAL_PRECISION = 4;

/**
 * Default scope mapping per EcoLedger rules:
 * - Electricity purchased = Scope 2
 * - Fuel burned in company vehicles/generators = Scope 1
 * - Water, business travel, purchased goods = Scope 3
 */
export const DEFAULT_SCOPE_BY_RESOURCE: Record<ResourceType, EmissionScope> = {
  ELECTRICITY: 'SCOPE_2',
  FUEL: 'SCOPE_1',
  WATER: 'SCOPE_3',
  TRAVEL: 'SCOPE_3',
  PURCHASED_GOODS: 'SCOPE_3',
};

/**
 * Unit conversion table keyed by resourceType, mapping lowercase normalized
 * unit strings to { canonicalUnit, toBaseMultiplier }.
 * quantityInBaseUnit = quantity * toBaseMultiplier
 */
interface UnitConversion {
  canonical: string;
  toCanonical: number;
}

const UNIT_CONVERSIONS: Record<string, UnitConversion> = {
  // Electricity (canonical: kwh)
  kwh: { canonical: 'kWh', toCanonical: 1 },
  mwh: { canonical: 'kWh', toCanonical: 1000 },
  wh: { canonical: 'kWh', toCanonical: 0.001 },

  // Fuel (canonical: liters)
  l: { canonical: 'liters', toCanonical: 1 },
  liter: { canonical: 'liters', toCanonical: 1 },
  liters: { canonical: 'liters', toCanonical: 1 },
  litre: { canonical: 'liters', toCanonical: 1 },
  litres: { canonical: 'liters', toCanonical: 1 },
  ml: { canonical: 'liters', toCanonical: 0.001 },
  gallon: { canonical: 'liters', toCanonical: 3.785411784 },
  gallons: { canonical: 'liters', toCanonical: 3.785411784 },

  // Water (canonical: cubic meters)
  'cubic meter': { canonical: 'cubic meters', toCanonical: 1 },
  'cubic meters': { canonical: 'cubic meters', toCanonical: 1 },
  m3: { canonical: 'cubic meters', toCanonical: 1 },
  'm³': { canonical: 'cubic meters', toCanonical: 1 },

  // Travel (canonical: kilometers)
  km: { canonical: 'kilometers', toCanonical: 1 },
  kilometer: { canonical: 'kilometers', toCanonical: 1 },
  kilometers: { canonical: 'kilometers', toCanonical: 1 },
  kilometre: { canonical: 'kilometers', toCanonical: 1 },
  kilometres: { canonical: 'kilometers', toCanonical: 1 },
  m: { canonical: 'kilometers', toCanonical: 0.001 },
  meter: { canonical: 'kilometers', toCanonical: 0.001 },
  meters: { canonical: 'kilometers', toCanonical: 0.001 },
  mile: { canonical: 'kilometers', toCanonical: 1.609344 },
  miles: { canonical: 'kilometers', toCanonical: 1.609344 },

  // Purchased goods (canonical: USD)
  usd: { canonical: 'USD', toCanonical: 1 },
  '$': { canonical: 'USD', toCanonical: 1 },
};

const WATER_LITERS_CONVERSION: UnitConversion = {
  canonical: 'cubic meters',
  toCanonical: 0.001,
};

export interface FactorInput {
  id?: string | null;
  resourceType: ResourceType;
  unit: string;
  kgCO2ePerUnit: number;
  scope?: EmissionScope;
  sourceLabel: string;
  validFrom?: Date | string;
}

export interface FactorSnapshot {
  factorId: string | null;
  resourceType: ResourceType;
  unit: string;
  kgCO2ePerUnit: number;
  scope: EmissionScope;
  sourceLabel: string;
  validFrom: string | null;
  inputQuantity: number;
  inputUnit: string;
  convertedQuantity: number;
  calculatedAt: string;
}

export interface CalculationResult {
  kgCO2e: number;
  scope: EmissionScope;
  convertedQuantity: number;
  canonicalUnit: string;
  factorSnapshot: FactorSnapshot;
}

export function roundEmissions(value: number, precision = EMISSIONS_DECIMAL_PRECISION): number {
  const multiplier = 10 ** precision;
  return Math.round((value + Number.EPSILON) * multiplier) / multiplier;
}

export function resolveScope(resourceType: ResourceType, overrideScope?: EmissionScope): EmissionScope {
  return overrideScope ?? DEFAULT_SCOPE_BY_RESOURCE[resourceType];
}

export function convertUnit(
  quantity: number,
  fromUnit: string,
  toUnit: string,
  resourceType?: ResourceType
): { convertedQuantity: number; canonicalUnit: string } {
  const normalizedFrom = fromUnit.trim().toLowerCase();
  const normalizedTo = toUnit.trim().toLowerCase();

  // Direct exact match (case-insensitive)
  if (normalizedFrom === normalizedTo) {
    return {
      convertedQuantity: quantity,
      canonicalUnit: toUnit.trim(),
    };
  }

  const fromSpec =
    resourceType === 'WATER' && (normalizedFrom === 'l' || normalizedFrom === 'liter' || normalizedFrom === 'liters' || normalizedFrom === 'litre' || normalizedFrom === 'litres')
      ? WATER_LITERS_CONVERSION
      : UNIT_CONVERSIONS[normalizedFrom];

  const toSpec =
    resourceType === 'WATER' && (normalizedTo === 'l' || normalizedTo === 'liter' || normalizedTo === 'liters' || normalizedTo === 'litre' || normalizedTo === 'litres')
      ? WATER_LITERS_CONVERSION
      : UNIT_CONVERSIONS[normalizedTo];

  if (!fromSpec || !toSpec || fromSpec.canonical.toLowerCase() !== toSpec.canonical.toLowerCase()) {
    throw new AppError(
      'UNIT_INCOMPATIBLE',
      `Cannot convert unit "${fromUnit}" to factor unit "${toUnit}"`,
      400
    );
  }

  const inCanonical = quantity * fromSpec.toCanonical;
  const convertedQuantity = inCanonical / toSpec.toCanonical;

  return {
    convertedQuantity,
    canonicalUnit: toSpec.canonical,
  };
}

/**
 * Pure carbon emissions calculator (no database access).
 * Computes emissions = convertedQuantity * factor.kgCO2ePerUnit,
 * rounded to 4 decimal places, and produces an immutable factorSnapshot.
 */
export function calculateEmissions(
  quantity: number,
  unit: string,
  factor: FactorInput,
  now: Date = new Date()
): CalculationResult {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new AppError(
      'QUANTITY_INVALID',
      'Consumption quantity must be a finite number greater than zero',
      400
    );
  }

  if (!Number.isFinite(factor.kgCO2ePerUnit) || factor.kgCO2ePerUnit <= 0) {
    throw new AppError(
      'FACTOR_INVALID',
      'Emission factor must be a finite number greater than zero',
      400
    );
  }

  if (!unit || !unit.trim()) {
    throw new AppError('UNIT_INVALID', 'Unit is required', 400);
  }

  const { convertedQuantity, canonicalUnit } = convertUnit(
    quantity,
    unit,
    factor.unit,
    factor.resourceType
  );

  const scope = resolveScope(factor.resourceType, factor.scope);
  const kgCO2e = roundEmissions(convertedQuantity * factor.kgCO2ePerUnit);

  const factorSnapshot: FactorSnapshot = Object.freeze({
    factorId: factor.id ?? null,
    resourceType: factor.resourceType,
    unit: factor.unit,
    kgCO2ePerUnit: factor.kgCO2ePerUnit,
    scope,
    sourceLabel: factor.sourceLabel,
    validFrom:
      factor.validFrom instanceof Date
        ? factor.validFrom.toISOString()
        : (factor.validFrom ?? null),
    inputQuantity: quantity,
    inputUnit: unit.trim(),
    convertedQuantity: roundEmissions(convertedQuantity),
    calculatedAt: now.toISOString(),
  });

  return {
    kgCO2e,
    scope,
    convertedQuantity: roundEmissions(convertedQuantity),
    canonicalUnit,
    factorSnapshot,
  };
}
