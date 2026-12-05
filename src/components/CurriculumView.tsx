import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileUp,
  GitBranch,
  HelpCircle,
  Trash2,
} from 'lucide-react';
import { LearningProgress, StudyModule } from '../types/matdis';

interface CurriculumViewProps {
  modules: StudyModule[];
  activeModule: StudyModule;
  progress: LearningProgress;
  onSelectModule: (moduleId: string) => void;
  onDeleteModule: (moduleId: string) => void;
  onOpenUpload: () => void;
  onOpenMindMap: () => void;
  onStartQuiz: (chapterId: string) => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  modules,
  activeModule,
  progress,
  onSelectModule,
  onDeleteModule,
  onOpenUpload,
  onOpenMindMap,
  onStartQuiz,
}) => {
  const masteredForActive = progress.masteredNodeIds[activeModule.id] || [];
  const conceptNodes = activeModule.mindMapNodes.filter((n) => n.category !== 'root');
  const masteredCount = conceptNodes.filter((n) => masteredForActive.includes(n.id)).length;
  const masteryPct =
    conceptNodes.length > 0 ? Math.round((masteredCount / conceptNodes.length) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Hero / Active Module Overview */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 items-stretch">
          <div className="space-y-5 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                <span>
                  {activeModule.sourceType === 'builtin' ? 'Modul Bawaan' : 'Materi Unggahan'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeModule.chapters.length} Bab</span>
                <span aria-hidden="true">·</span>
                <span>{conceptNodes.length} Konsep Mind Map</span>
                <span aria-hidden="true">·</span>
                <span>{activeModule.quizzes.length} Soal Latihan</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] text-balance">
                {activeModule.title}
              </h1>

              <p className="text-base text-[#475569] leading-relaxed max-w-2xl">
                {activeModule.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenMindMap}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#0284C7] text-white hover:bg-[#0369A1] transition-colors whitespace-nowrap"
              >
                <GitBranch className="w-4 h-4" />
                <span>Buka Mind Map Konsep</span>
              </button>

              <button
                type="button"
                onClick={() => onStartQuiz('all')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
              >
                <HelpCircle className="w-4 h-4 text-[#0284C7]" />
                <span>Mulai Kuis Campuran</span>
              </button>
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
                <span>Progres Penguasaan Modul</span>
                <span className="font-mono tabular-nums text-[#0F172A]">{masteryPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full bg-[#0284C7] rounded-full transition-all duration-200"
                  style={{ width: `${masteryPct}%` }}
                />
              </div>
              <p className="text-xs text-[#64748B] tabular-nums">
                {masteredCount} dari {conceptNodes.length} konsep pada Mind Map telah ditandai paham.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
              <div className="text-xs font-medium text-[#0F172A]">
                Punya slide PDF atau catatan Matdis lain?
              </div>
              <button
                type="button"
                onClick={onOpenUpload}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#0284C7] hover:text-[#0284C7] transition-colors"
              >
                <FileUp className="w-3.5 h-3.5" />
                <span>Unggah Materi Baru (PDF / Teks / Gambar)</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Module Library Selector (when multiple modules exist or to browse) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#0F172A]">Daftar Modul Tersedia</h2>
          <span className="text-xs text-[#64748B] tabular-nums">
            {modules.length} modul tersimpan lokal
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const isSelected = mod.id === activeModule.id;
            const modConcepts = mod.mindMapNodes.filter((n) => n.category !== 'root');
            const modMastered = (progress.masteredNodeIds[mod.id] || []).filter((id) =>
              modConcepts.some((c) => c.id === id)
            ).length;

            return (
              <div
                key={mod.id}
                onClick={() => onSelectModule(mod.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectModule(mod.id);
                  }
                }}
                className={`rounded-xl border p-4 text-left transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'border-[#0284C7] bg-[#F0F9FF]/60'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#94A3B8]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span>
                      {mod.sourceType === 'builtin' ? 'Modul Bawaan' : 'Unggahan Pengguna'} ·{' '}
                      {mod.chapters.length} Bab
                    </span>
                    {mod.sourceType === 'uploaded' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteModule(mod.id);
                        }}
                        title="Hapus modul"
                        className="p-1 rounded text-[#94A3B8] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="text-base font-semibold text-[#0F172A] line-clamp-1">
                    {mod.title}
                  </div>
                  <p className="text-xs text-[#475569] line-clamp-2 leading-relaxed">
                    {mod.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]/80 text-xs">
                  <span className="font-mono tabular-nums text-[#475569]">
                    {modMastered}/{modConcepts.length} konsep paham
                  </span>
                  <span className="font-medium text-[#0284C7]">
                    {isSelected ? 'Sedang Aktif' : 'Pilih Modul'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Chapter Breakdown */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">Struktur Bab & Rumus Kunci</h2>
            <p className="text-xs text-[#64748B]">
              Pelajari ringkasan setiap bab atau langsung uji pemahaman dengan kuis interaktif.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeModule.chapters.map((chapter) => {
            const chNodes = activeModule.mindMapNodes.filter(
              (n) => n.chapterId === chapter.id && n.category !== 'root'
            );
            const chMastered = chNodes.filter((n) => masteredForActive.includes(n.id)).length;
            const chQuizzes = activeModule.quizzes.filter((q) => q.chapterId === chapter.id).length;

            return (
              <article
                key={chapter.id}
                className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span className="font-mono tabular-nums">
                      {chNodes.length} konsep · {chQuizzes} soal kuis
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#059669]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span className="tabular-nums">
                        {chMastered}/{chNodes.length} Paham
                      </span>
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-[#0F172A]">{chapter.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{chapter.summary}</p>

                  {chapter.keyFormulas.length > 0 && (
                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1">
                      <div className="text-[11px] font-medium text-[#64748B]">
                        Notasi & Rumus Penting
                      </div>
                      <ul className="space-y-1">
                        {chapter.keyFormulas.slice(0, 4).map((formula, i) => (
                          <li key={i} className="font-mono text-xs text-[#0F172A]">
                            {formula}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={onOpenMindMap}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Lihat di Mind Map</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onStartQuiz(chapter.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#F0F9FF] text-[#0369A1] hover:bg-[#E0F2FE] transition-colors whitespace-nowrap"
                  >
                    <span>Latihan Bab Ini</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
