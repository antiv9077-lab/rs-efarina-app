'use client';
import { useState, useRef, useEffect, Suspense } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import styles from './layout.module.css';

function HeaderContent() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    const cookies = document.cookie.split(';');
    const userRoleCookie = cookies.find(c => c.trim().startsWith('user_role='));
    const userNameCookie = cookies.find(c => c.trim().startsWith('user_name='));
    if (userRoleCookie) {
      setUserRole(userRoleCookie.split('=')[1]);
    }
    if (userNameCookie) {
      setUserName(decodeURIComponent(userNameCookie.split('=')[1]));
    }
  }, []);
  
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'Ada 3 karyawan terlambat hari ini.', time: '10 menit yang lalu', isRead: false },
    { id: 2, text: 'Laporan Payroll bulan April disetujui.', time: '1 jam yang lalu', isRead: false }
  ]);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close notification dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    document.cookie = "auth_token=; path=/; max-age=0;";
    document.cookie = "user_role=; path=/; max-age=0;";
    document.cookie = "user_name=; path=/; max-age=0;";
    document.cookie = "user_email=; path=/; max-age=0;";
    router.push('/login');
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const readMessage = (id: number) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('q', searchQuery);
      router.push(`${pathname}?${params.toString()}`);
    } else {
      router.push(pathname); // clear query
    }
  };

  const getTitle = () => {
    switch (pathname) {
      case '/': return 'Dashboard HRD & Penggajian';
      case '/karyawan': return 'Data Karyawan';
      case '/presensi': return 'Presensi Karyawan';
      case '/cuti': return 'Pengajuan Cuti Karyawan';
      case '/penggajian': return 'Penggajian Karyawan';
      case '/laporan': return 'Laporan HRD';
      case '/pengaturan': return 'Pengaturan Sistem';
      default: return 'Dashboard';
    }
  };

  return (
    <header className={styles.header}>
      <h1 className={styles.headerTitle}>{getTitle()}</h1>
      <div className={styles.headerActions}>
        <form onSubmit={handleSearch} className={styles.searchContainer}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input 
            type="text" 
            placeholder="Cari (Filter data)..." 
            className={styles.searchInput}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div style={{ position: 'relative' }} ref={notifRef}>
          <button 
            className={styles.iconButton} 
            aria-label="Notifications"
            onClick={() => setShowNotifications(!showNotifications)}
            style={{ background: showNotifications ? 'rgba(56, 189, 248, 0.15)' : '' }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            {unreadCount > 0 && (
              <div style={{ position: 'absolute', top: '8px', right: '10px', width: '8px', height: '8px', backgroundColor: '#f87171', borderRadius: '50%' }}></div>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div style={{
              position: 'absolute', top: '120%', right: '0', width: '320px', background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.5)', zIndex: 100, overflow: 'hidden'
            }}>
              <div style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Notifikasi</span>
                {unreadCount > 0 && (
                  <span style={{ fontSize: '0.75rem', background: 'rgba(56,189,248,0.2)', color: '#38bdf8', padding: '2px 8px', borderRadius: '99px' }}>{unreadCount} Baru</span>
                )}
              </div>
              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {notifications.length > 0 ? notifications.map(notif => (
                  <div 
                    key={notif.id}
                    onClick={() => readMessage(notif.id)}
                    style={{ 
                      padding: '16px', 
                      borderBottom: '1px solid rgba(255,255,255,0.02)', 
                      display: 'flex', 
                      gap: '12px',
                      cursor: 'pointer',
                      background: notif.isRead ? 'transparent' : 'rgba(56, 189, 248, 0.03)',
                      transition: 'background 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = notif.isRead ? 'rgba(255,255,255,0.02)' : 'rgba(56, 189, 248, 0.08)'}
                    onMouseOut={(e) => e.currentTarget.style.background = notif.isRead ? 'transparent' : 'rgba(56, 189, 248, 0.03)'}
                  >
                    <div style={{ 
                      width: '8px', height: '8px', borderRadius: '50%', 
                      background: notif.isRead ? 'transparent' : '#38bdf8', 
                      marginTop: '6px', flexShrink: 0 
                    }}></div>
                    <div>
                      <div style={{ fontSize: '0.9rem', color: notif.isRead ? '#94a3b8' : '#f8fafc', marginBottom: '4px', transition: 'color 0.2s' }}>{notif.text}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{notif.time}</div>
                    </div>
                  </div>
                )) : (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                    Belum ada notifikasi
                  </div>
                )}
              </div>
              
              {unreadCount > 0 && (
                <button 
                  onClick={markAllAsRead}
                  style={{ width: '100%', padding: '12px', background: 'transparent', border: 'none', borderTop: '1px solid rgba(255,255,255,0.05)', color: '#38bdf8', cursor: 'pointer', fontSize: '0.85rem', transition: 'background 0.2s' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  Tandai Semua Dibaca
                </button>
              )}
            </div>
          )}
        </div>
        
        <div style={{ position: 'relative' }} ref={profileRef}>
          <div style={{ position: 'relative' }}>
            <div 
              className={styles.profilePic} 
              title="Profil Pengguna"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              style={{ border: showProfileMenu ? '2px solid rgba(255,255,255,0.5)' : '', transform: showProfileMenu ? 'scale(1.05)' : '', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #38bdf8, #818cf8)', color: '#fff', fontWeight: 'bold' }}
            >
              {userName ? userName.charAt(0).toUpperCase() : 'U'}
            </div>
            {/* Real-time online indicator */}
            <div style={{ position: 'absolute', bottom: 0, right: 0, width: '10px', height: '10px', backgroundColor: '#22c55e', borderRadius: '50%', border: '2px solid #0f172a' }}></div>
          </div>
          
          {/* Profile Menu Dropdown */}
          {showProfileMenu && (
            <div style={{
              position: 'absolute', top: '120%', right: '0', width: '220px', background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.5)', zIndex: 100, overflow: 'hidden', paddingBottom: '4px'
            }}>
              <div style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                <div style={{ fontWeight: 600, color: '#f8fafc', fontSize: '1rem', marginBottom: '4px' }}>{userName || 'User Profil'}</div>
              </div>
              <div style={{ padding: '8px' }}>
                <button 
                  onClick={() => { setShowProfileMenu(false); router.push('/pengaturan'); }}
                  style={{ width: '100%', padding: '10px 12px', background: 'transparent', border: 'none', color: '#cbd5e1', cursor: 'pointer', fontSize: '0.9rem', textAlign: 'left', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                  Pengaturan Akun
                </button>
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', margin: '4px 0' }}></div>
                <button 
                  onClick={handleLogout}
                  style={{ width: '100%', padding: '10px 12px', background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.9rem', textAlign: 'left', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(248,113,113,0.1)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                  Keluar / Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default function Header() {
  return (
    <Suspense fallback={<header className={styles.header}></header>}>
      <HeaderContent />
    </Suspense>
  );
}
