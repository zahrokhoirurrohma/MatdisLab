import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  ArrowRight,
  Award,
} from 'lucide-react';
import {
  QuizAttempt,
  QuizBreakdown,
  QuizFormat,
  QuizQuestion,
  StudyModule,
} from '../types/matdis';
import { InteractiveGraphCanvas } from './InteractiveGraphCanvas';

interface QuizEngineProps {
  module: StudyModule;
  initialChapterId?: string;
  onRecordAttempt: (attempt: QuizAttempt) => void;
  onOpenProgress: () => void;
}

const FORMAT_LABEL: Record<QuizFormat, string> = {
  multiple_choice: 'Pilihan Ganda',
  short_answer: 'Isian Singkat',
  graph_case: 'Studi Kasus Graf',
};

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/；/g, ';');
}

export const QuizEngine: React.FC<QuizEngineProps> = ({
  module,
  initialChapterId = 'all',
  onRecordAttempt,
  onOpenProgress,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<string>(initialChapterId);
  const [formatFilter, setFormatFilter] = useState<'all' | QuizFormat>('all');
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // Per-question answer states
  const [mcChoice, setMcChoice] = useState<number | null>(null);
  const [textAnswer, setTextAnswer] = useState<string>('');
  const [selectedVertices, setSelectedVertices] = useState<string[]>([]);
  const [matrixValues, setMatrixValues] = useState<number[][]>([]);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Evaluation state for current question
  const [checked, setChecked] = useState<boolean>(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState<boolean>(false);

  // Session results tracking
  const [sessionResults, setSessionResults] = useState<
    Record<string, { type: QuizFormat; correct: boolean }>
  >({});
  const [sessionCompleted, setSessionCompleted] = useState<boolean>(false);

  useEffect(() => {
    setSelectedChapterId(initialChapterId);
  }, [initialChapterId, module.id]);

  const activeQuestions = useMemo(() => {
    return module.quizzes.filter((q) => {
      if (selectedChapterId !== 'all' && q.chapterId !== selectedChapterId) return false;
      if (formatFilter !== 'all' && q.type !== formatFilter) return false;
      return true;
    });
  }, [module.quizzes, selectedChapterId, formatFilter]);

  const currentQuestion: QuizQuestion | undefined = activeQuestions[currentIndex];

  // Reset per-question inputs when question changes
  useEffect(() => {
    setMcChoice(null);
    setTextAnswer('');
    setSelectedVertices([]);
    setShowHint(false);
    setChecked(false);
    setIsCurrentCorrect(false);

    if (currentQuestion?.matrixConfig) {
      const rows = currentQuestion.matrixConfig.rowLabels.length;
      const cols = currentQuestion.matrixConfig.colLabels.length;
      setMatrixValues(Array.from({ length: rows }, () => Array(cols).fill(0)));
    } else {
      setMatrixValues([]);
    }
  }, [currentQuestion?.id, selectedChapterId, formatFilter, module.id]);

  const resetSession = (newChapterId?: string, newFormat?: 'all' | QuizFormat) => {
    if (newChapterId !== undefined) setSelectedChapterId(newChapterId);
    if (newFormat !== undefined) setFormatFilter(newFormat);
    setCurrentIndex(0);
    setSessionResults({});
    setSessionCompleted(false);
    setChecked(false);
  };

  const toggleVertex = (vertexId: string) => {
    setSelectedVertices((prev) =>
      prev.includes(vertexId) ? prev.filter((id) => id !== vertexId) : [...prev, vertexId]
    );
  };

  const toggleMatrixCell = (r: number, c: number) => {
    if (checked) return;
    setMatrixValues((prev) => {
      const next = prev.map((row) => [...row]);
      const maxVal = currentQuestion?.matrixConfig?.kind === 'incidence' ? 2 : 1;
      next[r][c] = (next[r][c] + 1) % (maxVal + 1);
      return next;
    });
  };

  const canSubmit = useMemo(() => {
    if (!currentQuestion || checked) return false;
    if (currentQuestion.type === 'multiple_choice') {
      return mcChoice !== null;
    }
    if (currentQuestion.type === 'short_answer') {
      return textAnswer.trim().length > 0;
    }
    if (currentQuestion.type === 'graph_case') {
      if (currentQuestion.caseTask === 'select_vertices') {
        return selectedVertices.length > 0;
      }
      if (currentQuestion.caseTask === 'matrix_entry') {
        return matrixValues.length > 0;
      }
      return textAnswer.trim().length > 0;
    }
    return false;
  }, [currentQuestion, checked, mcChoice, textAnswer, selectedVertices, matrixValues]);

  const handleCheckAnswer = () => {
    if (!currentQuestion) return;

    let correct = false;

    if (currentQuestion.type === 'multiple_choice') {
      correct = mcChoice === currentQuestion.correctIndex;
    } else if (currentQuestion.type === 'short_answer') {
      const normalized = normalizeAnswer(textAnswer);
      correct = (currentQuestion.acceptedAnswers || []).some(
        (ans) => normalizeAnswer(ans) === normalized
      );
    } else if (currentQuestion.type === 'graph_case') {
      if (currentQuestion.caseTask === 'select_vertices') {
        const expected = [...(currentQuestion.targetVertices || [])].sort();
        const actual = [...selectedVertices].sort();
        correct =
          expected.length === actual.length &&
          expected.every((val, idx) => val === actual[idx]);
      } else if (currentQuestion.caseTask === 'matrix_entry' && currentQuestion.matrixConfig) {
        const expected = currentQuestion.matrixConfig.expectedMatrix;
        correct = expected.every((row, rIdx) =>
          row.every((val, cIdx) => matrixValues[rIdx]?.[cIdx] === val)
        );
      } else {
        const normalized = normalizeAnswer(textAnswer);
        correct = (currentQuestion.acceptedAnswers || []).some(
          (ans) => normalizeAnswer(ans) === normalized
        );
      }
    }

    setChecked(true);
    setIsCurrentCorrect(correct);
    setSessionResults((prev) => ({
      ...prev,
      [currentQuestion.id]: { type: currentQuestion.type, correct },
    }));
  };

  const handleNextOrFinish = () => {
    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex((i) => i + 1);
      return;
    }

    // Complete session and record attempt
    const breakdown: QuizBreakdown = {
      multiple_choice: { correct: 0, total: 0 },
      short_answer: { correct: 0, total: 0 },
      graph_case: { correct: 0, total: 0 },
    };

    let totalCorrect = 0;
    activeQuestions.forEach((q) => {
      const res = sessionResults[q.id];
      breakdown[q.type].total += 1;
      if (res?.correct) {
        breakdown[q.type].correct += 1;
        totalCorrect += 1;
      }
    });

    const maxScore = activeQuestions.length;
    const percentage = maxScore > 0 ? Math.round((totalCorrect / maxScore) * 100) : 0;
    const chapterObj = module.chapters.find((c) => c.id === selectedChapterId);

    onRecordAttempt({
      id: `att-${Date.now()}`,
      moduleId: module.id,
      chapterId: selectedChapterId,
      chapterTitle:
        selectedChapterId === 'all'
          ? `Semua Bab (${module.title})`
          : chapterObj?.title || 'Bab Terpilih',
      score: totalCorrect,
      maxScore,
      percentage,
      breakdown,
      timestamp: new Date().toISOString(),
    });

    setSessionCompleted(true);
  };

  const currentChapter = currentQuestion
    ? module.chapters.find((c) => c.id === currentQuestion.chapterId)
    : undefined;

  const answeredCorrectCount = Object.values(sessionResults).filter((r) => r.correct).length;

  return (
    <div className="space-y-5">
      {/* Filter & Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedChapterId}
            onChange={(e) => resetSession(e.target.value, undefined)}
            aria-label="Pilih bab kuis"
            className="px-3 py-1.5 text-sm rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
          >
            <option value="all">Semua Bab ({module.quizzes.length} Soal)</option>
            {module.chapters.map((ch) => {
              const count = module.quizzes.filter((q) => q.chapterId === ch.id).length;
              return (
                <option key={ch.id} value={ch.id}>
                  {ch.title} ({count})
                </option>
              );
            })}
          </select>

          <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg">
            {(['all', 'multiple_choice', 'short_answer', 'graph_case'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => resetSession(undefined, fmt)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  formatFilter === fmt
                    ? 'bg-[#FFFFFF] text-[#0F172A] shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {fmt === 'all' ? 'Semua Format' : FORMAT_LABEL[fmt]}
              </button>
            ))}
          </div>
        </div>

        {activeQuestions.length > 0 && !sessionCompleted && (
          <div className="flex items-center gap-3 text-xs text-[#475569] font-mono tabular-nums">
            <span>
              Soal <strong className="text-[#0F172A]">{currentIndex + 1}</strong>/{activeQuestions.length}
            </span>
            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
            <span>
              Benar: <strong className="text-[#059669]">{answeredCorrectCount}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Empty state if filter yields 0 questions */}
      {activeQuestions.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center space-y-3">
          <p className="text-sm text-[#475569]">
            Belum ada soal untuk kombinasi bab dan format yang dipilih.
          </p>
          <button
            type="button"
            onClick={() => resetSession('all', 'all')}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-[#0284C7] text-white hover:bg-[#0369A1] transition-colors"
          >
            Tampilkan Semua Soal
          </button>
        </div>
      ) : sessionCompleted ? (
        /* Completion Summary Card */
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 max-w-2xl mx-auto space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-[#0284C7]">Sesi Latihan Selesai</div>
              <h2 className="text-2xl font-semibold text-[#0F172A]">
                Hasil Evaluasi Pemahaman
              </h2>
              <p className="text-sm text-[#64748B]">
                {selectedChapterId === 'all'
                  ? module.title
                  : module.chapters.find((c) => c.id === selectedChapterId)?.title}
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
              <Award className="w-5 h-5 text-[#0284C7]" />
              <span className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
                {Math.round((answeredCorrectCount / activeQuestions.length) * 100)}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['multiple_choice', 'short_answer', 'graph_case'] as QuizFormat[]).map((fmt) => {
              const items = activeQuestions.filter((q) => q.type === fmt);
              const correct = items.filter((q) => sessionResults[q.id]?.correct).length;
              return (
                <div
                  key={fmt}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1"
                >
                  <div className="text-xs text-[#64748B]">{FORMAT_LABEL[fmt]}</div>
                  <div className="text-lg font-semibold font-mono tabular-nums text-[#0F172A]">
                    {items.length > 0 ? `${correct}/${items.length} Benar` : '—'}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => resetSession()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulangi Sesi Ini</span>
            </button>
            <button
              type="button"
              onClick={onOpenProgress}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium bg-[#0284C7] text-white hover:bg-[#0369A1] transition-colors"
            >
              <span>Lihat Rekap Progres Belajar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : currentQuestion ? (
        /* Active Question Workspace */
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] overflow-hidden">
          {/* Thin progress strip */}
          <div className="h-1 w-full bg-[#F1F5F9]">
            <div
              className="h-full bg-[#0284C7] transition-all duration-200"
              style={{
                width: `${((currentIndex + (checked ? 1 : 0)) / activeQuestions.length) * 100}%`,
              }}
            />
          </div>

          <div className="p-6 space-y-6">
            {/* Unboxed Metadata Line */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
              <div className="flex items-center gap-2">
                <span>{currentChapter?.title || 'Materi'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#0284C7]">
                  {FORMAT_LABEL[currentQuestion.type]}
                </span>
                <span aria-hidden="true">·</span>
                <span>Tingkat {currentQuestion.difficulty}</span>
              </div>

              {currentQuestion.hint && !checked && (
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] hover:text-[#0284C7] transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showHint ? 'Sembunyikan Petunjuk' : 'Lihat Petunjuk'}</span>
                </button>
              )}
            </div>

            {/* Prompt */}
            <h3 className="text-lg font-semibold text-[#0F172A] leading-relaxed whitespace-pre-line max-w-4xl">
              {currentQuestion.prompt}
            </h3>

            {showHint && currentQuestion.hint && (
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#475569]">
                Petunjuk: {currentQuestion.hint}
              </div>
            )}

            {/* Visual Graph & Interaction Area */}
            {currentQuestion.graphData && (
              <div
                className={
                  currentQuestion.caseTask === 'matrix_entry'
                    ? 'grid grid-cols-1 lg:grid-cols-2 gap-6 items-start'
                    : 'max-w-lg'
                }
              >
                <InteractiveGraphCanvas
                  graph={currentQuestion.graphData}
                  mode={
                    currentQuestion.caseTask === 'select_vertices'
                      ? 'select_vertices'
                      : 'highlight_only'
                  }
                  selectedVertices={selectedVertices}
                  onToggleVertex={toggleVertex}
                  correctVertices={currentQuestion.targetVertices || []}
                  showEvaluation={checked}
                />

                {/* Matrix Entry Grid for matrix_entry case */}
                {currentQuestion.caseTask === 'matrix_entry' && currentQuestion.matrixConfig && (
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#475569]">
                      <span className="font-medium text-[#0F172A]">
                        {currentQuestion.matrixConfig.kind === 'adjacency'
                          ? 'Matriks Ketetanggaan A_G'
                          : 'Matriks Insidensi B_G'}
                      </span>
                      <span>Klik sel untuk mengubah nilai (0 / 1)</span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="mx-auto border-collapse font-mono tabular-nums text-sm">
                        <thead>
                          <tr>
                            <th className="w-9 h-9" />
                            {currentQuestion.matrixConfig.colLabels.map((col) => (
                              <th
                                key={col}
                                className="w-11 h-9 text-center font-medium text-[#64748B]"
                              >
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {currentQuestion.matrixConfig.rowLabels.map((rowLabel, rIdx) => (
                            <tr key={rowLabel}>
                              <td className="w-9 h-11 text-center font-medium text-[#64748B]">
                                {rowLabel}
                              </td>
                              {currentQuestion.matrixConfig!.colLabels.map((colLabel, cIdx) => {
                                const val = matrixValues[rIdx]?.[cIdx] ?? 0;
                                const expected =
                                  currentQuestion.matrixConfig!.expectedMatrix[rIdx]?.[cIdx] ?? 0;
                                const isCellCorrect = val === expected;

                                return (
                                  <td key={`${rIdx}-${cIdx}`} className="p-1">
                                    <button
                                      type="button"
                                      onClick={() => toggleMatrixCell(rIdx, cIdx)}
                                      disabled={checked}
                                      aria-label={`Baris ${rowLabel} kolom ${colLabel}`}
                                      className={`w-10 h-10 rounded-lg border font-semibold transition-colors ${
                                        checked
                                          ? isCellCorrect
                                            ? 'bg-[#ECFDF5] border-[#059669] text-[#047857]'
                                            : 'bg-[#FEF2F2] border-[#DC2626] text-[#B91C1C]'
                                          : val > 0
                                            ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0369A1]'
                                            : 'bg-[#FFFFFF] border-[#CBD5E1] text-[#475569] hover:border-[#0284C7]'
                                      }`}
                                    >
                                      {val}
                                    </button>
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Answer Input Controls */}
            {currentQuestion.type === 'multiple_choice' && currentQuestion.options && (
              <div className="grid grid-cols-1 gap-2.5 max-w-2xl">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = mcChoice === idx;
                  const isCorrectOpt = currentQuestion.correctIndex === idx;
                  const letter = String.fromCharCode(65 + idx);

                  let cardStyle =
                    'border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:border-[#94A3B8]';
                  if (checked) {
                    if (isCorrectOpt) {
                      cardStyle = 'border-[#059669] bg-[#ECFDF5] text-[#065F46]';
                    } else if (isSelected && !isCorrectOpt) {
                      cardStyle = 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
                    } else {
                      cardStyle = 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]';
                    }
                  } else if (isSelected) {
                    cardStyle = 'border-[#0284C7] bg-[#F0F9FF] text-[#0C4A6E]';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={checked}
                      onClick={() => setMcChoice(idx)}
                      className={`flex items-center justify-between gap-3 w-full text-left px-4 py-3 rounded-xl border transition-colors ${cardStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-semibold w-6 h-6 rounded-md border border-current/25 flex items-center justify-center shrink-0">
                          {letter}
                        </span>
                        <span className="text-sm leading-snug">{opt}</span>
                      </div>
                      {checked && isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                      )}
                      {checked && isSelected && !isCorrectOpt && (
                        <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {(currentQuestion.type === 'short_answer' ||
              (currentQuestion.type === 'graph_case' &&
                currentQuestion.caseTask === 'count_value')) && (
              <div className="max-w-md space-y-2">
                <label
                  htmlFor="short-answer-input"
                  className="block text-xs font-medium text-[#475569]"
                >
                  Jawaban Anda
                </label>
                <input
                  id="short-answer-input"
                  type="text"
                  value={textAnswer}
                  onChange={(e) => setTextAnswer(e.target.value)}
                  disabled={checked}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && canSubmit) {
                      handleCheckAnswer();
                    }
                  }}
                  placeholder={currentQuestion.placeholder || 'Ketik jawaban...'}
                  className="w-full px-4 py-2.5 text-sm font-mono rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] disabled:opacity-75"
                />
                {checked && !isCurrentCorrect && currentQuestion.acceptedAnswers && (
                  <div className="text-xs font-mono text-[#047857]">
                    Jawaban yang diterima: {currentQuestion.acceptedAnswers[0]}
                  </div>
                )}
              </div>
            )}

            {/* Evaluation Feedback Box */}
            {checked && (
              <div
                className={`rounded-xl border p-4 space-y-1.5 ${
                  isCurrentCorrect
                    ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  {isCurrentCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                      <span>Jawaban Benar</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                      <span>Belum Tepat</span>
                    </>
                  )}
                </div>
                <p className="text-sm leading-relaxed opacity-95">{currentQuestion.explanation}</p>
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
              <div className="text-xs text-[#64748B]">
                {currentQuestion.type === 'graph_case' &&
                  currentQuestion.caseTask === 'select_vertices' &&
                  !checked &&
                  'Klik simpul pada graf di atas untuk menandai jawabanmu.'}
              </div>

              {!checked ? (
                <button
                  type="button"
                  onClick={handleCheckAnswer}
                  disabled={!canSubmit}
                  className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#0284C7] text-white hover:bg-[#0369A1] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  Periksa Jawaban
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextOrFinish}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#0F172A] text-white hover:bg-[#1E293B] transition-colors"
                >
                  <span>
                    {currentIndex + 1 < activeQuestions.length
                      ? 'Soal Berikutnya'
                      : 'Selesaikan Kuis'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
