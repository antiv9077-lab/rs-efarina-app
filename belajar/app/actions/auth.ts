'use server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export async function loginUser(email: string, password: string) {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        return { success: false, message: 'Email atau kata sandi salah' };
      }
      return { success: false, message: 'Terjadi kesalahan sistem' };
    }

    const data = await response.json();
    return {
      success: true,
      user: {
        name: data.user?.name || data.name,
        role: data.user?.role || data.role,
        email: data.user?.email || data.email,
        token: data.access_token || data.token
      }
    };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, message: 'Terjadi kesalahan sistem, pastikan backend berjalan' };
  }
}
