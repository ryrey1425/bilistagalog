import type { Exam } from '../../types';
import { PLACEMENT_EXAM } from './placementExam';
import { MODULE_EXAMS } from './moduleExams';
import { FLUENCY_MOCK_EXAM, SPEED_BLITZ_POOL, VERB_GAUNTLET_POOL } from './fluencyAndBlitz';

export { PLACEMENT_EXAM, MODULE_EXAMS, FLUENCY_MOCK_EXAM, SPEED_BLITZ_POOL, VERB_GAUNTLET_POOL };

export const ALL_EXAMS: Exam[] = [PLACEMENT_EXAM, ...MODULE_EXAMS, FLUENCY_MOCK_EXAM];

export function getExamById(id: string): Exam | undefined {
  return ALL_EXAMS.find((e) => e.id === id);
}

export function determinePlacementRecommendation(scorePercent: number): {
  level: string;
  recommendedModuleNumber: number;
  summary: string;
} {
  if (scorePercent < 30) {
    return {
      level: 'A0 — Fresh Starter',
      recommendedModuleNumber: 1,
      summary: 'Start at Module 1 to lock in pure Filipino vowels, stress contrasts, and polite survival phrases fast.',
    };
  }
  if (scorePercent < 50) {
    return {
      level: 'A1 — Foundation Builder',
      recommendedModuleNumber: 3,
      summary: 'You recognize greetings and markers! Jump into Module 3 to unlock Tagalog verb aspects and CV reduplication.',
    };
  }
  if (scorePercent < 70) {
    return {
      level: 'A2 — Emerging Speaker',
      recommendedModuleNumber: 4,
      summary: 'Solid base! Module 4 (Object-Focus) and Module 5 (Enclitics) will transform how native you sound.',
    };
  }
  if (scorePercent < 86) {
    return {
      level: 'A2+ — Daily Conversationalist',
      recommendedModuleNumber: 7,
      summary: 'Strong command of core verbs and particles! Sharpen linkers, ng vs. nang, and street idioms in Modules 7–8.',
    };
  }
  return {
    level: 'B1 — Conversational Tagalog',
    recommendedModuleNumber: 8,
    summary: 'Impressive accuracy across focus systems and enclitics! Polish idioms in Module 8 and test your reflexes in Speed Blitz.',
  };
}
