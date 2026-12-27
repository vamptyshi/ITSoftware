import { Question } from '../../types';
import { T1_QUESTIONS } from './t1-scope';
import { T2_QUESTIONS } from './t2-fundamentals-integration';
import { T3_QUESTIONS } from './t3-schedule-cost';
import { T4_QUESTIONS } from './t4-quality';
import { T5_QUESTIONS } from './t5-resource';
import { T6_QUESTIONS } from './t6-risk';
import { T7_QUESTIONS } from './t7-comms-stakeholder';
import { T8_QUESTIONS } from './t8-procurement';
import { T9_QUESTIONS } from './t9-agile-scrum';
import { T10_QUESTIONS } from './t10-comprehensive';

export const ALL_QUESTIONS: Question[] = [
  ...T1_QUESTIONS,
  ...T2_QUESTIONS,
  ...T3_QUESTIONS,
  ...T4_QUESTIONS,
  ...T5_QUESTIONS,
  ...T6_QUESTIONS,
  ...T7_QUESTIONS,
  ...T8_QUESTIONS,
  ...T9_QUESTIONS,
  ...T10_QUESTIONS,
];

export const QUESTION_MAP: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export const DEFINITION_QUESTIONS: Question[] = ALL_QUESTIONS.filter(
  (q) => q.type === 'definition'
);
