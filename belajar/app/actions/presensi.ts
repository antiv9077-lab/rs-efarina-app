'use server';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

export async function getPresensi() {
  const res = await fetch(`${API_URL}/api/presensi`, { headers: await getAuthHeaders(), cache: 'no-store' });
  if (!res.ok) return [];
  return res.json();
}

export async function createPresensi(data: { date: string; name: string; timeIn: string; timeOut: string; status: string }) {
  const res = await fetch(`${API_URL}/api/presensi`, {
    method: 'POST',
    headers: await getAuthHeaders(),
    body: JSON.stringify(data)
  });
  revalidatePath('/presensi');
  return res.json();
}

export async function updatePresensi(id: string, data: { timeIn?: string; timeOut?: string; status?: string }) {
  const res = await fetch(`${API_URL}/api/presensi/${id}`, {
    method: 'PUT',
    headers: await getAuthHeaders(),
    body: JSON.stringify(data)
  });
  revalidatePath('/presensi');
  return res.json();
}

export async function deletePresensi(id: string) {
  const res = await fetch(`${API_URL}/api/presensi/${id}`, {
    method: 'DELETE',
    headers: await getAuthHeaders(),
  });
  revalidatePath('/presensi');
  return res.json();
}
