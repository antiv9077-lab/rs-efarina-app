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

export async function getLaporan() {
  const res = await fetch(`${API_URL}/api/laporan`, { headers: await getAuthHeaders(), cache: 'no-store' });
  if (!res.ok) return [];
  return res.json();
}

export async function createLaporan(data: any) {
  const res = await fetch(`${API_URL}/api/laporan`, {
    method: 'POST',
    headers: await getAuthHeaders(),
    body: JSON.stringify(data)
  });
  revalidatePath('/laporan');
  return res.json();
}

export async function deleteLaporan(id: string) {
  const res = await fetch(`${API_URL}/api/laporan/${id}`, {
    method: 'DELETE',
    headers: await getAuthHeaders(),
  });
  revalidatePath('/laporan');
  return res.json();
}

export async function getLaporanPDFData(type: string) {
  const res = await fetch(`${API_URL}/api/laporan/pdf?type=${encodeURIComponent(type)}`, { 
    headers: await getAuthHeaders(), 
    cache: 'no-store' 
  });
  if (!res.ok) return [];
  return res.json();
}
