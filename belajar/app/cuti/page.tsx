'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from '../page.module.css';
import { getCuti, createCuti, updateCuti, deleteCuti } from '../actions/cuti';

type Cuti = { dbId?: string; id: string; name: string; startDate: string; endDate: string; type: string; status: string; reason: string };

function CutiContent() {
  const searchParams = useSearchParams();
  const q = (searchParams.get('q') || '').toLowerCase();

  const [data, setData] = useState<Cuti[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const dbData = await getCuti();
      setData(dbData.map((c: any) => ({
        dbId: c.id,
        id: c.leaveId,
        name: c.name,
        startDate: c.startDate,
        endDate: c.endDate,
        type: c.type,
        status: c.status,
        reason: c.reason
      })));
      setIsLoading(false);
    }
    load();
  }, []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [formData, setFormData] = useState<Cuti>({ id: '', name: '', startDate: '', endDate: '', type: 'Tahunan', status: 'Menunggu', reason: '' });

  const filtered = data.filter(c => 
    c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.type.toLowerCase().includes(q) || c.status.toLowerCase().includes(q)
  );

  const handleOpenAdd = () => {
    setModalMode('create');
    setFormData({ id: `LV-00${data.length + 1}`, name: '', startDate: '', endDate: '', type: 'Tahunan', status: 'Menunggu', reason: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Cuti) => {
    setModalMode('edit');
    setFormData({ ...c });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, dbId?: string) => {
    if (window.confirm('Hapus rincian pengajuan cuti ini secara permanen dari database?')) {
      if (dbId) await deleteCuti(dbId);
      setData(data.filter(c => c.id !== id));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (modalMode === 'create') {
      const res = await createCuti({
        leaveId: formData.id,
        name: formData.name,
        startDate: formData.startDate,
        endDate: formData.endDate,
        type: formData.type,
        status: formData.status,
        reason: formData.reason
      });
      setData([{...formData, dbId: res.id}, ...data]);
    } else {
      if (formData.dbId) {
        await updateCuti(formData.dbId, {
          name: formData.name,
          startDate: formData.startDate,
          endDate: formData.endDate,
          type: formData.type,
          status: formData.status,
          reason: formData.reason
        });
      }
      setData(data.map(c => c.id === formData.id ? formData : c));
    }
    setIsModalOpen(false);
  };

  const getStatusColor = (status: string) => {
    if (status === 'Disetujui') return { bg: 'rgba(52, 211, 153, 0.1)', color: '#34d399' };
    if (status === 'Ditolak') return { bg: 'rgba(248, 113, 113, 0.1)', color: '#f87171' };
    return { bg: 'rgba(251, 191, 36, 0.1)', color: '#fbbf24' }; // Menunggu
  };

  return (
    <>
      <section className={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 className={styles.cardTitle} style={{ margin: 0 }}>Pengajuan Cuti Karyawan</h2>
          <button 
            onClick={handleOpenAdd}
            style={{ padding: '10px 16px', background: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'transform 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="12" y1="14" x2="12" y2="18"/><line x1="10" y1="16" x2="14" y2="16"/></svg>
            Buat Pengajuan
          </button>
        </div>
        
        {q && (
          <div style={{ marginBottom: '20px', color: '#38bdf8', fontSize: '0.9rem' }}>
            Menampilkan hasil filter untuk: <strong>"{searchParams.get('q')}"</strong>
          </div>
        )}

        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.05)', color: '#94a3b8', fontSize: '0.85rem' }}>
                <th style={{ padding: '16px' }}>ID</th>
                <th style={{ padding: '16px' }}>Nama Karyawan</th>
                <th style={{ padding: '16px' }}>Tanggal Cuti</th>
                <th style={{ padding: '16px' }}>Tipe Cuti</th>
                <th style={{ padding: '16px' }}>Status</th>
                <th style={{ padding: '16px', textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? filtered.map((c) => {
                const sc = getStatusColor(c.status);
                return (
                  <tr key={c.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)', color: '#f8fafc', fontSize: '0.95rem' }}>
                    <td style={{ padding: '16px', color: '#cbd5e1', fontSize: '0.85rem' }}>{c.id}</td>
                    <td style={{ padding: '16px', fontWeight: 500 }}>{c.name}</td>
                    <td style={{ padding: '16px', fontSize: '0.9rem', color: '#cbd5e1' }}>{c.startDate} <span style={{color:'#64748b'}}>s/d</span> {c.endDate}</td>
                    <td style={{ padding: '16px' }}>{c.type}</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ 
                        padding: '4px 10px', background: sc.bg, color: sc.color, 
                        borderRadius: '99px', fontSize: '0.8rem', fontWeight: 500
                      }}>
                        {c.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                       <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                          <button onClick={() => handleOpenEdit(c)} style={{ padding: '6px 12px', background: 'rgba(56,189,248,0.1)', border: '1px solid rgba(56,189,248,0.2)', color: '#38bdf8', borderRadius: '6px', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(56,189,248,0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(56,189,248,0.1)'}>Tinjau</button>
                          <button onClick={() => handleDelete(c.id, c.dbId)} style={{ padding: '6px 12px', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171', borderRadius: '6px', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(248,113,113,0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(248,113,113,0.1)'}>Hapus</button>
                       </div>
                    </td>
                  </tr>
                )
              }) : (
                <tr>
                  <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                    Tidak ada pengajuan cuti yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(2, 6, 23, 0.8)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '440px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', overflowY: 'auto', maxHeight: '90vh' }}>
            <h3 style={{ margin: '0 0 24px 0', fontSize: '1.25rem', fontWeight: 600, color: '#f8fafc' }}>
              {modalMode === 'create' ? 'Buat Pengajuan Cuti Baru' : 'Tinjauan Pengajuan Cuti'}
            </h3>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>ID Pengajuan</label>
                  <input required type="text" value={formData.id} onChange={(e) => setFormData({...formData, id: e.target.value})} disabled={modalMode === 'edit'} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: modalMode === 'edit' ? '#64748b' : '#f8fafc', boxSizing: 'border-box', outline: 'none' }} />
                </div>
                <div style={{ flex: 1 }}>
                   <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>Status Persetujuan</label>
                   <select required value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }}>
                     <option value="Menunggu">⏳ Menunggu</option>
                     <option value="Disetujui">✅ Disetujui</option>
                     <option value="Ditolak">❌ Ditolak</option>
                   </select>
                </div>
              </div>
              
              <div>
                 <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>Nama Pemohon</label>
                 <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>Tipe / Alasan Cuti Umum</label>
                <select required value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}>
                  <option value="Tahunan">Tahunan</option>
                  <option value="Sakit">Sakit</option>
                  <option value="Melahirkan">Melahirkan</option>
                  <option value="Penting/Lainnya">Keperluan Penting Lainnya</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>Tanggal Mulai</label>
                  <input required type="date" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none', colorScheme: 'dark' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>Tanggal Berakhir</label>
                  <input required type="date" value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none', colorScheme: 'dark' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>Detail Alasan (Opsional)</label>
                <textarea rows={3} value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})} placeholder="Penjelasan rinci mengapa cuti diperlukan..." style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none', resize: 'vertical' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 16px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>Batal</button>
                <button type="submit" style={{ padding: '10px 16px', background: '#38bdf8', border: 'none', color: '#0f172a', fontWeight: 600, borderRadius: '8px', cursor: 'pointer', transition: 'transform 0.1s' }} onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.96)'} onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}>Simpan Pengajuan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default function CutiPage() {
  return (
    <Suspense fallback={<div className={styles.card}>Memuat data pengajuan cuti...</div>}>
      <CutiContent />
    </Suspense>
  );
}
