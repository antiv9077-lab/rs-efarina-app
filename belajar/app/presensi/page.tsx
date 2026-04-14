'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from '../page.module.css';
import { getPresensi } from '../actions/presensi';

type Presensi = { id?: string; date: string; name: string; timeIn: string; timeOut: string; status: string };

function PresensiContent() {
  const searchParams = useSearchParams();
  const q = (searchParams.get('q') || '').toLowerCase();

  const [data, setData] = useState<Presensi[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const dbData = await getPresensi();
      setData(dbData.map((p: any) => ({
        id: p.id,
        date: p.date,
        name: p.name,
        timeIn: p.timeIn,
        timeOut: p.timeOut,
        status: p.status
      })));
      setIsLoading(false);
    }
    load();
  }, []);

  const filtered = data.filter(p => 
    p.name.toLowerCase().includes(q) || p.status.toLowerCase().includes(q) || p.date.toLowerCase().includes(q)
  );

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Data Presensi Karyawan</h2>
      
      {q && (
        <div style={{ marginBottom: '20px', color: '#38bdf8', fontSize: '0.9rem' }}>
          Menampilkan hasil filter untuk: <strong>"{searchParams.get('q')}"</strong>
        </div>
      )}

      <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.05)', color: '#94a3b8', fontSize: '0.85rem' }}>
              <th style={{ padding: '16px' }}>Tanggal</th>
              <th style={{ padding: '16px' }}>Nama Karyawan</th>
              <th style={{ padding: '16px' }}>Jam Masuk</th>
              <th style={{ padding: '16px' }}>Jam Keluar</th>
              <th style={{ padding: '16px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? filtered.map((p, i) => (
              <tr key={i} style={{ borderTop: '1px solid rgba(255,255,255,0.05)', color: '#f8fafc', fontSize: '0.95rem' }}>
                <td style={{ padding: '16px', color: '#cbd5e1' }}>{p.date}</td>
                <td style={{ padding: '16px', fontWeight: 500 }}>{p.name}</td>
                <td style={{ padding: '16px' }}>{p.timeIn}</td>
                <td style={{ padding: '16px' }}>{p.timeOut}</td>
                <td style={{ padding: '16px' }}>
                  <span style={{ 
                    padding: '4px 10px', 
                    background: p.status.includes('Hadir') ? 'rgba(52, 211, 153, 0.1)' : p.status.includes('Terlambat') ? 'rgba(251, 191, 36, 0.1)' : 'rgba(248, 113, 113, 0.1)', 
                    color: p.status.includes('Hadir') ? '#34d399' : p.status.includes('Terlambat') ? '#fbbf24' : '#f87171', 
                    borderRadius: '99px', fontSize: '0.8rem' 
                  }}>
                    {p.status}
                  </span>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                  {isLoading ? 'Mengambil log absensi dari Database...' : 'Tidak ada data presensi yang ditemukan di Database.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function PresensiPage() {
  return (
    <Suspense fallback={<div className={styles.card}>Memuat data...</div>}>
      <PresensiContent />
    </Suspense>
  );
}
