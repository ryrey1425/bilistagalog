import type { DrillItem, Lesson, Module } from '../../types';
import { MODULE_1 } from './module1';
import { MODULE_2 } from './module2';
import { MODULE_3 } from './module3';
import { MODULE_4 } from './module4';
import { MODULE_5 } from './module5';
import { MODULE_6 } from './module6';
import { MODULE_7 } from './module7';
import { MODULE_8 } from './module8';

export const MODULES: Module[] = [
  MODULE_1,
  MODULE_2,
  MODULE_3,
  MODULE_4,
  MODULE_5,
  MODULE_6,
  MODULE_7,
  MODULE_8,
];

export const ALL_LESSONS: Lesson[] = MODULES.flatMap((m) => m.lessons);

export const ALL_DRILLS: DrillItem[] = ALL_LESSONS.flatMap((l) => l.drills);

export function getModuleById(id: string): Module | undefined {
  return MODULES.find((m) => m.id === id);
}

export function getLessonById(id: string): { module: Module; lesson: Lesson } | undefined {
  for (const mod of MODULES) {
    const lesson = mod.lessons.find((l) => l.id === id);
    if (lesson) return { module: mod, lesson };
  }
  return undefined;
}
