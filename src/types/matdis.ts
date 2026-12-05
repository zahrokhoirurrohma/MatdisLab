export interface GraphNode {
  id: string;
  label: string;
  x: number; // 0..320 coordinate space
  y: number; // 0..220 coordinate space
  partition?: 1 | 2;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  curvedOffset?: number;
}

export interface GraphSpec {
  title?: string;
  directed: boolean;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export type MindMapCategory = 'root' | 'topic' | 'definition' | 'theorem' | 'example';

export interface MindMapNode {
  id: string;
  chapterId: string;
  parentId: string | null;
  label: string;
  category: MindMapCategory;
  summary: string;
  formalDefinition?: string;
  notation?: string;
  example?: string;
  graphVisual?: GraphSpec;
}

export interface Chapter {
  id: string;
  order: number;
  title: string;
  summary: string;
  keyFormulas: string[];
}

export type QuizFormat = 'multiple_choice' | 'short_answer' | 'graph_case';
export type QuizDifficulty = 'Dasar' | 'Menengah' | 'Analisis';
export type GraphCaseTask = 'select_vertices' | 'count_value' | 'matrix_entry';

export interface MatrixConfig {
  kind: 'adjacency' | 'incidence';
  rowLabels: string[];
  colLabels: string[];
  expectedMatrix: number[][];
}

export interface QuizQuestion {
  id: string;
  chapterId: string;
  type: QuizFormat;
  difficulty: QuizDifficulty;
  prompt: string;
  explanation: string;
  graphData?: GraphSpec;
  // multiple_choice
  options?: string[];
  correctIndex?: number;
  // short_answer
  acceptedAnswers?: string[];
  placeholder?: string;
  hint?: string;
  // graph_case
  caseTask?: GraphCaseTask;
  targetVertices?: string[];
  matrixConfig?: MatrixConfig;
}

export interface StudyModule {
  id: string;
  title: string;
  subtitle: string;
  sourceType: 'builtin' | 'uploaded';
  sourceFileName?: string;
  createdAt: string;
  chapters: Chapter[];
  mindMapNodes: MindMapNode[];
  quizzes: QuizQuestion[];
}

export interface QuizBreakdown {
  multiple_choice: { correct: number; total: number };
  short_answer: { correct: number; total: number };
  graph_case: { correct: number; total: number };
}

export interface QuizAttempt {
  id: string;
  moduleId: string;
  chapterId: string; // 'all' or specific chapter id
  chapterTitle: string;
  score: number;
  maxScore: number;
  percentage: number;
  breakdown: QuizBreakdown;
  timestamp: string;
}

export interface LearningProgress {
  masteredNodeIds: Record<string, string[]>;
  quizAttempts: QuizAttempt[];
  lastActiveModuleId: string;
  studyDates: string[];
}
