import { api } from '@/lib/api';

export async function getSubjectTopics(subject: string): Promise<string[]> {
  try {
    const res = await api.get('/game-app/arena/questions', { params: { subject, count: 20 } });
    const questions = res.data?.data || [];
    const topics = Array.from(new Set(questions.map((q: any) => q.topic).filter(Boolean))) as string[];
    return topics;
  } catch {
    return [];
  }
}

export async function getQuestQuestions(
  subject: string,
  mode: string = 'learning',
  count: number = 50,
  specificDifficulty?: string,
  topic?: string,
  userId?: string
) {
  try {
    const res = await api.get('/game-app/arena/questions', {
      params: {
        subject,
        mode,
        count,
        difficulty: specificDifficulty,
        topic,
        userId,
      },
    });
    return res.data?.data || [];
  } catch (err: any) {
    console.error('Failed to get quest questions:', err);
    return [];
  }
}

export async function logArenaIntegrityIncidentAction(_params: any) {
  return { success: true };
}

export async function getArenaIntegrityIncidentsAction(_limit = 100) {
  return [];
}

export async function getStudentIntegritySummaryAction(_timeframe: 'weekly' | 'all-time' = 'weekly') {
  return { totalIncidents: 0, strikes: 0 };
}
