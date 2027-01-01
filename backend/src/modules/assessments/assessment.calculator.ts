/**
 * A question of an assessment template, as stored in the template's
 * `questions` JSON column.
 */
export interface ScorableQuestion {
  id: string;
  text: string;
  options: string[];
}

/**
 * A template shape that can be scored (only the question ids and options
 * are needed to compute the total score).
 */
export interface ScorableTemplate {
  questions: ScorableQuestion[];
}

/**
 * Scoring rule (see the assessment template seed):
 * each question is scored 0-1; the best option is the last one in the
 * options array. The single total score for an assessment is the number
 * of questions where the supplier selected the best option (0..N).
 */
export function computeAssessmentScore(
  template: ScorableTemplate,
  answers: Record<string, number>
): number {
  let score = 0;
  for (const question of template.questions) {
    const answer = answers[question.id];
    if (answer !== undefined && answer === question.options.length - 1) {
      score += 1;
    }
  }
  return score;
}
