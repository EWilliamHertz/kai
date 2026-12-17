import type { Lesson, Module, VaultWord } from './core';
import { MODULE_0 } from './module0';
import { MODULE_1 } from './module1';
import { MODULE_2 } from './module2';
import { MODULE_3 } from './module3';
import { MODULE_4 } from './module4';
import { MODULE_5 } from './module5';
export * from './core';

export const MODULES: Module[] = [MODULE_0, MODULE_1, MODULE_2, MODULE_3, MODULE_4, MODULE_5];

export const ALL_LESSONS: Lesson[] = MODULES.flatMap((module) => module.lessons);

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson]),
);

export const MODULE_BY_ID: Record<string, Module> = Object.fromEntries(
  MODULES.map((module) => [module.id, module]),
);

export const FREE_PREVIEW_MODULE_ID = 'module-0';

export function getLessonById(lessonId: string): Lesson | undefined {
  return LESSON_BY_ID[lessonId];
}

export function getModuleById(moduleId: string): Module | undefined {
  return MODULE_BY_ID[moduleId];
}

export function isLessonOpenToGuests(lesson: Pick<Lesson, 'moduleId'>): boolean {
  return lesson.moduleId === FREE_PREVIEW_MODULE_ID;
}

/** Every lesson id, grouped in curriculum order. Used by static generation and navigation. */
export const LESSON_IDS: string[] = ALL_LESSONS.map((lesson) => lesson.id);

export const TOTAL_LESSON_COUNT = ALL_LESSONS.length;

function buildVault(): VaultWord[] {
  const byCardId = new Map<string, VaultWord>();
  for (const module of MODULES) {
    for (const lesson of module.lessons) {
      for (const word of lesson.vocab) {
        const existing = byCardId.get(word.cardId);
        if (!existing) {
          byCardId.set(word.cardId, {
            ...word,
            moduleIds: [module.id],
            moduleNumbers: [module.number],
            lessonIds: [lesson.id],
          });
        } else {
          if (!existing.moduleIds.includes(module.id)) {
            existing.moduleIds.push(module.id);
            existing.moduleNumbers.push(module.number);
            existing.moduleNumbers.sort((a, b) => a - b);
          }
          if (!existing.lessonIds.includes(lesson.id)) existing.lessonIds.push(lesson.id);
        }
      }
    }
  }
  return Array.from(byCardId.values());
}

export const VOCAB_VAULT: VaultWord[] = buildVault();

export const VOCAB_BY_CARD_ID: Record<string, VaultWord> = Object.fromEntries(
  VOCAB_VAULT.map((word) => [word.cardId, word]),
);

export const TOTAL_VOCAB_COUNT = VOCAB_VAULT.length;

export function getVocabByCardId(cardId: string): VaultWord | undefined {
  return VOCAB_BY_CARD_ID[cardId];
}
