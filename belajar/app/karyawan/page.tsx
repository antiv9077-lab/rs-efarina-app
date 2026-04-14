'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from '../page.module.css';
import { getKaryawan, createKaryawan, updateKaryawan, deleteKaryawan } from '../actions/karyawan';

type Karyawan = { dbId?: string; id: string; name: string; role: string; dept: string; };

function KaryawanContent() {
  const searchParams = useSearchParams();
  const q = (searchParams.get('q') || '').toLowerCase();

  const [data, setData] = useState<Karyawan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const dbData = await getKaryawan();
      const formatted = dbData.map((item: any) => ({
        dbId: item.id,
        id: item.employeeId,
        name: item.name,
        role: item.role,
        dept: item.dept,
      }));
      setData(formatted);
    } catch (error) {
      console.error("Gagal memuat data dari database:", error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [formData, setFormData] = useState<Karyawan>({ id: '', name: '', role: '', dept: '' });

  const filtered = data.filter(k => 
    k.name.toLowerCase().includes(q) || k.dept.toLowerCase().includes(q) || k.id.toLowerCase().includes(q) || k.role.toLowerCase().includes(q)
  );

  const handleOpenAdd = () => {
    setModalMode('create');
    setFormData({ id: `EMP-00${data.length + 1}`, name: '', role: '', dept: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (k: Karyawan) => {
    setModalMode('edit');
    setFormData({ ...k });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, dbId?: string) => {
    if (window.confirm('Hapus Peringatan: Data riwayat karyawan akan dihapus dari Database permanen. Lanjutkan?')) {
      if (dbId) {
        await deleteKaryawan(dbId);
      }
      setData(data.filter(k => k.id !== id));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (modalMode === 'create') {
      const savedItem = await createKaryawan({
        employeeId: formData.id,
        name: formData.name,
        role: formData.role,
        dept: formData.dept,
        status: 'Aktif'
      });
      setData([{...formData, dbId: savedItem.id}, ...data]);
    } else {
      if (formData.dbId) {
        await updateKaryawan(formData.dbId, {
          name: formData.name,
          role: formData.role,
          dept: formData.dept,
          status: 'Aktif'
        });
      }
      setData(data.map(k => k.id === formData.id ? formData : k));
    }
    setIsModalOpen(false);
  };

  return (
    <>
      <section className={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 className={styles.cardTitle} style={{ margin: 0 }}>Data Karyawan</h2>
          <button 
            onClick={handleOpenAdd}
            style={{ padding: '10px 16px', background: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'transform 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Tambah Karyawan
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
                <th style={{ padding: '16px' }}>Nama</th>
                <th style={{ padding: '16px' }}>Jabatan</th>
                <th style={{ padding: '16px' }}>Instalasi / Dept</th>
                <th style={{ padding: '16px', textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#38bdf8' }}>Mengambil data dari Database...</td></tr>
              ) : filtered.length > 0 ? filtered.map((k) => (
                <tr key={k.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)', color: '#f8fafc', fontSize: '0.95rem' }}>
                  <td style={{ padding: '16px', color: '#94a3b8', fontSize: '0.85rem' }}>{k.id}</td>
                  <td style={{ padding: '16px', fontWeight: 500 }}>{k.name}</td>
                  <td style={{ padding: '16px', color: '#cbd5e1' }}>{k.role}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ padding: '4px 10px', background: 'rgba(56,189,248,0.1)', color: '#38bdf8', borderRadius: '99px', fontSize: '0.8rem' }}>{k.dept}</span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button onClick={() => handleOpenEdit(k)} style={{ padding: '6px 12px', background: 'rgba(56,189,248,0.1)', border: '1px solid rgba(56,189,248,0.2)', color: '#38bdf8', borderRadius: '6px', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(56,189,248,0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(56,189,248,0.1)'}>Edit</button>
                      <button onClick={() => handleDelete(k.id, k.dbId)} style={{ padding: '6px 12px', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171', borderRadius: '6px', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(248,113,113,0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(248,113,113,0.1)'}>Hapus</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                    Tidak ada data karyawan di Database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(2, 6, 23, 0.8)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '400px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', overflowY: 'auto', maxHeight: '90vh' }}>
            <h3 style={{ margin: '0 0 24px 0', fontSize: '1.25rem', fontWeight: 600, color: '#f8fafc' }}>
              {modalMode === 'create' ? 'Tambah Data Karyawan' : 'Edit Data Karyawan'}
            </h3>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>ID Karyawan</label>
                <input required type="text" value={formData.id} onChange={(e) => setFormData({...formData, id: e.target.value})} disabled={modalMode === 'edit'} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: modalMode === 'edit' ? '#64748b' : '#f8fafc', boxSizing: 'border-box', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>Nama Lengkap</label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>Jabatan</label>
                <input required type="text" placeholder="Cth: Dokter Gigi" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>Instalasi / Departemen</label>
                <input required type="text" value={formData.dept} onChange={(e) => setFormData({...formData, dept: e.target.value})} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 16px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>Batal</button>
                <button type="submit" style={{ padding: '10px 16px', background: '#38bdf8', border: 'none', color: '#0f172a', fontWeight: 600, borderRadius: '8px', cursor: 'pointer', transition: 'transform 0.1s' }} onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.96)'} onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}>Simpan Data</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default function KaryawanPage() {
  return (
    <Suspense fallback={<div className={styles.card}>Memuat data...</div>}>
      <KaryawanContent />
    </Suspense>
  );
}
