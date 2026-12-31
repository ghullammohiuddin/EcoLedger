// EcoLedger assessment template demo seed script (Role C - Hameed)
// Seeds one fixed AssessmentTemplate with 6 questions (5-8 required).
// Scoring rule: each question is scored 0-1 (the best option is worth 1
// point); the single total score for an assessment is the number of
// questions where the supplier selected the best option (0-6).
//
// Run standalone: npx tsx prisma/seed/assessment-template.ts

import { Prisma, PrismaClient } from '@prisma/client';

interface AssessmentQuestion {
  id: string;
  text: string;
  options: string[];
}

const QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'q1',
    text: 'How many years has this supplier been in operation?',
    options: ['Less than 1 year', '1 to 3 years', '3 to 5 years', 'More than 5 years'],
  },
  {
    id: 'q2',
    text: 'Does the supplier track its energy consumption?',
    options: ['No', 'Partially', 'Fully'],
  },
  {
    id: 'q3',
    text: 'Does the supplier track its water consumption?',
    options: ['No', 'Partially', 'Fully'],
  },
  {
    id: 'q4',
    text: 'Does the supplier track its waste generation?',
    options: ['No', 'Partially', 'Fully'],
  },
  {
    id: 'q5',
    text: 'Does the supplier have a written environmental policy?',
    options: ['No', 'Partially', 'Fully'],
  },
  {
    id: 'q6',
    text: 'Does the supplier report its environmental data to customers?',
    options: ['No', 'Partially', 'Fully'],
  },
];

const TEMPLATE_NAME = 'Supplier Sustainability Self-Assessment';

export async function seedAssessmentTemplate(prisma: PrismaClient) {
  console.log('Seeding assessment template...');

  const existing = await prisma.assessmentTemplate.findFirst({
    where: { name: TEMPLATE_NAME },
  });

  if (existing) {
    console.log('Assessment template already exists:', existing.name);
    return existing;
  }

  const template = await prisma.assessmentTemplate.create({
    data: {
      name: TEMPLATE_NAME,
      questions: QUESTIONS as unknown as Prisma.InputJsonValue,
      isActive: true,
    },
  });

  console.log('Created assessment template:', template.name, `(${QUESTIONS.length} questions)`);
  return template;
}

// Allow running directly via `npx tsx prisma/seed/assessment-template.ts`
if (require.main === module) {
  const prisma = new PrismaClient();
  seedAssessmentTemplate(prisma)
    .catch((err) => {
      console.error('Assessment template seed failed:', err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
