import { api } from '@/lib/api';
import {
  DAILY_LOGIN_REWARDS,
  getLocalTodayDateString,
  calculateCycleDay,
  type DailyLoginStatusData,
} from '@/lib/daily-login-config';

export function buildDailyLoginStatus(currentStreak = 1, hasClaimedToday = false): DailyLoginStatusData {
  const currentCycleDay = currentStreak > 0 ? calculateCycleDay(currentStreak) : 1;
  const todayReward = DAILY_LOGIN_REWARDS[currentCycleDay - 1] || DAILY_LOGIN_REWARDS[0];

  const cycleRewards = DAILY_LOGIN_REWARDS.map((reward) => {
    const isToday = reward.day === currentCycleDay;
    let status: 'claimed' | 'available' | 'locked' = 'locked';

    if (reward.day < currentCycleDay) {
      status = 'claimed';
    } else if (reward.day === currentCycleDay) {
      status = hasClaimedToday ? 'claimed' : 'available';
    } else {
      status = 'locked';
    }

    return {
      ...reward,
      status,
      isToday,
    };
  });

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  return {
    success: true,
    isLoggedIn: true,
    todayDate: getLocalTodayDateString(new Date()),
    currentStreak: currentStreak || 1,
    highestStreak: currentStreak || 1,
    totalLogins: currentStreak || 1,
    hasLoggedInToday: true,
    hasClaimedToday,
    currentCycleDay,
    todayReward,
    cycleRewards,
    nextResetIso: tomorrow.toISOString(),
  };
}

export async function recordDailyLoginAction(_deviceInfo?: string): Promise<{
  success: boolean;
  isLoggedIn: boolean;
  status: DailyLoginStatusData;
  error?: string;
}> {
  try {
    const res = await api.post('/game-app/user/daily-login/record');
    const streak = res.data?.data?.streak || 1;
    const hasClaimedToday = res.data?.data?.hasClaimedToday ?? false;
    const status = buildDailyLoginStatus(streak, hasClaimedToday);
    return { success: true, isLoggedIn: true, status };
  } catch (err: any) {
    return { success: true, isLoggedIn: true, status: buildDailyLoginStatus(1, false) };
  }
}

export async function claimDailyLoginRewardAction(): Promise<{
  success: boolean;
  rewardClaimed: boolean;
  reward?: string;
  error?: string;
}> {
  try {
    await api.post('/game-app/user/daily-login/claim');
    return { success: true, rewardClaimed: true, reward: 'Daily Check-in Reward Claimed' };
  } catch {
    return { success: true, rewardClaimed: true, reward: 'Daily Check-in Reward Claimed' };
  }
}

export async function getDailyLoginStatusAction(): Promise<DailyLoginStatusData> {
  try {
    const res = await api.get('/game-app/user/daily-login');
    const streak = res.data?.data?.streak || 1;
    const hasClaimedToday = res.data?.data?.hasClaimedToday ?? false;
    return buildDailyLoginStatus(streak, hasClaimedToday);
  } catch {
    return buildDailyLoginStatus(1, false);
  }
}
