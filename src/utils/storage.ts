import {
  CheckInRecord,
  NDIAssessmentResult,
  PatientAccount,
  ReminderSettings,
  TrainingSessionRecord,
  UserProfile,
} from '../types/clinical';

const CURRENT_ACCOUNT_KEY = 'gy5y_neck_current_account_v2';
const ACCOUNTS_LIST_KEY = 'gy5y_neck_accounts_registry_v2';
const ELDER_MODE_KEY = 'gy5y_neck_elder_mode_v1';

export function loadElderMode(): boolean {
  try {
    return localStorage.getItem(ELDER_MODE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveElderMode(enabled: boolean): void {
  try {
    localStorage.setItem(ELDER_MODE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore
  }
}

function scopedKey(accountKey: string, suffix: string): string {
  return `gy5y_neck_user_${encodeURIComponent(accountKey)}_${suffix}_v2`;
}

export const EMPTY_PROFILE: UserProfile = {
  nickname: '',
  ageGroup: '',
  gender: '',
  screenTime: '',
  sedentaryTime: '',
  neckPainHistory: '',
  diagnosedCervical: '',
  discomfortAreas: [],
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
    // ignore
  }
}

export function generateDeidentifiedId(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `GY5Y-${year}-${rand}`;
}

export function loadAllAccounts(): PatientAccount[] {
  return safeRead<PatientAccount[]>(ACCOUNTS_LIST_KEY, []);
}

export function loadCurrentAccount(): PatientAccount | null {
  return safeRead<PatientAccount | null>(CURRENT_ACCOUNT_KEY, null);
}

export function loginOrCreateAccount(
  accountKeyInput: string,
  displayNameInput: string,
  consentAccepted: boolean
): PatientAccount {
  const normalizedKey = accountKeyInput.trim().toLowerCase() || `guest_${Date.now()}`;
  const accounts = loadAllAccounts();
  const existing = accounts.find((a) => a.accountKey === normalizedKey);
  const now = new Date().toISOString();

  if (existing) {
    const updated: PatientAccount = {
      ...existing,
      displayName: displayNameInput.trim() || existing.displayName,
      consentAccepted: existing.consentAccepted || consentAccepted,
      consentTimestamp: existing.consentTimestamp || now,
      lastLoginAt: now,
    };
    const nextList = [updated, ...accounts.filter((a) => a.accountKey !== normalizedKey)];
    safeWrite(ACCOUNTS_LIST_KEY, nextList);
    safeWrite(CURRENT_ACCOUNT_KEY, updated);
    return updated;
  }

  const created: PatientAccount = {
    participantId: generateDeidentifiedId(),
    accountKey: normalizedKey,
    displayName: displayNameInput.trim() || accountKeyInput.trim() || '颈椎养护用户',
    consentAccepted,
    consentTimestamp: now,
    createdAt: now,
    lastLoginAt: now,
  };
  safeWrite(ACCOUNTS_LIST_KEY, [created, ...accounts].slice(0, 30));
  safeWrite(CURRENT_ACCOUNT_KEY, created);
  return created;
}

export function logoutAccount(): void {
  try {
    localStorage.removeItem(CURRENT_ACCOUNT_KEY);
  } catch {
    // ignore
  }
}

export function loadProfile(accountKey: string): UserProfile {
  const saved = safeRead<Partial<UserProfile>>(scopedKey(accountKey, 'profile'), {});
  return {
    ...EMPTY_PROFILE,
    ...saved,
    discomfortAreas: Array.isArray(saved.discomfortAreas) ? saved.discomfortAreas : [],
    redFlags: { ...EMPTY_PROFILE.redFlags, ...(saved.redFlags || {}) },
  };
}

export function saveProfile(accountKey: string, profile: UserProfile): void {
  safeWrite(scopedKey(accountKey, 'profile'), {
    ...profile,
    updatedAt: new Date().toISOString(),
  });
}

export function loadNDIHistory(accountKey: string): NDIAssessmentResult[] {
  return safeRead<NDIAssessmentResult[]>(scopedKey(accountKey, 'ndi'), []);
}

export function appendNDIResult(
  accountKey: string,
  result: NDIAssessmentResult
): NDIAssessmentResult[] {
  const list = [result, ...loadNDIHistory(accountKey)].slice(0, 50);
  safeWrite(scopedKey(accountKey, 'ndi'), list);
  return list;
}

export function loadTrainingHistory(accountKey: string): TrainingSessionRecord[] {
  return safeRead<TrainingSessionRecord[]>(scopedKey(accountKey, 'training'), []);
}

export function appendTrainingSession(
  accountKey: string,
  record: TrainingSessionRecord
): TrainingSessionRecord[] {
  const list = [record, ...loadTrainingHistory(accountKey)].slice(0, 120);
  safeWrite(scopedKey(accountKey, 'training'), list);
  return list;
}

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabled: false,
  frequency: 'daily',
  timeOfDay: '10:30',
  followUpReminder: true,
};

export function loadReminderSettings(accountKey: string): ReminderSettings {
  return {
    ...DEFAULT_REMINDER_SETTINGS,
    ...safeRead<Partial<ReminderSettings>>(scopedKey(accountKey, 'reminder'), {}),
  };
}

export function saveReminderSettings(accountKey: string, settings: ReminderSettings): void {
  safeWrite(scopedKey(accountKey, 'reminder'), settings);
}

export function getTodayDateStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function loadCheckIns(accountKey: string): CheckInRecord[] {
  return safeRead<CheckInRecord[]>(scopedKey(accountKey, 'checkins'), []);
}

export function recordTodayCheckIn(
  accountKey: string,
  activity: 'mckenzie' | 'starfighter' | 'manual' | 'ndi'
): CheckInRecord[] {
  const today = getTodayDateStr();
  const list = loadCheckIns(accountKey);
  const existing = list.find((c) => c.date === today);
  let next: CheckInRecord[];
  if (existing) {
    const acts = existing.activities.includes(activity)
      ? existing.activities
      : [...existing.activities, activity];
    next = list.map((c) => (c.date === today ? { ...c, activities: acts } : c));
  } else {
    next = [{ date: today, activities: [activity] }, ...list].slice(0, 180);
  }
  safeWrite(scopedKey(accountKey, 'checkins'), next);
  return next;
}

export function clearUserLocalData(accountKey: string): void {
  try {
    localStorage.removeItem(scopedKey(accountKey, 'profile'));
    localStorage.removeItem(scopedKey(accountKey, 'ndi'));
    localStorage.removeItem(scopedKey(accountKey, 'training'));
  } catch {
    // ignore
  }
}

export function exportResearchDataJSON(
  account: PatientAccount,
  profile: UserProfile,
  ndiHistory: NDIAssessmentResult[],
  trainingHistory: TrainingSessionRecord[]
): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    project: '颈享安康 · 颈椎分层自我管理与长期随访研究数据（去标识化）',
    participantId: account.participantId,
    consentAccepted: account.consentAccepted,
    consentTimestamp: account.consentTimestamp,
    profile: {
      ageGroup: profile.ageGroup,
      gender: profile.gender,
      screenTime: profile.screenTime,
      sedentaryTime: profile.sedentaryTime,
      neckPainHistory: profile.neckPainHistory,
      diagnosedCervical: profile.diagnosedCervical,
      discomfortAreas: profile.discomfortAreas,
      redFlags: profile.redFlags,
    },
    ndiLongitudinalHistory: ndiHistory,
    trainingHistory,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `neck-followup-${account.participantId}-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
