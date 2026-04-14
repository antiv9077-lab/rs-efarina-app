'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    // Kurangi countdown setiap detik
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    // Redirect setelah 5 detik
    const redirectTimer = setTimeout(() => {
      router.push('/');
    }, 5000);

    return () => {
      clearInterval(timer);
      clearTimeout(redirectTimer);
    };
  }, [router]);

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      background: '#0f172a',
      color: '#f8fafc',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <h1 style={{ fontSize: '6rem', margin: 0, color: '#38bdf8', fontWeight: 800 }}>404</h1>
      <h2 style={{ fontSize: '2rem', marginTop: '10px', marginBottom: '20px', fontWeight: 500 }}>
        Page Not Found
      </h2>
      <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: '30px', textAlign: 'center' }}>
        Halaman yang Anda cari tidak ditemukan atau URL salah.<br />
        Dialihkan ke Dashboard secara otomatis dalam <strong style={{ color: '#f8fafc' }}>{countdown} detik</strong>...
      </p>
    </div>
  );
}
