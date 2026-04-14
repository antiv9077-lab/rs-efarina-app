'use server'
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

export async function getKaryawan() {
  const res = await fetch(`${API_URL}/api/karyawan`, { headers: await getAuthHeaders(), cache: 'no-store' });
  if (!res.ok) return [];
  return res.json();
}

export async function createKaryawan(data: { employeeId: string; name: string; role: string; dept: string; status: string }) {
  const res = await fetch(`${API_URL}/api/karyawan`, {
    method: 'POST',
    headers: await getAuthHeaders(),
    body: JSON.stringify(data)
  });
  revalidatePath('/karyawan');
  return res.json();
}

export async function updateKaryawan(id: string, data: { name: string; role: string; dept: string; status: string }) {
  const res = await fetch(`${API_URL}/api/karyawan/${id}`, {
    method: 'PUT',
    headers: await getAuthHeaders(),
    body: JSON.stringify(data)
  });
  revalidatePath('/karyawan');
  return res.json();
}

export async function deleteKaryawan(id: string) {
  const res = await fetch(`${API_URL}/api/karyawan/${id}`, {
    method: 'DELETE',
    headers: await getAuthHeaders(),
  });
  revalidatePath('/karyawan');
  return res.json();
}
