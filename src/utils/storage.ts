import { BUILTIN_GRAPH_MODULE } from '../data/builtinGraphModule';
import { LearningProgress, QuizAttempt, StudyModule } from '../types/matdis';

const MODULES_KEY = 'matdislab_custom_modules_v1';
const PROGRESS_KEY = 'matdislab_progress_v1';

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function loadAllModules(): StudyModule[] {
  try {
    const raw = localStorage.getItem(MODULES_KEY);
    if (!raw) {
      return [BUILTIN_GRAPH_MODULE];
    }
    const customModules = JSON.parse(raw) as StudyModule[];
    if (!Array.isArray(customModules)) {
      return [BUILTIN_GRAPH_MODULE];
    }
    return [BUILTIN_GRAPH_MODULE, ...customModules];
  } catch {
    return [BUILTIN_GRAPH_MODULE];
  }
}

export function saveCustomModule(newModule: StudyModule): StudyModule[] {
  const existing = loadAllModules().filter((m) => m.sourceType === 'uploaded');
  const updated = [newModule, ...existing];
  localStorage.setItem(MODULES_KEY, JSON.stringify(updated));
  return [BUILTIN_GRAPH_MODULE, ...updated];
}

export function deleteCustomModule(moduleId: string): StudyModule[] {
  const existing = loadAllModules().filter(
    (m) => m.sourceType === 'uploaded' && m.id !== moduleId
  );
  localStorage.setItem(MODULES_KEY, JSON.stringify(existing));
  return [BUILTIN_GRAPH_MODULE, ...existing];
}

export function loadProgress(): LearningProgress {
  const today = getTodayDateString();
  const fallback: LearningProgress = {
    masteredNodeIds: {},
    quizAttempts: [],
    lastActiveModuleId: BUILTIN_GRAPH_MODULE.id,
    studyDates: [today],
  };

  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as LearningProgress;
    const dates = Array.isArray(parsed.studyDates) ? parsed.studyDates : [];
    const studyDates = dates.includes(today) ? dates : [...dates, today];
    return {
      masteredNodeIds: parsed.masteredNodeIds || {},
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      lastActiveModuleId: parsed.lastActiveModuleId || BUILTIN_GRAPH_MODULE.id,
      studyDates,
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(progress: LearningProgress): void {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function toggleMasteredNode(
  progress: LearningProgress,
  moduleId: string,
  nodeId: string
): LearningProgress {
  const current = progress.masteredNodeIds[moduleId] || [];
  const exists = current.includes(nodeId);
  const nextIds = exists
    ? current.filter((id) => id !== nodeId)
    : [...current, nodeId];

  const today = getTodayDateString();
  const studyDates = progress.studyDates.includes(today)
    ? progress.studyDates
    : [...progress.studyDates, today];

  const next: LearningProgress = {
    ...progress,
    masteredNodeIds: {
      ...progress.masteredNodeIds,
      [moduleId]: nextIds,
    },
    studyDates,
  };
  saveProgress(next);
  return next;
}

export function recordQuizAttempt(
  progress: LearningProgress,
  attempt: QuizAttempt
): LearningProgress {
  const today = getTodayDateString();
  const studyDates = progress.studyDates.includes(today)
    ? progress.studyDates
    : [...progress.studyDates, today];

  const next: LearningProgress = {
    ...progress,
    quizAttempts: [attempt, ...progress.quizAttempts].slice(0, 100),
    studyDates,
  };
  saveProgress(next);
  return next;
}

export function resetAllProgress(): LearningProgress {
  const fresh: LearningProgress = {
    masteredNodeIds: {},
    quizAttempts: [],
    lastActiveModuleId: BUILTIN_GRAPH_MODULE.id,
    studyDates: [getTodayDateString()],
  };
  saveProgress(fresh);
  return fresh;
}
