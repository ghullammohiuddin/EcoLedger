// EcoLedger base seed script (v1)
// Owner: Role A (Platform and Security)
// Creates: Platform Admin, 1 demo organization, 1 user per role,
// sample branches/departments, and sample emission factors labelled "Sample (demo data)".

import 'dotenv/config';
import { EmissionScope, PrismaClient, ResourceType } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { seedEmissions } from './emissions';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding base data...');

  // Demo password for all seeded users (used by local dev and CI).
  // The auth tests log in with admin@ecoledger.demo / DemoPass123!.
  const passwordHash = await bcrypt.hash('DemoPass123!', 10);

  // ---- Platform Admin ----
  const platformAdmin = await prisma.user.upsert({
    where: { email: 'admin@ecoledger.demo' },
    update: {},
    create: {
      email: 'admin@ecoledger.demo',
      passwordHash,
      name: 'Platform Admin',
      emailVerified: true,
      role: 'PLATFORM_ADMIN',
      organizationId: null,
      isActive: true,
    },
  });
  console.log('Created Platform Admin:', platformAdmin.email);

  // ---- Demo organization ----
  const org = await prisma.organization.upsert({
    where: { id: 'demo-org-00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: 'demo-org-00000000-0000-0000-0000-000000000001',
      name: 'EcoLedger Demo Organization',
      industry: 'Consulting',
      status: 'ACTIVE',
    },
  });
  console.log('Created organization:', org.name);

  // ---- Branches ----
  const branchHQ = await prisma.branch.create({
    data: {
      organizationId: org.id,
      name: 'Headquarters',
      location: '123 Green Street, Capital City',
    },
  });
  const branchWest = await prisma.branch.create({
    data: {
      organizationId: org.id,
      name: 'West Branch',
      location: '456 Solar Avenue, West Town',
    },
  });
  console.log('Created branches:', branchHQ.name, branchWest.name);

  // ---- Departments ----
  const deptOps = await prisma.department.create({
    data: {
      organizationId: org.id,
      branchId: branchHQ.id,
      name: 'Operations',
    },
  });
  const deptFinance = await prisma.department.create({
    data: {
      organizationId: org.id,
      branchId: branchWest.id,
      name: 'Finance',
    },
  });
  console.log('Created departments:', deptOps.name, deptFinance.name);

  // ---- Users (one per role) ----
  const orgAdmin = await prisma.user.create({
    data: {
      email: 'orgadmin@ecoledger.demo',
      passwordHash,
      name: 'Org Admin User',
      emailVerified: true,
      role: 'ORG_ADMIN',
      organizationId: org.id,
      branchId: branchHQ.id,
      isActive: true,
    },
  });

  const sustManager = await prisma.user.create({
    data: {
      email: 'sustainability@ecoledger.demo',
      passwordHash,
      name: 'Sustainability Manager',
      emailVerified: true,
      role: 'SUSTAINABILITY_MANAGER',
      organizationId: org.id,
      branchId: branchHQ.id,
      departmentId: deptOps.id,
      isActive: true,
    },
  });

  const deptManager = await prisma.user.create({
    data: {
      email: 'deptmanager@ecoledger.demo',
      passwordHash,
      name: 'Department Manager',
      emailVerified: true,
      role: 'DEPT_MANAGER',
      organizationId: org.id,
      branchId: branchWest.id,
      departmentId: deptFinance.id,
      isActive: true,
    },
  });

  const supplierUser = await prisma.user.create({
    data: {
      email: 'supplier@ecoledger.demo',
      passwordHash,
      name: 'Supplier Contact',
      emailVerified: true,
      role: 'SUPPLIER',
      organizationId: org.id,
      isActive: true,
    },
  });

  const auditor = await prisma.user.create({
    data: {
      email: 'auditor@ecoledger.demo',
      passwordHash,
      name: 'Auditor',
      emailVerified: true,
      role: 'AUDITOR',
      organizationId: org.id,
      isActive: true,
    },
  });
  console.log('Created users: org admin, sustainability manager, dept manager, supplier, auditor');

  // ---- Emission factors (global defaults, labelled as sample/demo data) ----
  const factors: {
    resourceType: ResourceType;
    unit: string;
    kgCO2ePerUnit: string;
    scope: EmissionScope;
    sourceLabel: string;
  }[] = [
    {
      resourceType: 'ELECTRICITY',
      unit: 'kWh',
      kgCO2ePerUnit: '0.45',
      scope: 'SCOPE_2',
      sourceLabel: 'Sample (demo data) - grid electricity average',
    },
    {
      resourceType: 'FUEL',
      unit: 'liters',
      kgCO2ePerUnit: '2.68',
      scope: 'SCOPE_1',
      sourceLabel: 'Sample (demo data) - diesel fuel',
    },
    {
      resourceType: 'WATER',
      unit: 'cubic meters',
      kgCO2ePerUnit: '0.35',
      scope: 'SCOPE_3',
      sourceLabel: 'Sample (demo data) - water supply and treatment',
    },
    {
      resourceType: 'TRAVEL',
      unit: 'kilometers',
      kgCO2ePerUnit: '0.18',
      scope: 'SCOPE_3',
      sourceLabel: 'Sample (demo data) - business travel average',
    },
    {
      resourceType: 'PURCHASED_GOODS',
      unit: 'USD',
      kgCO2ePerUnit: '0.5',
      scope: 'SCOPE_3',
      sourceLabel: 'Sample (demo data) - simplified spend-based factor',
    },
  ];

  for (const f of factors) {
    await prisma.emissionFactor.create({
      data: {
        organizationId: null, // global default
        resourceType: f.resourceType,
        unit: f.unit,
        kgCO2ePerUnit: f.kgCO2ePerUnit,
        scope: f.scope,
        sourceLabel: f.sourceLabel,
        validFrom: new Date('2026-01-01'),
      },
    });
  }
  console.log('Created sample emission factors:', factors.length);

  // Role B: emissions demo data (idempotent; also runnable standalone).
  await seedEmissions(prisma);

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
