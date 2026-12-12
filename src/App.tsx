import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CalendarClock,
  Home,
  LogOut,
  Rocket,
  Stethoscope,
} from 'lucide-react';
import { HomeDashboardView, MainTab } from './components/HomeDashboardView';
import { McKenzieHubModule } from './components/McKenzieHubModule';
import { NDIFollowUpHub } from './components/NDIFollowUpHub';
import { PatientLoginView } from './components/PatientLoginView';
import { StarfighterArcadeView } from './components/StarfighterArcadeView';
import {
  NDIAssessmentResult,
  PatientAccount,
  TrainingSessionRecord,
  UserProfile,
} from './types/clinical';
import { MaterialsManifest } from './types/materials';
import { EMPTY_MANIFEST, fetchPublicManifest } from './utils/githubMaterials';
import {
  appendNDIResult,
  appendTrainingSession,
  EMPTY_PROFILE,
  loadAllAccounts,
  loadCurrentAccount,
  loadNDIHistory,
  loadProfile,
  loadTrainingHistory,
  loginOrCreateAccount,
  logoutAccount,
  saveProfile,
} from './utils/storage';

function readTabFromHash(): MainTab {
  const h = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (h === 'ndi' || h === 'followup' || h === 'ndi_followup') return 'ndi_followup';
  if (h === 'mckenzie') return 'mckenzie';
  if (h === 'starfighter') return 'starfighter';
  return 'home';
}

export function App() {
  const [account, setAccount] = useState<PatientAccount | null>(() => loadCurrentAccount());
  const [existingAccounts, setExistingAccounts] = useState<PatientAccount[]>(() =>
    loadAllAccounts()
  );

  const [profile, setProfile] = useState<UserProfile>(() =>
    account ? loadProfile(account.accountKey) : EMPTY_PROFILE
  );
  const [ndiHistory, setNdiHistory] = useState<NDIAssessmentResult[]>(() =>
    account ? loadNDIHistory(account.accountKey) : []
  );
  const [trainingHistory, setTrainingHistory] = useState<TrainingSessionRecord[]>(() =>
    account ? loadTrainingHistory(account.accountKey) : []
  );

  const [tab, setTab] = useState<MainTab>(() => {
    const acc = loadCurrentAccount();
    if (!acc) return 'home';
    const history = loadNDIHistory(acc.accountKey);
    // First-time logged-in user without baseline NDI goes straight into assessment to get matched plan!
    if (history.length === 0) return 'ndi_followup';
    return readTabFromHash();
  });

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
    const onHash = () => {
      if (account) setTab(readTabFromHash());
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [account]);

  const navigate = (next: MainTab) => {
    setTab(next);
    const hashMap: Record<MainTab, string> = {
      home: '',
      ndi_followup: '#ndi',
      mckenzie: '#mckenzie',
      starfighter: '#starfighter',
    };
    const targetHash = hashMap[next];
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash || window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = (accountKey: string, displayName: string, consentAccepted: boolean) => {
    const loggedIn = loginOrCreateAccount(accountKey, displayName, consentAccepted);
    setAccount(loggedIn);
    setExistingAccounts(loadAllAccounts());

    const loadedProfile = loadProfile(loggedIn.accountKey);
    const loadedNDI = loadNDIHistory(loggedIn.accountKey);
    const loadedTrain = loadTrainingHistory(loggedIn.accountKey);
    setProfile(loadedProfile);
    setNdiHistory(loadedNDI);
    setTrainingHistory(loadedTrain);

    // Core closed loop: first-time patient fills discomfort + NDI assessment first to get tailored plan!
    if (loadedNDI.length === 0) {
      navigate('ndi_followup');
    } else {
      navigate('home');
    }
  };

  const handleLogout = () => {
    logoutAccount();
    setAccount(null);
    setProfile(EMPTY_PROFILE);
    setNdiHistory([]);
    setTrainingHistory([]);
    setExistingAccounts(loadAllAccounts());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateProfile = (next: UserProfile) => {
    if (!account) return;
    setProfile(next);
    saveProfile(account.accountKey, next);
  };

  const handleCompleteNDI = (result: NDIAssessmentResult) => {
    if (!account) return;
    const updated = appendNDIResult(account.accountKey, result);
    setNdiHistory(updated);
  };

  const handleSaveTraining = (record: TrainingSessionRecord) => {
    if (!account) return;
    const updated = appendTrainingSession(account.accountKey, record);
    setTrainingHistory(updated);
  };

  const navItems: { id: MainTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: '康复主页', icon: Home },
    { id: 'ndi_followup', label: 'NDI 长期随访', icon: CalendarClock },
    { id: 'starfighter', label: '星际护颈战机', icon: Rocket },
    { id: 'mckenzie', label: '麦肯基训练', icon: Activity },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Persistent Sky-Blue & Orange Clinical Header */}
      <header className="sticky top-0 z-40 border-b-2 border-[#B9DCF2] bg-white/92 backdrop-blur-md shadow-[0_4px_16px_rgba(14,116,179,0.06)]">
        <div className="mx-auto max-w-5xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => account && navigate('home')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1E3A5F] bg-gradient-to-br from-[#38BDF8] to-[#0284C7] text-white shadow-[2px_2px_0_#1E3A5F]">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-baseline gap-1.5 leading-none">
                  <span className="font-display-art text-xl font-bold">
                    <span className="brand-orange-grad">颈</span>
                    <span className="brand-blue-grad">享安康</span>
                  </span>
                  <span className="hidden sm:inline rounded-md bg-[#E0F2FE] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0369A1]">
                    广医五院康复宣教协同
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-[#5C7691]">
                  评估分层 · 康复小游戏 · 1/3/6月随访
                </div>
              </div>
            </button>

            {account && (
              <button
                type="button"
                onClick={handleLogout}
                className="sm:hidden inline-flex items-center gap-1 rounded-xl border border-[#C6E2F5] bg-[#F2FAFF] px-2.5 py-1.5 text-[11px] font-bold text-[#355575] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>切换账号</span>
              </button>
            )}
          </div>

          {account && (
            <nav className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                      active
                        ? 'border-[#1E3A5F] bg-[#0284C7] text-white shadow-[2px_2px_0_#1E3A5F]'
                        : 'border-[#CEE5F6] bg-[#F5FAFE] text-[#284768] hover:border-[#0284C7] hover:bg-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleLogout}
                title={`当前：${account.displayName} (${account.participantId})`}
                className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-2.5 py-1.5 text-xs font-bold text-[#C2410C] hover:bg-[#FFEDD5] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{account.displayName} · 切换</span>
              </button>
            </nav>
          )}
        </div>
      </header>

      {/* Main View Router */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 sm:pt-7">
        {!account ? (
          <PatientLoginView existingAccounts={existingAccounts} onLogin={handleLogin} />
        ) : (
          <>
            {tab === 'home' && (
              <HomeDashboardView
                account={account}
                profile={profile}
                ndiHistory={ndiHistory}
                trainingHistory={trainingHistory}
                manifest={manifest}
                loadingManifest={loadingManifest}
                onRefreshManifest={() => void refreshMaterials()}
                onNavigate={navigate}
              />
            )}

            {tab === 'ndi_followup' && (
              <div className="mx-auto max-w-4xl">
                <NDIFollowUpHub
                  account={account}
                  profile={profile}
                  ndiHistory={ndiHistory}
                  trainingHistory={trainingHistory}
                  startInBaselineFlow={ndiHistory.length === 0}
                  onUpdateProfile={handleUpdateProfile}
                  onCompleteNDI={handleCompleteNDI}
                  onGoHome={() => navigate('home')}
                  onGoMcKenzie={() => navigate('mckenzie')}
                  onGoStarfighter={() => navigate('starfighter')}
                />
              </div>
            )}

            {tab === 'mckenzie' && (
              <div className="mx-auto max-w-3xl">
                <McKenzieHubModule
                  profile={profile}
                  latestNDI={latestNDI}
                  onSessionSaved={handleSaveTraining}
                  onGoNDI={() => navigate('ndi_followup')}
                  onGoHome={() => navigate('home')}
                />
              </div>
            )}

            {tab === 'starfighter' && (
              <div className="mx-auto max-w-4xl">
                <StarfighterArcadeView
                  profile={profile}
                  latestNDI={latestNDI}
                  onGoNDI={() => navigate('ndi_followup')}
                  onGoHome={() => navigate('home')}
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* Clean Hospital-Blue Footer */}
      <footer className="border-t border-[#C5E2F5] bg-white/85 py-4 px-4 text-center text-[11px] text-[#5B7590] space-y-1">
        <div>颈享安康 · 颈椎分层自我管理与长期随访平台 · 广州医科大学附属第五医院康复宣教协同框架</div>
        <div className="text-[#7B93AB]">
          产品文案统一为“自我管理分层建议”，不做临床诊断、不承诺疗效 · 首次登录知情同意与去标识化本地记录
        </div>
      </footer>
    </div>
  );
}

export default App;
