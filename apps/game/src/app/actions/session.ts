export interface ActiveSessionRecord {
  id: string;
  sessionId?: string;
  deviceName?: string;
  ipAddress?: string;
  device?: string;
  browser?: string;
  os?: string;
  lastActive: string;
  isCurrent?: boolean;
}

export async function trackActiveSessionAction() {
  return { success: true };
}

export async function getActiveSessionsAction(): Promise<{ success: boolean; sessions: ActiveSessionRecord[] }> {
  return { success: true, sessions: [] };
}

export async function terminateSessionAction(_sessionId: string) {
  return { success: true };
}
