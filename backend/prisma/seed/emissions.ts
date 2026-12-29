// EcoLedger emissions demo seed script (Role B — Bakhtawar)
// Seeds:
// - 3rd branch (North Plant) + additional departments (Manufacturing, Facilities, Logistics)
// - Global sample emission factors (if missing) labelled "Sample (demo data)"
// - 8 months (Apr–Nov 2026) of realistic consumption records across 3 branches
// - Corresponding EmissionRecord rows with immutable factorSnapshot values
// - Mix of VERIFIED, SUBMITTED, DRAFT, and REJECTED statuses for Role C/D workflows
//
// Run standalone: npx tsx prisma/seed/emissions.ts

import 'dotenv/config';
import {
  ConsumptionStatus,
  EmissionScope,
  PrismaClient,
  ResourceType,
} from '@prisma/client';
import { calculateEmissions } from '../../src/modules/emissions/emissions.calculator';

const DEMO_ORG_ID = 'demo-org-00000000-0000-0000-0000-000000000001';

const SAMPLE_FACTORS: Array<{
  resourceType: ResourceType;
  unit: string;
  kgCO2ePerUnit: number;
  scope: EmissionScope;
  sourceLabel: string;
}> = [
  {
    resourceType: 'ELECTRICITY',
    unit: 'kWh',
    kgCO2ePerUnit: 0.45,
    scope: 'SCOPE_2',
    sourceLabel: 'Sample (demo data) - grid electricity average',
  },
  {
    resourceType: 'FUEL',
    unit: 'liters',
    kgCO2ePerUnit: 2.68,
    scope: 'SCOPE_1',
    sourceLabel: 'Sample (demo data) - diesel fuel',
  },
  {
    resourceType: 'WATER',
    unit: 'cubic meters',
    kgCO2ePerUnit: 0.35,
    scope: 'SCOPE_3',
    sourceLabel: 'Sample (demo data) - water supply and treatment',
  },
  {
    resourceType: 'TRAVEL',
    unit: 'kilometers',
    kgCO2ePerUnit: 0.18,
    scope: 'SCOPE_3',
    sourceLabel: 'Sample (demo data) - business travel average',
  },
  {
    resourceType: 'PURCHASED_GOODS',
    unit: 'USD',
    kgCO2ePerUnit: 0.5,
    scope: 'SCOPE_3',
    sourceLabel: 'Sample (demo data) - simplified spend-based factor',
  },
];

interface SeedRow {
  branchName: string;
  departmentName: string;
  year: number;
  month: number; // 1-12
  resourceType: ResourceType;
  quantity: number;
  unit: string;
  status: ConsumptionStatus;
}

const DEMO_ROWS: SeedRow[] = [
  // Headquarters — Operations (8 months)
  { branchName: 'Headquarters', departmentName: 'Operations', year: 2026, month: 4, resourceType: 'ELECTRICITY', quantity: 4200, unit: 'kWh', status: 'VERIFIED' },
  { branchName: 'Headquarters', departmentName: 'Operations', year: 2026, month: 5, resourceType: 'ELECTRICITY', quantity: 4450, unit: 'kWh', status: 'VERIFIED' },
  { branchName: 'Headquarters', departmentName: 'Operations', year: 2026, month: 6, resourceType: 'ELECTRICITY', quantity: 4900, unit: 'kWh', status: 'VERIFIED' },
  { branchName: 'Headquarters', departmentName: 'Operations', year: 2026, month: 7, resourceType: 'ELECTRICITY', quantity: 5150, unit: 'kWh', status: 'VERIFIED' },
  { branchName: 'Headquarters', departmentName: 'Operations', year: 2026, month: 8, resourceType: 'ELECTRICITY', quantity: 5050, unit: 'kWh', status: 'VERIFIED' },
  { branchName: 'Headquarters', departmentName: 'Operations', year: 2026, month: 9, resourceType: 'ELECTRICITY', quantity: 4600, unit: 'kWh', status: 'VERIFIED' },
  { branchName: 'Headquarters', departmentName: 'Operations', year: 2026, month: 10, resourceType: 'ELECTRICITY', quantity: 4300, unit: 'kWh', status: 'SUBMITTED' },
  { branchName: 'Headquarters', departmentName: 'Operations', year: 2026, month: 11, resourceType: 'ELECTRICITY', quantity: 4100, unit: 'kWh', status: 'DRAFT' },

  // Headquarters — Facilities
  { branchName: 'Headquarters', departmentName: 'Facilities', year: 2026, month: 4, resourceType: 'WATER', quantity: 190, unit: 'cubic meters', status: 'VERIFIED' },
  { branchName: 'Headquarters', departmentName: 'Facilities', year: 2026, month: 6, resourceType: 'WATER', quantity: 220, unit: 'cubic meters', status: 'VERIFIED' },
  { branchName: 'Headquarters', departmentName: 'Facilities', year: 2026, month: 8, resourceType: 'WATER', quantity: 235, unit: 'cubic meters', status: 'VERIFIED' },
  { branchName: 'Headquarters', departmentName: 'Facilities', year: 2026, month: 9, resourceType: 'FUEL', quantity: 150, unit: 'liters', status: 'VERIFIED' },

  // West Branch — Finance (8 months)
  { branchName: 'West Branch', departmentName: 'Finance', year: 2026, month: 4, resourceType: 'TRAVEL', quantity: 1200, unit: 'kilometers', status: 'VERIFIED' },
  { branchName: 'West Branch', departmentName: 'Finance', year: 2026, month: 5, resourceType: 'TRAVEL', quantity: 950, unit: 'kilometers', status: 'VERIFIED' },
  { branchName: 'West Branch', departmentName: 'Finance', year: 2026, month: 6, resourceType: 'PURCHASED_GOODS', quantity: 3200, unit: 'USD', status: 'VERIFIED' },
  { branchName: 'West Branch', departmentName: 'Finance', year: 2026, month: 7, resourceType: 'PURCHASED_GOODS', quantity: 2800, unit: 'USD', status: 'VERIFIED' },
  { branchName: 'West Branch', departmentName: 'Finance', year: 2026, month: 8, resourceType: 'WATER', quantity: 140, unit: 'cubic meters', status: 'VERIFIED' },
  { branchName: 'West Branch', departmentName: 'Finance', year: 2026, month: 9, resourceType: 'ELECTRICITY', quantity: 2100, unit: 'kWh', status: 'VERIFIED' },
  { branchName: 'West Branch', departmentName: 'Finance', year: 2026, month: 10, resourceType: 'FUEL', quantity: 180, unit: 'liters', status: 'REJECTED' },
  { branchName: 'West Branch', departmentName: 'Finance', year: 2026, month: 11, resourceType: 'TRAVEL', quantity: 800, unit: 'kilometers', status: 'SUBMITTED' },

  // North Plant — Manufacturing & Logistics (8 months)
  { branchName: 'North Plant', departmentName: 'Manufacturing', year: 2026, month: 4, resourceType: 'FUEL', quantity: 620, unit: 'liters', status: 'VERIFIED' },
  { branchName: 'North Plant', departmentName: 'Manufacturing', year: 2026, month: 5, resourceType: 'FUEL', quantity: 640, unit: 'liters', status: 'VERIFIED' },
  { branchName: 'North Plant', departmentName: 'Manufacturing', year: 2026, month: 6, resourceType: 'FUEL', quantity: 610, unit: 'liters', status: 'VERIFIED' },
  { branchName: 'North Plant', departmentName: 'Manufacturing', year: 2026, month: 7, resourceType: 'ELECTRICITY', quantity: 7800, unit: 'kWh', status: 'VERIFIED' },
  { branchName: 'North Plant', departmentName: 'Manufacturing', year: 2026, month: 8, resourceType: 'ELECTRICITY', quantity: 8100, unit: 'kWh', status: 'VERIFIED' },
  { branchName: 'North Plant', departmentName: 'Manufacturing', year: 2026, month: 9, resourceType: 'WATER', quantity: 420, unit: 'cubic meters', status: 'VERIFIED' },
  { branchName: 'North Plant', departmentName: 'Manufacturing', year: 2026, month: 10, resourceType: 'FUEL', quantity: 590, unit: 'liters', status: 'SUBMITTED' },
  { branchName: 'North Plant', departmentName: 'Manufacturing', year: 2026, month: 11, resourceType: 'ELECTRICITY', quantity: 7600, unit: 'kWh', status: 'DRAFT' },
  { branchName: 'North Plant', departmentName: 'Logistics', year: 2026, month: 5, resourceType: 'TRAVEL', quantity: 2400, unit: 'kilometers', status: 'VERIFIED' },
  { branchName: 'North Plant', departmentName: 'Logistics', year: 2026, month: 7, resourceType: 'FUEL', quantity: 410, unit: 'liters', status: 'VERIFIED' },
  { branchName: 'North Plant', departmentName: 'Logistics', year: 2026, month: 9, resourceType: 'PURCHASED_GOODS', quantity: 4500, unit: 'USD', status: 'VERIFIED' },
];

function monthBounds(year: number, month: number): { periodStart: Date; periodEnd: Date } {
  const periodStart = new Date(Date.UTC(year, month - 1, 1));
  const periodEnd = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
  return { periodStart, periodEnd };
}

export async function seedEmissions(prisma: PrismaClient) {
  console.log('Seeding emissions demo data...');

  const org = await prisma.organization.findFirst({
    where: { id: DEMO_ORG_ID },
  });
  if (!org) {
    throw new Error(
      `Demo organization (${DEMO_ORG_ID}) not found. Run base seed (npm run seed) first.`
    );
  }

  const enteredBy =
    (await prisma.user.findFirst({
      where: { organizationId: org.id, role: 'DEPT_MANAGER' },
    })) ??
    (await prisma.user.findFirst({
      where: { organizationId: org.id },
    }));

  if (!enteredBy) {
    throw new Error('No users found in demo organization. Run base seed first.');
  }

  // Ensure 3 branches exist (Headquarters, West Branch, North Plant)
  const branchSpecs = [
    { name: 'Headquarters', location: '123 Green Street, Capital City' },
    { name: 'West Branch', location: '456 Solar Avenue, West Town' },
    { name: 'North Plant', location: '789 Windmill Industrial Park, North City' },
  ];

  const branchByName = new Map<string, string>();
  for (const spec of branchSpecs) {
    const branch = await prisma.branch.upsert({
      where: {
        organizationId_name: {
          organizationId: org.id,
          name: spec.name,
        },
      },
      update: {},
      create: {
        organizationId: org.id,
        name: spec.name,
        location: spec.location,
        isActive: true,
      },
    });
    branchByName.set(spec.name, branch.id);
  }

  // Ensure departments exist
  const deptSpecs = [
    { branchName: 'Headquarters', name: 'Operations' },
    { branchName: 'Headquarters', name: 'Facilities' },
    { branchName: 'West Branch', name: 'Finance' },
    { branchName: 'North Plant', name: 'Manufacturing' },
    { branchName: 'North Plant', name: 'Logistics' },
  ];

  const deptByKey = new Map<string, string>();
  for (const spec of deptSpecs) {
    const branchId = branchByName.get(spec.branchName)!;
    let dept = await prisma.department.findFirst({
      where: { organizationId: org.id, branchId, name: spec.name },
    });
    if (!dept) {
      dept = await prisma.department.create({
        data: { organizationId: org.id, branchId, name: spec.name },
      });
    }
    deptByKey.set(`${spec.branchName}:${spec.name}`, dept.id);
  }

  // Ensure global sample emission factors exist
  const factorByResource = new Map<
    ResourceType,
    {
      id: string;
      resourceType: ResourceType;
      unit: string;
      kgCO2ePerUnit: number;
      scope: EmissionScope;
      sourceLabel: string;
      validFrom: Date;
    }
  >();

  for (const sample of SAMPLE_FACTORS) {
    let factor = await prisma.emissionFactor.findFirst({
      where: {
        organizationId: null,
        resourceType: sample.resourceType,
      },
      orderBy: { validFrom: 'desc' },
    });
    if (!factor) {
      factor = await prisma.emissionFactor.create({
        data: {
          organizationId: null,
          resourceType: sample.resourceType,
          unit: sample.unit,
          kgCO2ePerUnit: sample.kgCO2ePerUnit.toString(),
          scope: sample.scope,
          sourceLabel: sample.sourceLabel,
          validFrom: new Date('2026-01-01T00:00:00.000Z'),
        },
      });
    }
    factorByResource.set(sample.resourceType, {
      id: factor.id,
      resourceType: factor.resourceType,
      unit: factor.unit,
      kgCO2ePerUnit: Number(factor.kgCO2ePerUnit),
      scope: factor.scope,
      sourceLabel: factor.sourceLabel,
      validFrom: factor.validFrom,
    });
  }

  // Seed consumption records and immutable emission record snapshots (idempotent)
  let createdCount = 0;
  let skippedCount = 0;

  for (const row of DEMO_ROWS) {
    const branchId = branchByName.get(row.branchName)!;
    const departmentId = deptByKey.get(`${row.branchName}:${row.departmentName}`)!;
    const { periodStart, periodEnd } = monthBounds(row.year, row.month);

    const existing = await prisma.consumptionRecord.findFirst({
      where: {
        organizationId: org.id,
        branchId,
        departmentId,
        resourceType: row.resourceType,
        periodStart,
      },
    });

    if (existing) {
      skippedCount += 1;
      continue;
    }

    const factor = factorByResource.get(row.resourceType)!;
    const calculation = calculateEmissions(row.quantity, row.unit, factor);

    const record = await prisma.consumptionRecord.create({
      data: {
        organizationId: org.id,
        branchId,
        departmentId,
        resourceType: row.resourceType,
        quantity: row.quantity.toString(),
        unit: row.unit,
        periodStart,
        periodEnd,
        status: row.status,
        enteredById: enteredBy.id,
      },
    });

    await prisma.emissionRecord.create({
      data: {
        organizationId: org.id,
        consumptionRecordId: record.id,
        factorId: factor.id,
        factorSnapshot: calculation.factorSnapshot as unknown as object,
        kgCO2e: calculation.kgCO2e.toString(),
        scope: calculation.scope,
      },
    });

    createdCount += 1;
  }

  console.log(
    `Emissions demo seed complete. Created ${createdCount} records, skipped ${skippedCount} existing.`
  );
}

// Allow running directly via `npx tsx prisma/seed/emissions.ts`
if (require.main === module) {
  const prisma = new PrismaClient();
  seedEmissions(prisma)
    .catch((err) => {
      console.error('Emissions seed failed:', err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
