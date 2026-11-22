import { api } from '@/lib/api';

export interface UserBadgeDetails {
  id: string;
  badgeId?: string;
  badgeSlug: string;
  subject?: string;
  questMode?: string;
  accuracy?: number;
  confidenceLevel?: string;
  xpEarned?: number;
  unlockedAt?: string;
  title: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  spriteUrl?: string | null;
  color: string;
  unlockCondition: string;
  xpReward: number;
}

export async function getUserBadgesAction(): Promise<{ success: boolean; data: UserBadgeDetails[]; error?: string }> {
  try {
    const res = await api.get('/game-app/user/badges/user');
    return { success: true, data: res.data?.data || [] };
  } catch (err: any) {
    return { success: false, data: [], error: err.message };
  }
}

export async function getAllMasterBadgesAction(): Promise<{ success: boolean; data: any[]; error?: string }> {
  try {
    const res = await api.get('/game-app/user/badges/master');
    return { success: true, data: res.data?.data || [] };
  } catch (err: any) {
    return { success: false, data: [], error: err.message };
  }
}
