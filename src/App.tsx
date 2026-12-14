import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { AppSplashWelcome } from './components/AppSplashWelcome';
import { BadgesAndCheckInView } from './components/BadgesAndCheckInView';
import { BrandPreloader } from './components/BrandPreloader';
import { GamesPickerView } from './components/GamesPickerView';
import { HospitalVideosView } from './components/HospitalVideosView';
import { IntakeForm } from './components/IntakeForm';
import { McKenzieHubModule } from './components/McKenzieHubModule';
import { MinimalAppHome } from './components/MinimalAppHome';
import { MinimalResultCard } from './components/MinimalResultCard';
import { NDIFollowUpHub } from './components/NDIFollowUpHub';
import { NDIQuiz } from './components/NDIQuiz';
import { RedFlagBlockView } from './components/RedFlagBlockView';
import { ReminderSettingsView } from './components/ReminderSettingsView';
import { StarfighterArcadeView } from './components/StarfighterArcadeView';
import {
  CheckInRecord,
  NDIAssessmentResult,
  PatientAccount,
  ReminderSettings,
  TrainingSessionRecord,
  UserProfile,
} from './types/clinical';
import { MaterialsManifest } from './types/materials';
import { EMPTY_MANIFEST, fetchPublicManifest } from './utils/githubMaterials';
import { calmAudio } from './utils/sound';
import {
  appendNDIResult,
  appendTrainingSession,
  DEFAULT_REMINDER_SETTINGS,
  EMPTY_PROFILE,
  loadAllAccounts,
  loadCheckIns,
  loadCurrentAccount,
  loadElderMode,
  loadNDIHistory,
  loadProfile,
  loadReminderSettings,
  loadTrainingHistory,
  loginOrCreateAccount,
  logoutAccount,
  recordTodayCheckIn,
  saveElderMode,
  saveProfile,
  saveReminderSettings,
} from './utils/storage';

type AppScreen =
  | 'splash'
  | 'onboard_intake'
  | 'onboard_redflag'
  | 'onboard_ndi'
  | 'onboard_result'
  | 'reminders'
  | 'home'
  | 'games'
  | 'mckenzie'
  | 'starfighter'
  | 'videos'
  | 'badges'
  | 'followup';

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
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>(() =>
    account ? loadCheckIns(account.accountKey) : []
  );
  const [reminder, setReminder] = useState<ReminderSettings>(() =>
    account ? loadReminderSettings(account.accountKey) : DEFAULT_REMINDER_SETTINGS
  );

  const [screen, setScreen] = useState<AppScreen>(() => {
    const acc = loadCurrentAccount();
    if (!acc) return 'splash';
    const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
    if (hash === 'ndi') return 'followup';
    if (hash === 'videos') return 'videos';
    if (hash === 'games') return 'games';
    return 'home';
  });

  const [manifest, setManifest] = useState<MaterialsManifest>(EMPTY_MANIFEST);
  const [loadingManifest, setLoadingManifest] = useState<boolean>(true);
  const [showPreloader, setShowPreloader] = useState<boolean>(true);
  const [elderMode, setElderMode] = useState<boolean>(() => loadElderMode());

  useEffect(() => {
    document.documentElement.classList.toggle('elder-mode', elderMode);
    saveElderMode(elderMode);
  }, [elderMode]);

  const handleToggleElderMode = () => setElderMode((prev) => !prev);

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

  const go = (next: AppScreen) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Automatic New-User Onboarding Entry (Splash -> Basic+RedFlags -> NDI -> Minimal Result -> Reminders -> Home)
  const handleEnterFromSplash = (
    accountKey: string,
    displayName: string,
    goStraightToHome: boolean
  ) => {
    const acc = loginOrCreateAccount(accountKey, displayName, true);
    setAccount(acc);
    setExistingAccounts(loadAllAccounts());

    const p = loadProfile(acc.accountKey);
    const n = loadNDIHistory(acc.accountKey);
    const t = loadTrainingHistory(acc.accountKey);
    const c = loadCheckIns(acc.accountKey);
    const r = loadReminderSettings(acc.accountKey);
    setProfile(p);
    setNdiHistory(n);
    setTrainingHistory(t);
    setCheckIns(c);
    setReminder(r);

    if (goStraightToHome || n.length > 0) {
      go('home');
    } else {
      go('onboard_intake');
    }
  };

  const handleLogout = () => {
    logoutAccount();
    setAccount(null);
    setProfile(EMPTY_PROFILE);
    setNdiHistory([]);
    setTrainingHistory([]);
    setCheckIns([]);
    setExistingAccounts(loadAllAccounts());
    go('splash');
  };

  const handleUpdateProfile = (next: UserProfile) => {
    if (!account) return;
    setProfile(next);
    saveProfile(account.accountKey, next);
  };

  const handleCompleteOnboardingNDI = (result: NDIAssessmentResult) => {
    if (!account) return;
    setNdiHistory(appendNDIResult(account.accountKey, result));
    setCheckIns(recordTodayCheckIn(account.accountKey, 'ndi'));
    go('onboard_result');
  };

  const handleCompleteFollowUpNDI = (result: NDIAssessmentResult) => {
    if (!account) return;
    setNdiHistory(appendNDIResult(account.accountKey, result));
    setCheckIns(recordTodayCheckIn(account.accountKey, 'ndi'));
  };

  const handleSaveTraining = (record: TrainingSessionRecord) => {
    if (!account) return;
    setTrainingHistory(appendTrainingSession(account.accountKey, record));
    if (!record.stoppedEarlyForDiscomfort) {
      setCheckIns(
        recordTodayCheckIn(account.accountKey, record.type === 'starfighter' ? 'starfighter' : 'mckenzie')
      );
    }
  };

  const handleEnterStarfighter = () => {
    if (account) {
      setCheckIns(recordTodayCheckIn(account.accountKey, 'starfighter'));
    }
    go('starfighter');
  };

  const handleManualCheckInToday = () => {
    if (!account) return;
    setCheckIns(recordTodayCheckIn(account.accountKey, 'manual'));
    calmAudio.playNodeComplete();
  };

  const handleSaveReminder = (next: ReminderSettings) => {
    if (!account) return;
    setReminder(next);
    saveReminderSettings(account.accountKey, next);
  };

  // Wide container only for full Starfighter game / McKenzie runner / Longitudinal NDI chart;
  // sleek mobile-APP container (460px) for Splash, Home, Result Card, Reminders, Badges, Games Picker, Videos!
  const isWideView =
    screen === 'starfighter' ||
    screen === 'mckenzie' ||
    screen === 'followup' ||
    screen === 'onboard_intake' ||
    screen === 'onboard_ndi';

  return (
    <>
      {showPreloader && <BrandPreloader onFinish={() => setShowPreloader(false)} />}
      <div className="min-h-screen flex items-start justify-center bg-[#EFECE3] sm:py-6 sm:px-4">
      <div
        className={`w-full min-h-screen sm:min-h-[calc(100vh-48px)] bg-[#FAF9F4] sm:rounded-[34px] sm:border sm:border-[#E4DFD3] sm:shadow-[0_24px_64px_rgba(43,42,39,0.07)] overflow-x-hidden transition-all duration-300 ${
          isWideView ? 'max-w-3xl' : 'max-w-[430px]'
        }`}
      >
        {screen === 'splash' && (
          <AppSplashWelcome
            existingAccounts={existingAccounts}
            elderMode={elderMode}
            onToggleElderMode={handleToggleElderMode}
            onEnterAndTest={handleEnterFromSplash}
          />
        )}

        {screen === 'onboard_intake' && (
          <div className="p-5 sm:p-7">
            <IntakeForm
              initialProfile={profile}
              isFirstTime
              onBack={() => go('home')}
              onPassToNDI={(p) => {
                handleUpdateProfile(p);
                go('onboard_ndi');
              }}
              onRedFlagTriggered={(p) => {
                handleUpdateProfile(p);
                go('onboard_redflag');
              }}
            />
          </div>
        )}

        {screen === 'onboard_redflag' && (
          <div className="p-5 sm:p-7">
            <RedFlagBlockView
              profile={profile}
              onEditIntake={() => go('onboard_intake')}
              onGoHome={() => go('home')}
            />
          </div>
        )}

        {screen === 'onboard_ndi' && (
          <div className="p-5 sm:p-7">
            <NDIQuiz
              profile={profile}
              followUpStage="baseline"
              onBackToIntake={() => go('onboard_intake')}
              onComplete={handleCompleteOnboardingNDI}
            />
          </div>
        )}

        {screen === 'onboard_result' && latestNDI && (
          <MinimalResultCard
            result={latestNDI}
            onOpenReminderSetup={() => go('reminders')}
            onGoHome={() => go('home')}
          />
        )}

        {screen === 'reminders' && (
          <ReminderSettingsView
            settings={reminder}
            onSave={handleSaveReminder}
            onBack={() => go('home')}
          />
        )}

        {screen === 'home' && account && (
          <MinimalAppHome
            account={account}
            profile={profile}
            latestNDI={latestNDI}
            checkIns={checkIns}
            reminder={reminder}
            elderMode={elderMode}
            promoCount={manifest.items.filter((i) => i.category !== 'ppt').length}
            onToggleElderMode={handleToggleElderMode}
            onOpenNDIFollowUp={() => go(latestNDI ? 'followup' : 'onboard_intake')}
            onOpenGames={() => go('games')}
            onOpenVideos={() => go('videos')}
            onOpenBadges={() => go('badges')}
            onOpenReminder={() => go('reminders')}
            onReplayIntro={() => setShowPreloader(true)}
            onLogout={handleLogout}
          />
        )}

        {screen === 'games' && (
          <GamesPickerView
            profile={profile}
            latestNDI={latestNDI}
            onStartStarfighter={handleEnterStarfighter}
            onStartMcKenzie={() => go('mckenzie')}
            onGoNDI={() => go(latestNDI ? 'followup' : 'onboard_intake')}
            onBack={() => go('home')}
          />
        )}

        {screen === 'mckenzie' && (
          <div className="p-4 sm:p-6">
            <McKenzieHubModule
              profile={profile}
              latestNDI={latestNDI}
              onSessionSaved={handleSaveTraining}
              onGoNDI={() => go('followup')}
              onGoHome={() => go('home')}
            />
          </div>
        )}

        {screen === 'starfighter' && (
          <div className="p-4 sm:p-6">
            <StarfighterArcadeView
              profile={profile}
              latestNDI={latestNDI}
              onSessionSaved={handleSaveTraining}
              onGoNDI={() => go(latestNDI ? 'followup' : 'onboard_intake')}
              onGoHome={() => go('home')}
            />
          </div>
        )}

        {screen === 'videos' && (
          <HospitalVideosView
            manifest={manifest}
            latestNDI={latestNDI}
            loading={loadingManifest}
            onRefresh={() => void refreshMaterials()}
            onBack={() => go('home')}
          />
        )}

        {screen === 'badges' && (
          <BadgesAndCheckInView
            checkIns={checkIns}
            ndiHistory={ndiHistory}
            trainingHistory={trainingHistory}
            onManualCheckInToday={handleManualCheckInToday}
            onBack={() => go('home')}
          />
        )}

        {screen === 'followup' && account && (
          <div className="p-5 sm:p-7 space-y-5">
            <div className="relative flex items-center justify-center py-1">
              <button
                type="button"
                onClick={() => go('home')}
                aria-label="返回首页"
                className="btn-back-circle absolute left-0 cursor-pointer"
              >
                <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
              </button>
              <span className="text-[16px] font-semibold text-[#2B2A27]">长期随访</span>
            </div>
            <NDIFollowUpHub
              account={account}
              profile={profile}
              ndiHistory={ndiHistory}
              trainingHistory={trainingHistory}
              checkIns={checkIns}
              onUpdateProfile={handleUpdateProfile}
              onCompleteNDI={handleCompleteFollowUpNDI}
              onGoHome={() => go('home')}
              onGoMcKenzie={() => go('mckenzie')}
              onGoStarfighter={handleEnterStarfighter}
            />
          </div>
        )}
      </div>
      </div>
    </>
  );
}

export default App;
