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

export async function getPenggajian() {
  const res = await fetch(`${API_URL}/api/penggajian`, { headers: await getAuthHeaders(), cache: 'no-store' });
  if (!res.ok) return [];
  return res.json();
}

export async function createPenggajian(data: any) {
  const res = await fetch(`${API_URL}/api/penggajian`, {
    method: 'POST',
    headers: await getAuthHeaders(),
    body: JSON.stringify(data)
  });
  revalidatePath('/penggajian');
  return res.json();
}

export async function updatePenggajian(id: string, data: any) {
  const res = await fetch(`${API_URL}/api/penggajian/${id}`, {
    method: 'PUT',
    headers: await getAuthHeaders(),
    body: JSON.stringify(data)
  });
  revalidatePath('/penggajian');
  return res.json();
}

export async function deletePenggajian(id: string) {
  const res = await fetch(`${API_URL}/api/penggajian/${id}`, {
    method: 'DELETE',
    headers: await getAuthHeaders(),
  });
  revalidatePath('/penggajian');
  return res.json();
}
