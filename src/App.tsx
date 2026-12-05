import { useState } from 'react';
import { Upload } from 'lucide-react';
import { CurriculumView } from './components/CurriculumView';
import { MindMapExplorer } from './components/MindMapExplorer';
import { ProgressDashboard } from './components/ProgressDashboard';
import { QuizEngine } from './components/QuizEngine';
import { UploadMaterialModal } from './components/UploadMaterialModal';
import { LearningProgress, QuizAttempt, StudyModule } from './types/matdis';
import {
  deleteCustomModule,
  loadAllModules,
  loadProgress,
  recordQuizAttempt,
  resetAllProgress,
  saveCustomModule,
  saveProgress,
  toggleMasteredNode,
} from './utils/storage';

type ActiveTab = 'curriculum' | 'mindmap' | 'quiz' | 'progress';

export default function App() {
  const [modules, setModules] = useState<StudyModule[]>(() => loadAllModules());
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());
  const [activeModuleId, setActiveModuleId] = useState<string>(() => {
    const loadedModules = loadAllModules();
    const loadedProg = loadProgress();
    const exists = loadedModules.some((m) => m.id === loadedProg.lastActiveModuleId);
    return exists ? loadedProg.lastActiveModuleId : loadedModules[0].id;
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('curriculum');
  const [quizChapterId, setQuizChapterId] = useState<string>('all');
  const [uploadOpen, setUploadOpen] = useState<boolean>(false);

  const activeModule =
    modules.find((m) => m.id === activeModuleId) || modules[0];

  const handleSelectModule = (moduleId: string) => {
    setActiveModuleId(moduleId);
    setQuizChapterId('all');
    const nextProgress = { ...progress, lastActiveModuleId: moduleId };
    setProgress(nextProgress);
    saveProgress(nextProgress);
  };

  const handleModuleCreated = (newModule: StudyModule) => {
    const updated = saveCustomModule(newModule);
    setModules(updated);
    handleSelectModule(newModule.id);
    setActiveTab('mindmap');
  };

  const handleDeleteModule = (moduleId: string) => {
    const updated = deleteCustomModule(moduleId);
    setModules(updated);
    if (activeModuleId === moduleId) {
      handleSelectModule(updated[0].id);
    }
  };

  const handleToggleMastered = (nodeId: string) => {
    const next = toggleMasteredNode(progress, activeModule.id, nodeId);
    setProgress(next);
  };

  const handleRecordAttempt = (attempt: QuizAttempt) => {
    const next = recordQuizAttempt(progress, attempt);
    setProgress(next);
  };

  const handleResetProgress = () => {
    const fresh = resetAllProgress();
    setProgress(fresh);
  };

  const handleStartQuiz = (chapterId: string) => {
    setQuizChapterId(chapterId);
    setActiveTab('quiz');
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'curriculum', label: 'Kurikulum' },
    { id: 'mindmap', label: 'Peta Konsep' },
    { id: 'quiz', label: 'Kuis' },
    { id: 'progress', label: 'Progres' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('curriculum')}
            className="text-lg font-bold tracking-tight text-[#0F172A] font-display whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0284C7]"
          >
            MatdisLab
          </button>

          {/* Zone 2: 4 single-line text navigation links */}
          <nav className="flex items-center gap-5 sm:gap-7 overflow-x-auto" aria-label="Navigasi utama">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'border-[#0284C7] text-[#0F172A]'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#0284C7] rounded-lg hover:bg-[#0369A1] transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Unggah Materi</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7">
        {activeTab === 'curriculum' && (
          <CurriculumView
            modules={modules}
            activeModule={activeModule}
            progress={progress}
            onSelectModule={handleSelectModule}
            onDeleteModule={handleDeleteModule}
            onOpenUpload={() => setUploadOpen(true)}
            onOpenMindMap={() => setActiveTab('mindmap')}
            onStartQuiz={handleStartQuiz}
          />
        )}

        {activeTab === 'mindmap' && (
          <MindMapExplorer
            module={activeModule}
            masteredIds={progress.masteredNodeIds[activeModule.id] || []}
            onToggleMastered={handleToggleMastered}
            onStartChapterQuiz={handleStartQuiz}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizEngine
            module={activeModule}
            initialChapterId={quizChapterId}
            onRecordAttempt={handleRecordAttempt}
            onOpenProgress={() => setActiveTab('progress')}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressDashboard
            modules={modules}
            activeModule={activeModule}
            progress={progress}
            onSelectModule={handleSelectModule}
            onStartChapterQuiz={handleStartQuiz}
            onOpenMindMap={() => setActiveTab('mindmap')}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* Minimal Academic Footer */}
      <footer className="border-t border-[#E2E8F0] bg-[#FFFFFF] py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>MatdisLab · Media Belajar Matematika Diskrit Interaktif</span>
          <span>Data progres tersimpan lokal di browser</span>
        </div>
      </footer>

      <UploadMaterialModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onModuleCreated={handleModuleCreated}
      />
    </div>
  );
}
