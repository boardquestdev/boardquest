import { api } from '@/lib/api';

export async function sendVerificationCode(email: string, name?: string) {
  try {
    const res = await api.post('/game-app/auth/send-code', { email, name });
    return { success: true, ...res.data?.data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function verifyEmailAndSignUp(formData: FormData | any) {
  try {
    const body = formData instanceof FormData ? Object.fromEntries((formData as any).entries()) : formData;
    const res = await api.post('/game-app/auth/register', body);
    return { success: true, ...res.data?.data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function signUp(formData: FormData | any) {
  return verifyEmailAndSignUp(formData);
}

export async function login(formData: FormData | any) {
  try {
    const body = formData instanceof FormData ? Object.fromEntries((formData as any).entries()) : formData;
    const res = await api.post('/game-app/auth/login', body);
    return { success: true, ...res.data?.data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function logout() {
  try {
    await api.post('/game-app/auth/logout');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function getCurrentUser() {
  try {
    const res = await api.get('/game-app/auth/me');
    return res.data?.data;
  } catch {
    return null;
  }
}
