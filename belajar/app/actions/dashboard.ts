'use server';
import { cookies } from 'next/headers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export async function getDashboardStats() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    const response = await fetch(`${API_URL}/api/dashboard`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      cache: 'no-store'
    });

    if (!response.ok) {
       throw new Error(`API error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    return {
      totalKaryawan: 0,
      totalPenggajianVal: 0,
      totalCuti: 0,
      hadirHariIni: 0,
      recentPresensi: []
    };
  }
}
