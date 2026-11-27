import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';

export interface GuidanceAssignmentRecord {
  id: string;
  studentId?: string;
  advisorId?: string;
  assignedById?: string;
  subjectCategory?: string | null;
  status: string;
  severity?: string | null;
  reason?: string | null;
  guidanceNotes?: string | null;
  resolutionNotes?: string | null;
  advisorNotes?: string | null;
  recommendedAction?: string | null;
  studentAcknowledged?: boolean;
  acknowledgedAt?: string | null;
  createdAt: string | Date;
  updatedAt?: string | Date;
  advisor?: {
    id?: string;
    name?: string | null;
    email?: string | null;
    role?: string | null;
    phoneNumber?: string | null;
    location?: string | null;
    avatarUrl?: string | null;
  } | null;
  assignedBy?: {
    id?: string;
    name?: string | null;
    email?: string | null;
    role?: string | null;
  } | null;
}

export interface SubjectMetrics {
  subject: string;
  proficiency: number;
  mastery?: number;
  masteryStatus?: string;
  accuracy: number;
  rawAccuracy?: number;
  completion: number;
  topicCoverage?: number;
  volumeFactor?: number;
  volumePercent?: number;
  totalQuestionsAnswered?: number;
  totalAvailableQuestions?: number;
  benchmarkQuestions?: number;
  volumeBenchmark?: number;
  passingTopics?: number;
  totalTopics?: number;
  status: string;
  lastPracticed?: string | Date | null;
  totalTests?: number;
  studyHours?: number;
}

export interface SubjectAccuracyHistoryItem {
  id?: string;
  subject: string;
  score: number;
  total: number;
  accuracy: number;
  avgAccuracy?: number;
  totalQuestions?: number;
  attemptCount?: number;
  mode?: string;
  createdAt: string | Date;
}

export interface TopicMasteryDetail {
  id?: string;
  name: string;
  proficiency: number;
  accuracy: number;
  totalQuestions: number;
  attemptedQuestions?: number;
  totalAttempts?: number;
  totalCorrect?: number;
  correctCount?: number;
  totalTests?: number;
  status: string;
  isPassing: boolean;
  lastPracticed?: string | Date | null;
}

export interface SubjectTopicMasteryResponse {
  subject: string;
  overallProficiency: number;
  overallAccuracy: number;
  topicCoverage: number;
  passingTopics: number;
  totalTopics: number;
  masteredCount?: number;
  proficientCount?: number;
  needsReviewCount?: number;
  unattemptedCount?: number;
  topics: TopicMasteryDetail[];
}

export interface LearningModuleData {
  id: string;
  title: string;
  subject?: string;
  topic?: string | null;
  description?: string | null;
  content?: string | null;
  duration?: string | null;
  fileUrls?: string[];
  isPublished?: boolean;
  categoryId?: string;
  authorId?: string | null;
  order?: number;
  difficulty?: string | null;
  fileUrl?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface StudyBlockInput {
  subject: string;
  startDate: string | Date;
  endDate: string | Date;
  priority?: 'HIGH' | 'MEDIUM' | 'LOW' | string;
  targetHours?: number;
  targetQuestions?: number;
  targetAccuracy?: number;
  goal?: string;
  notes?: string;
  status?: string;
}

export interface CalendarEventData {
  id: string;
  title: string;
  description?: string | null;
  eventDate: string | Date;
  endDate?: string | Date | null;
  eventType?: string | null;
  subject?: string | null;
}

export interface ReviewCenterProgramData {
  name?: string;
  companyName?: string | null;
  schoolYear?: string | null;
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  targetExamDate?: string | Date | null;
  active?: boolean;
  schedules?: any[];
}

export interface UserBadgeDetails {
  id: string;
  name: string;
  title?: string;
  description?: string;
  category?: string;
  iconUrl?: string | null;
  rarity?: string;
  xpReward?: number;
  earnedAt?: string | Date | null;
  unlocked?: boolean;
}

export interface ActiveSessionRecord {
  id: string;
  sessionId?: string;
  deviceName?: string;
  browser?: string;
  os?: string;
  ipAddress?: string;
  location?: string;
  lastActive?: string | Date;
  lastActiveAt?: string | Date;
  createdAt?: string | Date;
  isCurrent?: boolean;
}

export interface AiDiagnosticResponse {
  success?: boolean;
  cached?: boolean;
  updatedAt?: string;
  analysis?: any;
  canRegenerate?: boolean;
  cooldownSeconds?: number;
  cooldownExpiresAt?: string;
  notice?: string;
  error?: string;
  focusSubject?: string;
  readinessScore?: number;
  weakTopics?: Array<{
    subject: string;
    topic: string;
    accuracy: number;
    recommendedAction?: string;
  }>;
  prescription?: string;
  recommendations?: Array<{
    title: string;
    subject: string;
    topic?: string;
    actionType: string;
    priority: string;
    reason: string;
  }>;
  generatedAt?: string;
}

export function fetchQuestQuestionsApi(
  subject: string,
  mode: string,
  count: number,
  difficulty?: string,
  topic?: string
) {
  const qs = new URLSearchParams({
    subject,
    mode,
    count: String(count),
  });
  if (difficulty) qs.set('difficulty', difficulty);
  if (topic) qs.set('topic', topic);
  return apiFetch<any[]>(`/arena/questions?${qs.toString()}`);
}

export function fetchSubjectTopicMasteryApi(subjectName: string) {
  return apiFetch<SubjectTopicMasteryResponse>(
    `/study/topic-mastery?subject=${encodeURIComponent(subjectName)}`
  );
}

export function exportUserStudyDataApi() {
  return apiFetch<{ success?: boolean; data?: any }>('/user/export');
}

export function getStreakXpBonusPercent(streak?: number | null): number {
  const s = Math.max(0, Number(streak) || 0);
  if (s >= 30) return 50;
  if (s >= 14) return 30;
  if (s >= 7) return 15;
  if (s >= 3) return 5;
  return 0;
}

export const studentQueryKeys = {
  all: ['student'] as const,
  profile: () => [...studentQueryKeys.all, 'profile'] as const,
  stats: () => [...studentQueryKeys.all, 'stats'] as const,
  settings: () => [...studentQueryKeys.all, 'settings'] as const,
  subjectMetrics: () => [...studentQueryKeys.all, 'subjectMetrics'] as const,
  performanceHistory: () => [...studentQueryKeys.all, 'performanceHistory'] as const,
  studyPlans: () => [...studentQueryKeys.all, 'studyPlans'] as const,
  categories: () => [...studentQueryKeys.all, 'categories'] as const,
  learningModules: (subject?: string) =>
    [...studentQueryKeys.all, 'learningModules', subject || 'ALL'] as const,
  lessonCompletions: () => [...studentQueryKeys.all, 'lessonCompletions'] as const,
  userBadges: () => [...studentQueryKeys.all, 'userBadges'] as const,
  masterBadges: () => [...studentQueryKeys.all, 'masterBadges'] as const,
  dailyLogin: () => [...studentQueryKeys.all, 'dailyLogin'] as const,
  guidance: () => [...studentQueryKeys.all, 'guidance'] as const,
  leaderboard: () => [...studentQueryKeys.all, 'leaderboard'] as const,
  globalLeaderboard: (page: number, limit: number) =>
    [...studentQueryKeys.all, 'globalLeaderboard', page, limit] as const,
  rankTiers: () => [...studentQueryKeys.all, 'rankTiers'] as const,
  topicMastery: (subject?: string) =>
    [...studentQueryKeys.all, 'topicMastery', subject || 'ALL'] as const,
  diagnostic: () => [...studentQueryKeys.all, 'diagnostic'] as const,
  missions: () => [...studentQueryKeys.all, 'missions'] as const,
  sessions: () => [...studentQueryKeys.all, 'sessions'] as const,
  nodeClears: () => [...studentQueryKeys.all, 'nodeClears'] as const,
  deadlineEvent: () => [...studentQueryKeys.all, 'deadlineEvent'] as const,
  questQuestions: (params: Record<string, any>) =>
    [...studentQueryKeys.all, 'questQuestions', params] as const,
  subjectTopics: (subject: string) =>
    [...studentQueryKeys.all, 'subjectTopics', subject] as const,
  studyNote: (moduleId: string) =>
    [...studentQueryKeys.all, 'studyNote', moduleId] as const,
};

// Queries

export function useUserProfile(options?: Partial<UseQueryOptions<any>>) {
  return useQuery({
    queryKey: studentQueryKeys.profile(),
    queryFn: async () => {
      try {
        return await apiFetch('/user/profile');
      } catch (err: any) {
        if (err?.status === 401) return null;
        throw err;
      }
    },
    ...options,
  });
}

export function useUserStats(options?: Partial<UseQueryOptions<any>>) {
  return useQuery({
    queryKey: studentQueryKeys.stats(),
    queryFn: async () => {
      try {
        return await apiFetch('/user/stats');
      } catch (err: any) {
        if (err?.status === 401) return null;
        throw err;
      }
    },
    ...options,
  });
}

export function useUserSettings(options?: Partial<UseQueryOptions<any>>) {
  return useQuery({
    queryKey: studentQueryKeys.settings(),
    queryFn: async () => {
      try {
        return await apiFetch('/user/settings');
      } catch (err: any) {
        if (err?.status === 401) return null;
        throw err;
      }
    },
    ...options,
  });
}

export function useSubjectMetrics(options?: Partial<UseQueryOptions<any[]>>) {
  return useQuery({
    queryKey: studentQueryKeys.subjectMetrics(),
    queryFn: () => apiFetch<any[]>('/study/metrics'),
    ...options,
  });
}

export function useSubjectPerformanceHistory(options?: Partial<UseQueryOptions<any[]>>) {
  return useQuery({
    queryKey: studentQueryKeys.performanceHistory(),
    queryFn: () => apiFetch<any[]>('/study/history'),
    ...options,
  });
}

export function useStudyPlans(options?: Partial<UseQueryOptions<any[]>>) {
  return useQuery({
    queryKey: studentQueryKeys.studyPlans(),
    queryFn: () => apiFetch<any[]>('/study/plans'),
    ...options,
  });
}

export function useCategories(options?: Partial<UseQueryOptions<any[]>>) {
  return useQuery({
    queryKey: studentQueryKeys.categories(),
    queryFn: () => apiFetch<any[]>('/study/categories'),
    staleTime: 60_000,
    ...options,
  });
}

export function useLearningModules(
  subject?: string,
  options?: Partial<UseQueryOptions<any[]>>
) {
  return useQuery({
    queryKey: studentQueryKeys.learningModules(subject),
    queryFn: () =>
      apiFetch<any[]>(
        subject
          ? `/study/modules?subject=${encodeURIComponent(subject)}`
          : '/study/modules'
      ),
    staleTime: 60_000,
    ...options,
  });
}

export function useLessonCompletions(
  options?: Partial<UseQueryOptions<Record<string, string>>>
) {
  return useQuery({
    queryKey: studentQueryKeys.lessonCompletions(),
    queryFn: () => apiFetch<Record<string, string>>('/study/completions'),
    ...options,
  });
}

export function useUserBadges(options?: Partial<UseQueryOptions<any[]>>) {
  return useQuery({
    queryKey: studentQueryKeys.userBadges(),
    queryFn: () => apiFetch<any[]>('/user/badges/user'),
    ...options,
  });
}

export function useMasterBadges(options?: Partial<UseQueryOptions<any[]>>) {
  return useQuery({
    queryKey: studentQueryKeys.masterBadges(),
    queryFn: () => apiFetch<any[]>('/user/badges/master'),
    staleTime: 60_000,
    ...options,
  });
}

export function useDailyLoginStatus(options?: Partial<UseQueryOptions<any>>) {
  return useQuery({
    queryKey: studentQueryKeys.dailyLogin(),
    queryFn: async () => {
      try {
        return await apiFetch('/user/daily-login');
      } catch (err: any) {
        if (err?.status === 401) return null;
        throw err;
      }
    },
    ...options,
  });
}

export function useGuidanceAssignments(options?: Partial<UseQueryOptions<any[]>>) {
  return useQuery({
    queryKey: studentQueryKeys.guidance(),
    queryFn: async () => {
      try {
        return await apiFetch<any[]>('/guidance/assignments');
      } catch (err: any) {
        if (err?.status === 401) return [];
        throw err;
      }
    },
    ...options,
  });
}

export function useLeaderboard(options?: Partial<UseQueryOptions<any>>) {
  return useQuery({
    queryKey: studentQueryKeys.leaderboard(),
    queryFn: () => apiFetch('/user/leaderboard'),
    ...options,
  });
}

export function useGlobalLeaderboard(
  page: number = 1,
  limit: number = 10,
  options?: Partial<UseQueryOptions<any>>
) {
  return useQuery({
    queryKey: studentQueryKeys.globalLeaderboard(page, limit),
    queryFn: () => apiFetch(`/user/leaderboard?page=${page}&limit=${limit}`),
    ...options,
  });
}

export function useRankTiers(options?: Partial<UseQueryOptions<any[]>>) {
  return useQuery({
    queryKey: studentQueryKeys.rankTiers(),
    queryFn: () => apiFetch<any[]>('/user/rank-tiers'),
    staleTime: 5 * 60_000,
    ...options,
  });
}

export function useTopicMastery(
  subject?: string,
  options?: Partial<UseQueryOptions<any>>
) {
  return useQuery({
    queryKey: studentQueryKeys.topicMastery(subject),
    queryFn: () =>
      apiFetch(
        subject
          ? `/study/topic-mastery?subject=${encodeURIComponent(subject)}`
          : '/study/topic-mastery'
      ),
    ...options,
  });
}

export function useDiagnosticPrescription(options?: Partial<UseQueryOptions<any>>) {
  return useQuery({
    queryKey: studentQueryKeys.diagnostic(),
    queryFn: () => apiFetch('/study/diagnostic'),
    staleTime: 60_000,
    ...options,
  });
}

export function useDailyMissions(options?: Partial<UseQueryOptions<any[]>>) {
  return useQuery({
    queryKey: studentQueryKeys.missions(),
    queryFn: () => apiFetch<any[]>('/user/missions'),
    ...options,
  });
}

export function useActiveSessions(options?: Partial<UseQueryOptions<any>>) {
  return useQuery({
    queryKey: studentQueryKeys.sessions(),
    queryFn: () => apiFetch('/user/sessions'),
    ...options,
  });
}

export function useNodeClears(options?: Partial<UseQueryOptions<any>>) {
  return useQuery({
    queryKey: studentQueryKeys.nodeClears(),
    queryFn: () => apiFetch('/arena/node-clears'),
    ...options,
  });
}

export function useDeadlineEvent(options?: Partial<UseQueryOptions<any>>) {
  return useQuery({
    queryKey: studentQueryKeys.deadlineEvent(),
    queryFn: () => apiFetch('/study/deadline-event'),
    staleTime: 5 * 60_000,
    ...options,
  });
}

export function useStudyNote(
  moduleId: string,
  options?: Partial<UseQueryOptions<{ moduleId: string; notes: string }>>
) {
  return useQuery({
    queryKey: studentQueryKeys.studyNote(moduleId),
    queryFn: () =>
      apiFetch<{ moduleId: string; notes: string }>(
        `/study/notes/${encodeURIComponent(moduleId)}`
      ),
    enabled: Boolean(moduleId),
    ...options,
  });
}

// Mutations

export function useRecordDailyLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch('/user/daily-login/record', { method: 'POST' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.dailyLogin() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.profile() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.stats() });
    },
  });
}

export function useClaimDailyReward() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch('/user/daily-login/claim', { method: 'POST' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.dailyLogin() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.profile() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.stats() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.leaderboard() });
    },
  });
}

export function useUpdateLessonStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      subject: string;
      lessonId: string;
      status: 'completed' | 'in-progress' | 'not-started';
    }) =>
      apiFetch('/study/lesson-status', {
        method: 'POST',
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.lessonCompletions() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.subjectMetrics() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.profile() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.stats() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.missions() });
    },
  });
}

export function useSaveStudyBlock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, any>) =>
      apiFetch('/study/plans', {
        method: 'POST',
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.studyPlans() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.profile() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.stats() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.missions() });
    },
  });
}

export function useDeleteStudyBlock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (subjectOrId: string) =>
      apiFetch(`/study/plans/${encodeURIComponent(subjectOrId)}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.studyPlans() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.profile() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.stats() });
    },
  });
}

export function useUpdateProfileDetails() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name?: string;
      firstName?: string;
      lastName?: string;
      location?: string;
      avatarUrl?: string | null;
      equippedItem?: string | null;
    }) =>
      apiFetch('/user/profile', {
        method: 'PUT',
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.profile() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.stats() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.leaderboard() });
    },
  });
}

export function useSaveUserSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, any>) =>
      apiFetch('/user/settings', {
        method: 'PUT',
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.settings() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.profile() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.stats() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.missions() });
    },
  });
}

export function useSaveArenaOnboarding() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { arenaNickname: string; avatarGender?: string }) =>
      apiFetch('/user/arena-onboarding', {
        method: 'POST',
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.settings() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.profile() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.stats() });
    },
  });
}

export function useSaveInventory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { inventory: Record<string, number>; equippedItem: string | null }) =>
      apiFetch('/user/inventory', {
        method: 'PUT',
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.profile() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.stats() });
    },
  });
}

export function usePurchaseReagent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { itemId: string; cost: number; newInventory: Record<string, number> }) =>
      apiFetch('/user/reagents/purchase', {
        method: 'POST',
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.profile() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.stats() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.leaderboard() });
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: { currentPassword: string; newPassword: string }) =>
      apiFetch('/user/change-password', {
        method: 'POST',
        body: payload,
      }),
  });
}

export function useDeleteAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload?: { password?: string }) =>
      apiFetch('/user/account', {
        method: 'DELETE',
        body: payload || {},
      }),
    onSuccess: () => {
      qc.clear();
    },
  });
}

export function useSaveStudyNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { moduleId: string; notes: string }) =>
      apiFetch(`/study/notes/${encodeURIComponent(payload.moduleId)}`, {
        method: 'PUT',
        body: { notes: payload.notes },
      }),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.studyNote(vars.moduleId) });
    },
  });
}

export function useAcknowledgeGuidance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (guidanceId: string) =>
      apiFetch('/guidance/acknowledge', {
        method: 'POST',
        body: { guidanceId },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.guidance() });
    },
  });
}

export function useCompleteQuest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, any>) =>
      apiFetch('/arena/complete', {
        method: 'POST',
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.profile() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.stats() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.subjectMetrics() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.performanceHistory() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.topicMastery() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.userBadges() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.nodeClears() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.leaderboard() });
      qc.invalidateQueries({ queryKey: studentQueryKeys.missions() });
    },
  });
}

export function useSaveNodeClear() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { nodeId: string; difficulty: string; subject: string }) =>
      apiFetch('/arena/node-clear', {
        method: 'POST',
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.nodeClears() });
    },
  });
}

export function useLogIntegrityIncident() {
  return useMutation({
    mutationFn: (payload: Record<string, any>) =>
      apiFetch('/arena/integrity-incident', {
        method: 'POST',
        body: payload,
      }),
  });
}

export function useTerminateSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) =>
      apiFetch(`/user/sessions/${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentQueryKeys.sessions() });
    },
  });
}
