import { api } from '@/lib/api';

export async function completeQuest(params: any) {
  try {
    const res = await api.post('/game-app/arena/complete', params);
    return res.data?.data || { xpEarned: 50, victory: true };
  } catch (err: any) {
    return { xpEarned: 0, victory: false, error: err.message };
  }
}

export async function saveNodeClearAction(nodeId: string, difficulty: 'EASY' | 'MEDIUM' | 'HARD', subject: string) {
  try {
    const res = await api.post('/game-app/arena/node-clear', { nodeId, difficulty, subject });
    return { success: true, data: res.data?.data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function getNodeClearsAction() {
  try {
    const res = await api.get('/game-app/arena/node-clears');
    return res.data?.data || {};
  } catch {
    return {};
  }
}

export async function getNodeStarsAction() {
  return {};
}

export async function recordQuestionAttemptAction(_params: any) {
  return { success: true };
}

export async function recordPartialQuestAnswersAction(_params: any) {
  return { success: true };
}
