import {
  NDIAssessmentResult,
  TrainingSessionRecord,
  UserProfile,
} from '../types/clinical';

const STORAGE_KEYS = {
  profile: 'mckenzie_rehab_profile_v1',
  ndiHistory: 'mckenzie_rehab_ndi_history_v1',
  trainingHistory: 'mckenzie_rehab_training_history_v1',
};

export const EMPTY_PROFILE: UserProfile = {
  nickname: '',
  ageGroup: '',
  gender: '',
  screenTime: '',
  sedentaryTime: '',
  neckPainHistory: '',
  diagnosedCervical: '',
  redFlags: {
    progressiveArmNumbness: null,
    unsteadyGait: null,
    postTraumaPain: null,
  },
  updatedAt: '',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function loadProfile(): UserProfile {
  return { ...EMPTY_PROFILE, ...safeRead<Partial<UserProfile>>(STORAGE_KEYS.profile, {}) };
}

export function saveProfile(profile: UserProfile): void {
  safeWrite(STORAGE_KEYS.profile, { ...profile, updatedAt: new Date().toISOString() });
}

export function loadNDIHistory(): NDIAssessmentResult[] {
  return safeRead<NDIAssessmentResult[]>(STORAGE_KEYS.ndiHistory, []);
}

export function appendNDIResult(result: NDIAssessmentResult): NDIAssessmentResult[] {
  const list = [result, ...loadNDIHistory()].slice(0, 50);
  safeWrite(STORAGE_KEYS.ndiHistory, list);
  return list;
}

export function loadTrainingHistory(): TrainingSessionRecord[] {
  return safeRead<TrainingSessionRecord[]>(STORAGE_KEYS.trainingHistory, []);
}

export function appendTrainingSession(record: TrainingSessionRecord): TrainingSessionRecord[] {
  const list = [record, ...loadTrainingHistory()].slice(0, 100);
  safeWrite(STORAGE_KEYS.trainingHistory, list);
  return list;
}

export function clearAllLocalData(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.profile);
    localStorage.removeItem(STORAGE_KEYS.ndiHistory);
    localStorage.removeItem(STORAGE_KEYS.trainingHistory);
  } catch {
    // Ignore
  }
}

export function exportResearchDataJSON(
  profile: UserProfile,
  ndiHistory: NDIAssessmentResult[],
  trainingHistory: TrainingSessionRecord[]
): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: '颈愈 · 麦肯基颈椎康复引导与NDI评估',
    profile,
    ndiHistory,
    trainingHistory,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `neck-rehab-records-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
