'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { loginUser } from '../actions/auth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const res = await loginUser(email, password);

    if (res.success && res.user) {
      document.cookie = `auth_token=${res.user.token}; path=/; max-age=86400;`;
      document.cookie = `user_role=${res.user.role}; path=/; max-age=86400;`;
      document.cookie = `user_name=${encodeURIComponent(res.user.name)}; path=/; max-age=86400;`;
      document.cookie = `user_email=${encodeURIComponent(res.user.email)}; path=/; max-age=86400;`;
      router.push('/');
    } else {
      setError(res.message || 'Email atau kata sandi salah.');
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#020617', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, sans-serif' }}>
      <div style={{
        background: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '24px',
        padding: '48px',
        width: '100%',
        maxWidth: '440px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '80px', height: '80px', borderRadius: '20px', background: 'rgba(255, 255, 255, 0.9)', boxShadow: '0 10px 25px -5px rgba(56, 189, 248, 0.3)', marginBottom: '24px', overflow: 'hidden' }}>
            <img src="/logo.png" alt="RS Efarina Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '10px' }} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#f8fafc', margin: '0 0 8px 0' }}>Welcome Back</h1>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.95rem' }}>Login ke sistem HR RS Efarina</p>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {error && (
            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(248, 113, 113, 0.1)', border: '1px solid rgba(248, 113, 113, 0.2)', color: '#f87171', fontSize: '0.9rem', textAlign: 'center' }}>
              {error}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '8px', fontWeight: 500 }}>Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', outline: 'none', transition: 'border-color 0.2s', fontSize: '0.95rem', boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '8px', fontWeight: 500 }}>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', outline: 'none', transition: 'border-color 0.2s', fontSize: '0.95rem', boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              marginTop: '12px', padding: '14px', borderRadius: '12px', background: 'linear-gradient(135deg, #38bdf8, #818cf8)', border: 'none', color: '#ffffff', fontWeight: 600, fontSize: '1rem', cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1, transition: 'opacity 0.2s, transform 0.1s'
            }}
            onMouseDown={(e) => !isLoading && (e.currentTarget.style.transform = 'scale(0.98)')}
            onMouseUp={(e) => !isLoading && (e.currentTarget.style.transform = 'scale(1)')}
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
