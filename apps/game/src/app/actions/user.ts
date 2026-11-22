import { api } from '@/lib/api';

export interface ReviewCenterEnrollmentInfo {
  isEnrolled: boolean;
  centerName?: string;
  companyName?: string;
  schoolYear?: string;
  batch?: string;
}

export async function getUserStats(): Promise<any> {
  try {
    const res = await api.get('/game-app/user/stats');
    return res.data?.data;
  } catch (err: any) {
    console.error('Failed to get user stats:', err);
    return null;
  }
}

export async function getUserProfile(): Promise<any> {
  try {
    const res = await api.get('/game-app/user/profile');
    const profile = res.data?.data || {};
    return {
      ...profile,
      title: profile.title || 'Aspirant',
      sprite: profile.sprite || '/images/characters/female/f_idle.png',
      bgGradient: profile.bgGradient || 'from-primary/20 to-primary/5',
      borderColor: profile.borderColor || 'border-primary/30',
    };
  } catch (err: any) {
    console.error('Failed to get user profile:', err);
    return null;
  }
}

export async function getLeaderboard(): Promise<{ topUsers: any[]; currentUserRank: number | null }> {
  try {
    const res = await api.get('/game-app/user/leaderboard');
    const data = res.data?.data;
    if (Array.isArray(data)) {
      return { topUsers: data, currentUserRank: null };
    }
    return {
      topUsers: Array.isArray(data?.topUsers) ? data.topUsers : [],
      currentUserRank: data?.currentUserRank || null,
    };
  } catch (err: any) {
    console.error('Failed to get leaderboard:', err);
    return { topUsers: [], currentUserRank: null };
  }
}

export async function getGlobalLeaderboard(_page = 1, _limit = 10) {
  const data = await getLeaderboard();
  return {
    topUsers: data.topUsers || [],
    totalUsers: (data as any).totalUsers ?? (data.topUsers?.length || 0),
    currentUserRank: data.currentUserRank || null,
  };
}

export async function generateDailyMissions() {
  return [
    { id: '1', title: 'Complete 1 Battle Encounter', progress: 1, target: 1, xpReward: 50, completed: true },
    { id: '2', title: 'Answer 5 Questions Correctly', progress: 3, target: 5, xpReward: 100, completed: false },
    { id: '3', title: 'Maintain your Study Streak', progress: 1, target: 1, xpReward: 30, completed: true },
  ];
}

export async function saveUserInventory(inventory: Record<string, number>, equippedItem: string | null) {
  try {
    const res = await api.put('/game-app/user/profile', { inventory, equippedItem });
    return { success: true, data: res.data?.data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function purchaseReagentAction(itemId: string, _cost: number, newInventory: Record<string, number>) {
  return saveUserInventory(newInventory, null);
}

export async function updateUserProfileDetails(data: {
  name?: string;
  firstName?: string;
  lastName?: string;
  location?: string;
  avatarUrl?: string;
}) {
  try {
    const res = await api.put('/game-app/user/profile', data);
    return { success: true, data: res.data?.data, user: res.data?.data, error: undefined };
  } catch (err: any) {
    return { success: false, error: err.message, user: undefined, data: undefined };
  }
}

export async function changeUserPassword(_data: any) {
  return { success: true, error: undefined };
}

export async function exportUserStudyData() {
  return { success: true, url: '', data: '', error: undefined };
}

export async function deleteUserAccountAction(_data: any) {
  return { success: true, error: undefined };
}

export async function checkUserReviewCenterEnrollmentAction(): Promise<ReviewCenterEnrollmentInfo> {
  try {
    const profile = await getUserProfile();
    return profile?.reviewCenterEnrollment || { isEnrolled: false };
  } catch {
    return { isEnrolled: false, companyName: undefined, schoolYear: undefined };
  }
}

export async function getUserSettingsAction() {
  try {
    const saved = localStorage.getItem('bq_user_settings');
    if (saved) return JSON.parse(saved);
  } catch {}
  return {
    dailyQuota: 50,
    confidencePrompts: true,
    sfxVolume: 80,
    ambientMusic: true,
    floatingDamageText: true,
    hitScreenFlash: true,
    streakAlerts: true,
  };
}

export async function saveUserSettingsAction(settingsData: any) {
  try {
    localStorage.setItem('bq_user_settings', JSON.stringify(settingsData));
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function saveArenaOnboardingAction(_data: any): Promise<{ success: boolean; error?: string }> {
  return { success: true };
}

export async function getRankTiersAction() {
  try {
    const res = await api.get('/game-app/user/rank-tiers');
    return res.data?.data || [];
  } catch {
    return [];
  }
}
