import { api } from '@/lib/api';

export interface CalendarEventData {
  id: string;
  name?: string;
  title: string;
  startDate?: string;
  endDate?: string;
  category?: string;
  authorName?: string;
  companyName?: string;
  labels?: string[];
  [key: string]: any;
}

export interface StudyBlockInput {
  id?: string;
  subject: string;
  startDate: string;
  endDate: string;
  notes?: string;
  priority?: string;
  targetQuestions?: number;
  targetAccuracy?: number;
  goal?: string;
  status?: string;
  [key: string]: any;
}

export type ReviewCenterProgramData = CalendarEventData;

export async function getStudyPlans(): Promise<any[]> {
  try {
    const res = await api.get('/game-app/study/plans');
    return res.data?.data || [];
  } catch {
    return [];
  }
}

export async function saveStudyPlan(targets: any) {
  try {
    const res = await api.post('/game-app/study/plans', targets);
    return { success: true, data: res.data?.data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function saveStudyBlock(input: StudyBlockInput) {
  return saveStudyPlan(input);
}

export async function deleteStudyBlock(_subject: string) {
  return { success: true, error: undefined };
}

export async function getGameDeadlineEvent(): Promise<CalendarEventData | null> {
  return null;
}
