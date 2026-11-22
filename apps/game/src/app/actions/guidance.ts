import { api } from '@/lib/api';

export interface GuidanceAssignmentRecord {
  id: string;
  studentId: string;
  notes?: string;
  priority?: string;
  status: string;
  createdAt: string;
  studentAcknowledged?: boolean;
  reason?: string;
  guidanceNotes?: string;
  resolutionNotes?: string;
  advisor?: {
    name?: string;
    email?: string;
    title?: string;
    role?: string;
    phoneNumber?: string;
    location?: string;
  };
  subjectCategory?: string;
}

export async function getStudentGuidanceAssignmentsAction(): Promise<{ success: boolean; data: GuidanceAssignmentRecord[]; error?: string }> {
  try {
    const res = await api.get('/game-app/guidance/assignments');
    return { success: true, data: res.data?.data || [] };
  } catch (err: any) {
    return { success: false, data: [], error: err.message };
  }
}

export async function acknowledgeGuidanceAction(guidanceId: string): Promise<{ success: boolean; error?: string }> {
  try {
    await api.post('/game-app/guidance/acknowledge', { guidanceId });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
