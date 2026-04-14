'use client';
import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import styles from './page.module.css';
import { getDashboardStats } from './actions/dashboard';

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const q = (searchParams.get('q') || '').toLowerCase();

  type LogPresensi = { id?: string; name: string; timeIn: string; status: string };

  const chartData = [85, 88, 92, 90, 85, 95, 96, 91, 89, 94, 98, 95];

  const [dbStats, setDbStats] = useState({ 
    totalKaryawan: 0, 
    totalPenggajianVal: 0, 
    totalCuti: 0, 
    hadirHariIni: 0, 
    recentPresensi: [] as LogPresensi[],
    isLoading: true 
  });
  const [role, setRole] = useState('admin');
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const cookies = document.cookie.split(';');
    const userRoleCookie = cookies.find(c => c.trim().startsWith('user_role='));
    const userNameCookie = cookies.find(c => c.trim().startsWith('user_name='));
    
    if (userRoleCookie) {
      setRole(userRoleCookie.split('=')[1]);
    }
    if (userNameCookie) {
      setUserName(decodeURIComponent(userNameCookie.split('=')[1]));
    }

    getDashboardStats().then(res => {
      setDbStats({ 
        totalKaryawan: res.totalKaryawan, 
        totalPenggajianVal: res.totalPenggajianVal, 
        totalCuti: res.totalCuti || 0,
        hadirHariIni: res.hadirHariIni || 0,
        recentPresensi: res.recentPresensi || [],
        isLoading: false 
      });
    });
  }, []);

  const formatRp = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
  };

  const filteredAttendance = dbStats.recentPresensi.filter(a => 
    a.name.toLowerCase().includes(q) || a.status.toLowerCase().includes(q)
  );

  return (
    <>
      <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 8px 0', color: '#f8fafc' }}>
            Dashboard
          </h1>
          <p style={{ color: '#94a3b8', margin: 0 }}>Berikut adalah ikhtisar dari sistem manajemen rumah sakit Anda.</p>
        </div>
      </div>

      <section className={styles.statsGrid}>
        {(role === 'admin' || role === 'sdm') && (
          <div className={styles.statCard} onClick={() => router.push('/karyawan')}>
            <div className={styles.statHeader}>
              <span>Total Karyawan</span>
              <div className={`${styles.statIcon} ${styles.iconBlue}`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              </div>
            </div>
            <div className={styles.statValue}>{dbStats.isLoading ? '...' : dbStats.totalKaryawan}</div>
          </div>
        )}

        {(role === 'admin' || role === 'sdm') && (
          <div className={styles.statCard} onClick={() => router.push('/presensi')}>
            <div className={styles.statHeader}>
              <span>Hadir Hari Ini</span>
              <div className={`${styles.statIcon} ${styles.iconGreen}`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              </div>
            </div>
            <div className={styles.statValue}>{dbStats.isLoading ? '...' : dbStats.hadirHariIni}</div>
          </div>
        )}

        {(role === 'admin' || role === 'keuangan') && (
          <div className={styles.statCard} onClick={() => router.push('/penggajian')}>
            <div className={styles.statHeader}>
              <span>Total Penggajian</span>
              <div className={`${styles.statIcon} ${styles.iconPurple}`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M12 12h.01"/><path d="M17 12h.01"/><path d="M7 12h.01"/></svg>
              </div>
            </div>
            <div className={styles.statValue}>{dbStats.isLoading ? '...' : formatRp(dbStats.totalPenggajianVal)}</div>
          </div>
        )}

        {(role === 'admin' || role === 'sdm') && (
          <div className={styles.statCard} onClick={() => router.push('/presensi?q=izin')}>
            <div className={styles.statHeader}>
              <span>Cuti / Izin / Sakit</span>
              <div className={`${styles.statIcon} ${styles.iconOrange}`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              </div>
            </div>
            <div className={styles.statValue}>{dbStats.isLoading ? '...' : dbStats.totalCuti}</div>
          </div>
        )}
      </section>

      <section className={styles.dashboardLayout}>
        {(role === 'admin' || role === 'sdm') && (
          <>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Tren Kehadiran (12 Hari Terakhir)</h2>
              <div className={styles.chartPlaceholder}>
                {chartData.map((height, i) => (
                  <div key={i} className={styles.bar} style={{ height: `${height}%` }} title={`${height}% Hadir`}></div>
                ))}
              </div>
            </div>
            <div className={styles.card}>
               <h2 className={styles.cardTitle}>Log Presensi Terbaru</h2>
               {q && <div style={{ marginBottom: '16px', color: '#38bdf8', fontSize: '0.85rem' }}>Filter aktif: "{searchParams.get('q')}"</div>}
               <div className={styles.activityList}>
                 {filteredAttendance.length > 0 ? filteredAttendance.map((log, i) => (
                   <div key={i} className={styles.activityItem} onClick={() => router.push(`/presensi?q=${encodeURIComponent(log.name)}`)}>
                     <div className={styles.activityIcon}>
                       <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                     </div>
                     <div className={styles.activityInfo}>
                       <div className={styles.activityTitle}>{log.name}</div>
                       <div className={styles.activityTime}>Via Sistem Terpusat</div>
                     </div>
                     <div style={{ textAlign: 'right' }}>
                       <div className={`${styles.activityAmount} ${log.status === 'Hadir' ? styles.positive : styles.negative}`}>
                         {log.status}
                       </div>
                       <div className={styles.activityTime}>{log.timeIn}</div>
                     </div>
                   </div>
                 )) : (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                      Tidak ada kecocokan data presensi.
                    </div>
                 )}
               </div>
            </div>
          </>
        )}
        
        {role === 'keuangan' && (
          <div className={styles.card} style={{ gridColumn: '1 / -1' }}>
            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
              <div style={{ marginBottom: '16px' }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M12 12h.01"/><path d="M17 12h.01"/><path d="M7 12h.01"/></svg>
              </div>
              <h3 style={{ color: '#f8fafc', fontSize: '1.25rem', marginBottom: '8px' }}>Dashboard Keuangan</h3>
              <p style={{ maxWidth: '400px', margin: '0 auto', lineHeight: '1.5' }}>
                Selamat datang di sistem manajemen penggajian. Silakan akses menu <strong>Penggajian</strong> dan <strong>Laporan</strong> di sidebar untuk mengelola arus kas dan gaji karyawan.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className={styles.dashboardLayout}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Tren Kehadiran (12 Hari Terakhir)</h2>
          <div className={styles.chartPlaceholder}>
            {chartData.map((height, i) => (
              <div key={i} className={styles.bar} style={{ height: `${height}%` }} title={`${height}% Hadir`}></div>
            ))}
          </div>
        </div>

        <div className={styles.card}>
           <h2 className={styles.cardTitle}>Log Presensi Terbaru</h2>
           {q && <div style={{ marginBottom: '16px', color: '#38bdf8', fontSize: '0.85rem' }}>Filter aktif: "{searchParams.get('q')}"</div>}
           <div className={styles.activityList}>
             {filteredAttendance.length > 0 ? filteredAttendance.map((log, i) => (
               <div key={i} className={styles.activityItem} onClick={() => router.push(`/presensi?q=${encodeURIComponent(log.name)}`)}>
                 <div className={styles.activityIcon}>
                   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                 </div>
                 <div className={styles.activityInfo}>
                   <div className={styles.activityTitle}>{log.name}</div>
                   <div className={styles.activityTime}>Via Sistem Terpusat</div>
                 </div>
                 <div style={{ textAlign: 'right' }}>
                   <div className={`${styles.activityAmount} ${log.status === 'Hadir' ? styles.positive : styles.negative}`}>
                     {log.status}
                   </div>
                   <div className={styles.activityTime}>{log.timeIn}</div>
                 </div>
               </div>
             )) : (
                <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                  Tidak ada kecocokan data presensi.
                </div>
             )}
           </div>
        </div>
      </section>
    </>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<div className={styles.statsGrid}>Loading...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
