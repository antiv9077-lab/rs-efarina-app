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

export async function getCuti() {
  const res = await fetch(`${API_URL}/api/cuti`, { headers: await getAuthHeaders(), cache: 'no-store' });
  if (!res.ok) return [];
  return res.json();
}

export async function createCuti(data: { leaveId: string; name: string; startDate: string; endDate: string; type: string; status: string; reason: string }) {
  const res = await fetch(`${API_URL}/api/cuti`, {
    method: 'POST',
    headers: await getAuthHeaders(),
    body: JSON.stringify(data)
  });
  revalidatePath('/cuti');
  return res.json();
}

export async function updateCuti(id: string, data: { status?: string; name?: string; type?: string; startDate?: string; endDate?: string; reason?: string }) {
  const res = await fetch(`${API_URL}/api/cuti/${id}`, {
    method: 'PUT',
    headers: await getAuthHeaders(),
    body: JSON.stringify(data)
  });
  revalidatePath('/cuti');
  return res.json();
}

export async function deleteCuti(id: string) {
  const res = await fetch(`${API_URL}/api/cuti/${id}`, {
    method: 'DELETE',
    headers: await getAuthHeaders(),
  });
  revalidatePath('/cuti');
  return res.json();
}
