import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  ClipboardCheck,
  Flame,
  History,
  Home,
  Rocket,
} from 'lucide-react';
import { GothicHomeView, HubSection } from './components/GothicHomeView';
import { HistoryPanel } from './components/HistoryPanel';
import { MaterialsGalleryView } from './components/MaterialsGalleryView';
import { McKenzieHubModule } from './components/McKenzieHubModule';
import { StandaloneNDIModule } from './components/StandaloneNDIModule';
import { StarfighterArcadeView } from './components/StarfighterArcadeView';
import {
  NDIAssessmentResult,
  TrainingSessionRecord,
  UserProfile,
} from './types/clinical';
import { MaterialsManifest } from './types/materials';
import { EMPTY_MANIFEST, fetchPublicManifest } from './utils/githubMaterials';
import {
  appendNDIResult,
  appendTrainingSession,
  clearAllLocalData,
  EMPTY_PROFILE,
  loadNDIHistory,
  loadProfile,
  loadTrainingHistory,
  saveProfile,
} from './utils/storage';

function readSectionFromHash(): HubSection {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'ndi') return 'ndi';
  if (hash === 'mckenzie') return 'mckenzie';
  if (hash === 'starfighter') return 'starfighter';
  if (hash === 'materials') return 'materials';
  if (hash === 'history') return 'history';
  return 'home';
}

export function App() {
  const [section, setSection] = useState<HubSection>(() => readSectionFromHash());
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [ndiHistory, setNdiHistory] = useState<NDIAssessmentResult[]>(() => loadNDIHistory());
  const [trainingHistory, setTrainingHistory] = useState<TrainingSessionRecord[]>(() =>
    loadTrainingHistory()
  );
  const [manifest, setManifest] = useState<MaterialsManifest>(EMPTY_MANIFEST);
  const [loadingManifest, setLoadingManifest] = useState<boolean>(true);

  const latestNDI = ndiHistory[0] ?? null;

  const refreshMaterials = useCallback(async () => {
    setLoadingManifest(true);
    try {
      const data = await fetchPublicManifest();
      setManifest(data);
    } finally {
      setLoadingManifest(false);
    }
  }, []);

  useEffect(() => {
    void refreshMaterials();
  }, [refreshMaterials]);

  useEffect(() => {
    const onHashChange = () => setSection(readSectionFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (next: HubSection) => {
    setSection(next);
    const targetHash = next === 'home' ? '' : `#${next}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash || window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateProfile = (next: UserProfile) => {
    setProfile(next);
    saveProfile(next);
  };

  const handleCompleteNDI = (result: NDIAssessmentResult) => {
    const updated = appendNDIResult(result);
    setNdiHistory(updated);
  };

  const handleSaveTraining = (record: TrainingSessionRecord) => {
    const updated = appendTrainingSession(record);
    setTrainingHistory(updated);
  };

  const handleQuickFlag = () => {
    const flagged: UserProfile = {
      ...profile,
      redFlags: {
        progressiveArmNumbness: true,
        unsteadyGait: false,
        postTraumaPain: false,
      },
    };
    handleUpdateProfile(flagged);
    navigate('ndi');
  };

  const handleClearAll = () => {
    clearAllLocalData();
    setProfile(EMPTY_PROFILE);
    setNdiHistory([]);
    setTrainingHistory([]);
    navigate('home');
  };

  const navItems: { id: HubSection; label: string; icon: typeof Home }[] = [
    { id: 'home', label: '异闻录首页', icon: Home },
    { id: 'ndi', label: 'NDI 独立评估', icon: ClipboardCheck },
    { id: 'mckenzie', label: '麦肯基训练', icon: Activity },
    { id: 'starfighter', label: '星际战机', icon: Rocket },
    { id: 'materials', label: '课题资料馆', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Persistent Gothic Campfire Header */}
      <header className="sticky top-0 z-40 border-b-2 border-[#3A3127] bg-[#161210]/94 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#2C1F10] bg-gradient-to-b from-[#E7A448] to-[#C67A25] text-[#1A130C] shadow-[2px_3px_0_#0A0807]">
                <Flame className="h-5 w-5 animate-lantern" />
              </div>
              <div>
                <div className="text-sm sm:text-base font-extrabold tracking-tight text-[#F6ECD6] leading-none">
                  颈享安康 · 暗影护颈异闻录
                </div>
                <div className="mt-0.5 text-[11px] text-[#A89A82]">
                  NDI 独立评估 · 麦肯基序列 · 星际战机 · 资料典籍馆
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('history')}
              className={`sm:hidden inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                section === 'history'
                  ? 'border-[#E39B3E] bg-[#E39B3E] text-[#1A130C]'
                  : 'border-[#463B2F] bg-[#221D18] text-[#DFD1B7]'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>记录</span>
            </button>
          </div>

          <nav className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'border-[#E39B3E] bg-[#E39B3E] text-[#1A130C] shadow-[2px_2px_0_#0A0807]'
                      : 'border-[#41372C] bg-[#211C17] text-[#D8CBB3] hover:border-[#8D7659] hover:text-[#F6ECD6]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => navigate('history')}
              className={`hidden sm:inline-flex shrink-0 items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                section === 'history'
                  ? 'border-[#4CA08C] bg-[#3B8472] text-[#F6EFE0]'
                  : 'border-[#41372C] bg-[#211C17] text-[#B8AB94] hover:border-[#4CA08C]'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>记录</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 sm:pt-8">
        {section === 'home' && (
          <GothicHomeView
            latestNDI={latestNDI}
            trainingHistory={trainingHistory}
            materials={manifest.items}
            onNavigate={navigate}
          />
        )}

        {section === 'ndi' && (
          <div className="mx-auto max-w-3xl">
            <StandaloneNDIModule
              profile={profile}
              latestNDI={latestNDI}
              ndiCount={ndiHistory.length}
              onUpdateProfile={handleUpdateProfile}
              onCompleteNDI={handleCompleteNDI}
              onGoMcKenzie={() => navigate('mckenzie')}
              onGoStarfighter={() => navigate('starfighter')}
              onOpenHistory={() => navigate('history')}
            />
          </div>
        )}

        {section === 'mckenzie' && (
          <div className="mx-auto max-w-3xl">
            <McKenzieHubModule
              profile={profile}
              latestNDI={latestNDI}
              onSessionSaved={handleSaveTraining}
              onGoNDI={() => navigate('ndi')}
              onGoHistory={() => navigate('history')}
              onGoHome={() => navigate('home')}
              onFlagDiscomfort={handleQuickFlag}
            />
          </div>
        )}

        {section === 'starfighter' && (
          <div className="mx-auto max-w-4xl">
            <StarfighterArcadeView
              profile={profile}
              latestNDI={latestNDI}
              onSessionSaved={handleSaveTraining}
              onGoNDI={() => navigate('ndi')}
              onGoHistory={() => navigate('history')}
            />
          </div>
        )}

        {section === 'materials' && (
          <MaterialsGalleryView
            manifest={manifest}
            loading={loadingManifest}
            onRefresh={() => void refreshMaterials()}
            onJumpToNDI={() => navigate('ndi')}
          />
        )}

        {section === 'history' && (
          <div className="mx-auto max-w-3xl parchment-sheet p-4 sm:p-6 mb-10">
            <HistoryPanel
              profile={profile}
              ndiHistory={ndiHistory}
              trainingHistory={trainingHistory}
              onBack={() => navigate('home')}
              onClearAll={handleClearAll}
            />
          </div>
        )}
      </main>

      {/* Subtle Gothic Footer */}
      <footer className="border-t border-[#2E2720] bg-[#110E0C]/90 py-5 px-4 text-center text-[11px] text-[#8A7D68] space-y-1">
        <div>颈享安康 · 暗黑童话颈椎健康互动展示平台 · 免登录即开即用</div>
        <div className="text-[#6B6050]">
          仅供大创课题科普展示、临床序列引导与自我记录，不构成医疗诊断 · 广医五院康复医学科/骨科参考框架
        </div>
      </footer>
    </div>
  );
}

export default App;
