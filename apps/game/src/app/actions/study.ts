import { api } from '@/lib/api';

export interface SubjectMetrics {
  subject: string;
  proficiency: number;
  minScore: number;
  status: string;
  mastery?: number;
  completion?: number;
  masteryStatus?: string;
  totalQuestionsAnswered?: number;
  volumeBenchmark?: number;
  totalAvailableQuestions?: number;
}

export interface LearningModuleData {
  id: string;
  title: string;
  description?: string;
  subjectId?: string;
  categoryId?: string;
  duration?: string;
  lessons?: any[];
  fileUrls?: string[];
  order?: number;
}

export interface TopicMasteryDetail {
  id?: string;
  name?: string;
  topic?: string;
  accuracy?: number;
  totalQuestions?: number;
  correctAnswers?: number;
  totalAttempts?: number;
  attemptedQuestions?: number;
  totalCorrect?: number;
  status?: string;
}

export interface SubjectTopicMasteryResponse {
  topics: TopicMasteryDetail[];
  totalTopics: number;
  masteredCount: number;
  proficientCount: number;
  needsReviewCount: number;
  unattemptedCount?: number;
  overallAccuracy: number;
}

export interface SubjectAccuracyHistoryItem {
  date: string;
  accuracy: number;
  totalQuestions?: number;
  attemptCount?: number;
  avgAccuracy?: number;
}

export async function getCategories(): Promise<{ id: string; name: string; icon?: string | null }[]> {
  try {
    const res = await api.get('/game-app/study/categories');
    return res.data?.data || [];
  } catch {
    return [];
  }
}

export async function getSubjects() {
  return getCategories();
}

export async function getCurriculumLessonsForSubject(subject: string) {
  try {
    const res = await api.get('/game-app/study/lessons', { params: { subject } });
    return res.data?.data || [];
  } catch {
    return [];
  }
}

export async function getLearningModules(subject?: string) {
  return getCurriculumLessonsForSubject(subject || '');
}

export async function getUserLessonCompletions(): Promise<Record<string, string>> {
  try {
    const res = await api.get('/game-app/study/completions');
    return res.data?.data || {};
  } catch {
    return {};
  }
}

export async function updateLessonStatus(moduleId: string, status: string, subject?: string) {
  try {
    const res = await api.post('/game-app/study/lesson-status', { lessonId: moduleId, status, subject });
    return { success: true, data: res.data?.data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function getSubjectMetrics(): Promise<SubjectMetrics[]> {
  try {
    const res = await api.get('/game-app/study/metrics');
    return res.data?.data || [];
  } catch {
    return [];
  }
}

export async function getSubjectTopicMasteryAction(_subject: string, _userId?: string): Promise<SubjectTopicMasteryResponse> {
  return {
    topics: [],
    totalTopics: 0,
    masteredCount: 0,
    proficientCount: 0,
    needsReviewCount: 0,
    unattemptedCount: 0,
    overallAccuracy: 0,
  };
}

export async function getSubjectPerformanceHistoryAction(): Promise<SubjectAccuracyHistoryItem[]> {
  return [];
}

export async function saveStudyNote(_moduleId: string, _notes: string): Promise<boolean> {
  return true;
}

export async function getUserStudyNote(_moduleId: string): Promise<string> {
  return '';
}
