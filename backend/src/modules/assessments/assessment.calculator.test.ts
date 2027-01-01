import { describe, expect, it } from 'vitest';
import { computeAssessmentScore, ScorableTemplate } from './assessment.calculator';

const TEMPLATE: ScorableTemplate = {
  questions: [
    { id: 'q1', text: 'Q1', options: ['Less than 1 year', '1 to 3 years', 'More than 5 years'] },
    { id: 'q2', text: 'Q2', options: ['No', 'Partially', 'Fully'] },
    { id: 'q3', text: 'Q3', options: ['No', 'Yes'] },
  ],
};

describe('computeAssessmentScore (pure functions)', () => {
  it('scores only questions where the supplier selected the best option', () => {
    // q1: best = index 2, q2: best = index 2, q3: best = index 1
    const answers = { q1: 2, q2: 0, q3: 1 };
    expect(computeAssessmentScore(TEMPLATE, answers)).toBe(2);
  });

  it('returns 0 when no answer is the best option', () => {
    const answers = { q1: 0, q2: 0, q3: 0 };
    expect(computeAssessmentScore(TEMPLATE, answers)).toBe(0);
  });

  it('returns the number of questions when all answers are best', () => {
    const answers = { q1: 2, q2: 2, q3: 1 };
    expect(computeAssessmentScore(TEMPLATE, answers)).toBe(3);
  });

  it('ignores missing answers', () => {
    const answers = { q1: 2, q2: 2 };
    expect(computeAssessmentScore(TEMPLATE, answers)).toBe(2);
  });
});
