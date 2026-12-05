import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, BookOpen } from 'lucide-react';
import { LearningProgress, QuizFormat, StudyModule } from '../types/matdis';

interface ProgressDashboardProps {
  modules: StudyModule[];
  activeModule: StudyModule;
  progress: LearningProgress;
  onSelectModule: (moduleId: string) => void;
  onStartChapterQuiz: (chapterId: string) => void;
  onOpenMindMap: () => void;
  onResetProgress: () => void;
}

const FORMAT_TITLE: Record<QuizFormat, string> = {
  multiple_choice: 'Pilihan Ganda',
  short_answer: 'Isian Singkat',
  graph_case: 'Studi Kasus Graf',
};

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  modules,
  activeModule,
  progress,
  onSelectModule,
  onStartChapterQuiz,
  onOpenMindMap,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const stats = useMemo(() => {
    const allConceptNodes = modules.flatMap((m) =>
      m.mindMapNodes.filter((n) => n.category !== 'root').map((n) => ({ moduleId: m.id, nodeId: n.id }))
    );
    const totalConcepts = allConceptNodes.length;
    const masteredConcepts = allConceptNodes.filter(({ moduleId, nodeId }) =>
      (progress.masteredNodeIds[moduleId] || []).includes(nodeId)
    ).length;

    const attempts = progress.quizAttempts;
    const avgScore =
      attempts.length > 0
        ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length)
        : 0;

    const formatTotals: Record<QuizFormat, { correct: number; total: number }> = {
      multiple_choice: { correct: 0, total: 0 },
      short_answer: { correct: 0, total: 0 },
      graph_case: { correct: 0, total: 0 },
    };

    attempts.forEach((att) => {
      (['multiple_choice', 'short_answer', 'graph_case'] as QuizFormat[]).forEach((fmt) => {
        formatTotals[fmt].correct += att.breakdown?.[fmt]?.correct || 0;
        formatTotals[fmt].total += att.breakdown?.[fmt]?.total || 0;
      });
    });

    return {
      totalConcepts,
      masteredConcepts,
      masteryPct: totalConcepts > 0 ? Math.round((masteredConcepts / totalConcepts) * 100) : 0,
      avgScore,
      totalAttempts: attempts.length,
      studyDaysCount: progress.studyDates.length,
      formatTotals,
    };
  }, [modules, progress]);

  const activeModuleMastered = progress.masteredNodeIds[activeModule.id] || [];

  const chapterMetrics = useMemo(() => {
    return activeModule.chapters.map((ch) => {
      const chNodes = activeModule.mindMapNodes.filter(
        (n) => n.chapterId === ch.id && n.category !== 'root'
      );
      const chMastered = chNodes.filter((n) => activeModuleMastered.includes(n.id)).length;
      const chAttempts = progress.quizAttempts.filter(
        (a) => a.moduleId === activeModule.id && a.chapterId === ch.id
      );
      const bestScore =
        chAttempts.length > 0 ? Math.max(...chAttempts.map((a) => a.percentage)) : null;

      return {
        chapter: ch,
        totalNodes: chNodes.length,
        masteredNodes: chMastered,
        masteryPct: chNodes.length > 0 ? Math.round((chMastered / chNodes.length) * 100) : 0,
        bestScore,
        attemptCount: chAttempts.length,
      };
    });
  }, [activeModule, activeModuleMastered, progress.quizAttempts]);

  return (
    <div className="space-y-6">
      {/* Top 4-column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 space-y-1">
          <div className="text-xs font-medium text-[#64748B]">Penguasaan Konsep</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
            {stats.masteryPct}%
          </div>
          <div className="text-xs text-[#475569] tabular-nums">
            {stats.masteredConcepts} dari {stats.totalConcepts} simpul mind map
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 space-y-1">
          <div className="text-xs font-medium text-[#64748B]">Rata-rata Skor Kuis</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
            {stats.totalAttempts > 0 ? `${stats.avgScore}%` : '—'}
          </div>
          <div className="text-xs text-[#475569] tabular-nums">
            Dari {stats.totalAttempts} sesi kuis tersimpan
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 space-y-1">
          <div className="text-xs font-medium text-[#64748B]">Total Modul Aktif</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
            {modules.length}
          </div>
          <div className="text-xs text-[#475569]">Tersimpan lokal di browser</div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 space-y-1">
          <div className="text-xs font-medium text-[#64748B]">Hari Belajar Tercatat</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
            {stats.studyDaysCount}
          </div>
          <div className="text-xs text-[#475569]">Konsistensi belajar Matdis</div>
        </div>
      </div>

      {/* Chapter Mastery Breakdown + Format Accuracy */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-5 items-start">
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Progres Per Bab</h2>
              <p className="text-xs text-[#64748B]">
                Pantau pemahaman konsep mind map dan nilai kuis terbaik di setiap bab.
              </p>
            </div>
            <select
              value={activeModule.id}
              onChange={(e) => onSelectModule(e.target.value)}
              aria-label="Pilih modul untuk dilihat progresnya"
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
            >
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {chapterMetrics.map(({ chapter, totalNodes, masteredNodes, masteryPct, bestScore }) => (
              <div
                key={chapter.id}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#0F172A]">{chapter.title}</span>
                    <span className="text-xs font-mono tabular-nums text-[#64748B]">
                      {masteredNodes}/{totalNodes} konsep ({masteryPct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className="h-full bg-[#0284C7] rounded-full transition-all duration-200"
                      style={{ width: `${masteryPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right min-w-[84px]">
                    <div className="text-[11px] text-[#64748B]">Skor Terbaik</div>
                    <div className="text-sm font-semibold font-mono tabular-nums text-[#0F172A]">
                      {bestScore !== null ? `${bestScore}%` : 'Belum ada'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartChapterQuiz(chapter.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0284C7] hover:text-[#0284C7] transition-colors whitespace-nowrap"
                  >
                    Latih Bab
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Format Accuracy & Actions */}
        <div className="space-y-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#0F172A]">Akurasi Per Format Soal</h2>
            <div className="space-y-3">
              {(['multiple_choice', 'short_answer', 'graph_case'] as QuizFormat[]).map((fmt) => {
                const { correct, total } = stats.formatTotals[fmt];
                const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
                return (
                  <div key={fmt} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#334155]">{FORMAT_TITLE[fmt]}</span>
                      <span className="font-mono tabular-nums text-[#64748B]">
                        {total > 0 ? `${correct}/${total} (${pct}%)` : 'Belum ada data'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full bg-[#059669] rounded-full transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onOpenMindMap}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0284C7] hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Pelajari Mind Map</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#DC2626] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Progres</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="font-medium text-[#DC2626] hover:underline"
                  >
                    Ya, Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-[#64748B] hover:underline"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quiz History */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 space-y-3">
            <h2 className="text-base font-semibold text-[#0F172A]">Riwayat Kuis Terbaru</h2>
            {progress.quizAttempts.length === 0 ? (
              <p className="text-xs text-[#64748B] py-4">
                Belum ada riwayat kuis. Selesaikan satu sesi kuis untuk mencatat perkembangan belajarmu.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {progress.quizAttempts.slice(0, 6).map((att) => (
                  <div
                    key={att.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[#0F172A] truncate">{att.chapterTitle}</div>
                      <div className="text-[#64748B] tabular-nums">
                        {new Date(att.timestamp).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                      <span className="text-[#475569]">
                        {att.score}/{att.maxScore}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          att.percentage >= 70 ? 'text-[#059669]' : 'text-[#D97706]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{att.percentage}%</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
