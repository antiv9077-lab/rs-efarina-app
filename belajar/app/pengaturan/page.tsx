'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../page.module.css';

export default function PengaturanPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saved, setSaved] = useState(false);

  React.useEffect(() => {
    const cookies = document.cookie.split(';');
    const userNameCookie = cookies.find(c => c.trim().startsWith('user_name='));
    const userEmailCookie = cookies.find(c => c.trim().startsWith('user_email='));
    
    if (userNameCookie) {
      setName(decodeURIComponent(userNameCookie.split('=')[1]));
    }
    if (userEmailCookie) {
      setEmail(decodeURIComponent(userEmailCookie.split('=')[1]));
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    setCurrentPassword('');
    setNewPassword('');
  };

  const handleLogout = () => {
    document.cookie = "auth_token=; path=/; max-age=0;";
    document.cookie = "user_role=; path=/; max-age=0;";
    document.cookie = "user_name=; path=/; max-age=0;";
    document.cookie = "user_email=; path=/; max-age=0;";
    router.push('/login');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Pengaturan Akun</h2>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '500px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '8px' }}>Nama Lengkap</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', outline: 'none', transition: 'border-color 0.3s' }}
              onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '8px' }}>Email Akses</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', outline: 'none', transition: 'border-color 0.3s' }}
              onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>
          
          <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', margin: '10px 0' }}></div>

          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '8px' }}>Kata Sandi Saat Ini</label>
            <input 
              type="password" 
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', outline: 'none', transition: 'border-color 0.3s' }}
              placeholder="Biarkan kosong jika tidak ingin mengubah"
              onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '8px' }}>Kata Sandi Baru</label>
            <input 
              type="password" 
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', outline: 'none', transition: 'border-color 0.3s' }}
              onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>

          <div style={{ display: 'flex', gap: '16px', marginTop: '10px' }}>
            <button 
              type="submit" 
              style={{ padding: '12px 24px', borderRadius: '12px', background: '#38bdf8', color: '#020617', fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'transform 0.1s' }}
              onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              Simpan Perubahan
            </button>
            {saved && <span style={{ color: '#34d399', alignSelf: 'center', fontSize: '0.9rem' }}>✓ Berhasil disimpan</span>}
          </div>
        </form>
      </section>

      <section className={styles.card} style={{ borderColor: 'rgba(248, 113, 113, 0.2)' }}>
        <h2 className={styles.cardTitle} style={{ color: '#f87171', marginBottom: '20px' }}>Akses Sistem</h2>
        <button 
          onClick={handleLogout}
          style={{ padding: '12px 24px', borderRadius: '12px', background: 'rgba(248, 113, 113, 0.1)', color: '#f87171', fontWeight: 600, border: '1px solid rgba(248, 113, 113, 0.3)', cursor: 'pointer', maxWidth: '200px', transition: 'background 0.2s' }}
          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(248, 113, 113, 0.2)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'rgba(248, 113, 113, 0.1)'}
        >
          Keluar (Logout)
        </button>
      </section>
    </div>
  );
}
