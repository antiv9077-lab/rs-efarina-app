'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from '../page.module.css';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getPenggajian, createPenggajian, updatePenggajian, deletePenggajian } from '../actions/penggajian';

type Penggajian = { 
  dbId?: string;
  id: string; 
  name: string; 
  role: string; 
  gajiPokok: number; 
  tunjanganJabatan: number; 
  insentifMedis: number;
  potonganBPJS: number;
  pajak: number;
  status: string; 
};

function formatRp(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
}

function calculateTHP(p: Penggajian) {
  return (Number(p.gajiPokok) + Number(p.tunjanganJabatan) + Number(p.insentifMedis)) - (Number(p.potonganBPJS) + Number(p.pajak));
}

function PenggajianContent() {
  const searchParams = useSearchParams();
  const q = (searchParams.get('q') || '').toLowerCase();

  const [data, setData] = useState<Penggajian[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const dbData = await getPenggajian();
      setData(dbData.map((p: any) => ({
        dbId: p.id,
        id: p.slipId,
        name: p.name,
        role: p.role,
        gajiPokok: p.gajiPokok,
        tunjanganJabatan: p.tunjanganJabatan,
        insentifMedis: p.insentifMedis,
        potonganBPJS: p.potonganBPJS,
        pajak: p.pajak,
        status: p.status
      })));
      setIsLoading(false);
    }
    load();
  }, []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  
  const defaultForm: Penggajian = { id: '', name: '', role: '', gajiPokok: 0, tunjanganJabatan: 0, insentifMedis: 0, potonganBPJS: 150000, pajak: 0, status: 'Pending' };
  const [formData, setFormData] = useState<Penggajian>(defaultForm);

  const filtered = data.filter(p => 
    p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.status.toLowerCase().includes(q)
  );

  const handleOpenAdd = () => {
    setModalMode('create');
    setFormData({ ...defaultForm, id: `PAY-00${data.length + 1}` });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Penggajian) => {
    setModalMode('edit');
    setFormData({ ...p });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, dbId?: string) => {
    if (window.confirm('Verifikasi: Apakah Anda benar-benar ingin menghapus Slip Gaji ini permanen dari Database?')) {
      if (dbId) await deletePenggajian(dbId);
      setData(data.filter(p => p.id !== id));
    }
  };

  const handleDownloadSlip = async (p: Penggajian) => {
    const imgData = await fetch('/logo.png').then(r => r.blob()).then(blob => new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
    }));

    const doc = new jsPDF();
    const thp = calculateTHP(p);
    
    // Header Tema - Dipadatkan
    doc.setFillColor(14, 165, 233);
    doc.rect(0, 0, 210, 28, 'F');
    doc.addImage(imgData, 'PNG', 14, 4, 20, 20);

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('SLIP GAJI - RS EFARINA KARAWANG', 115, 14, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Bukti Pembayaran Kompensasi & Honorarium Resmi', 105, 21, { align: 'center' });
    
    // Informasi Diri Pegawai
    doc.setTextColor(51, 65, 85);
    autoTable(doc, {
      startY: 35,
      head: [['Informasi Pegawai', '']],
      body: [
        ['ID Slip', p.id],
        ['Nama Lengkap', p.name],
        ['Jabatan Profesi', p.role],
        ['Status Pembayaran', p.status]
      ],
      theme: 'plain',
      styles: { fontSize: 10, cellPadding: 2 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } }
    });
    
    const finalYInfo = (doc as any).lastAutoTable.finalY + 6;
    
    // Tabel Rincian Keuangan
    autoTable(doc, {
      startY: finalYInfo,
      head: [['KETERANGAN KOMPONEN KEUANGAN', 'NOMINAL DIBAYARKAN (IDR)']],
      body: [
        [{ content: 'HAK PENDAPATAN', colSpan: 2, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }],
        ['Gaji Pokok Dasar', formatRp(p.gajiPokok)],
        ['Tunjangan Jabatan', formatRp(p.tunjanganJabatan)],
        ['Insentif Medis / Jasa Pelayanan', formatRp(p.insentifMedis)],
        [{ content: `Total Pendapatan Kotor :  ${formatRp(Number(p.gajiPokok) + Number(p.tunjanganJabatan) + Number(p.insentifMedis))}`, colSpan: 2, styles: { halign: 'right', fontStyle: 'bold', textColor: [52, 211, 153] } }],
        
        [{ content: 'PEMOTONGAN', colSpan: 2, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }],
        ['Iuran Kepesertaan BPJS (Kes & TK)', formatRp(p.potonganBPJS)],
        ['Pemotongan Pajak PPh 21', formatRp(p.pajak)],
        [{ content: `Total Potongan Biaya :  ${formatRp(Number(p.potonganBPJS) + Number(p.pajak))}`, colSpan: 2, styles: { halign: 'right', fontStyle: 'bold', textColor: [248, 113, 113] } }],
        
        [{ content: `TAKE HOME PAY (PENERIMAAN BERSIH)`, styles: { fontStyle: 'bold', fillColor: [56, 189, 248], textColor: 255 } }, { content: formatRp(thp), styles: { fontStyle: 'bold', fillColor: [56, 189, 248], textColor: 255 } }]
      ],
      theme: 'grid',
      headStyles: { fillColor: [51, 65, 85] },
      styles: { cellPadding: 4, fontSize: 10 }
    });
    
    const finalY = (doc as any).lastAutoTable.finalY || 130;
    
    // Tanda Tangan Footer
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text('Karawang, ' + new Date().toLocaleDateString('id-ID'), 140, finalY + 20);
    doc.text('Disetujui oleh Direktur Keuangan,', 140, finalY + 25);
    doc.text('(_________________________)', 140, finalY + 45);

    doc.save(`Slip_Gaji_${p.name.replace(/ /g, '_')}_${p.id}.pdf`);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (modalMode === 'create') {
      const dbPayload = {
        slipId: formData.id,
        name: formData.name,
        role: formData.role,
        gajiPokok: formData.gajiPokok,
        tunjanganJabatan: formData.tunjanganJabatan,
        insentifMedis: formData.insentifMedis,
        potonganBPJS: formData.potonganBPJS,
        pajak: formData.pajak,
        status: formData.status
      };
      const res = await createPenggajian(dbPayload);
      setData([{...formData, dbId: res.id}, ...data]);
    } else {
      if (formData.dbId) {
        await updatePenggajian(formData.dbId, {
          name: formData.name,
          role: formData.role,
          gajiPokok: formData.gajiPokok,
          tunjanganJabatan: formData.tunjanganJabatan,
          insentifMedis: formData.insentifMedis,
          potonganBPJS: formData.potonganBPJS,
          pajak: formData.pajak,
          status: formData.status
        });
      }
      setData(data.map(p => p.id === formData.id ? formData : p));
    }
    setIsModalOpen(false);
  };

  return (
    <>
      <section className={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h2 className={styles.cardTitle} style={{ margin: 0 }}>Sistem Penggajian & Honorarium</h2>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px' }}>Manajemen slip gaji, Jaspel, dan potongan pajak Karyawan RS</div>
          </div>
          <button 
            onClick={handleOpenAdd}
            style={{ padding: '10px 16px', background: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'transform 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
            Proses Gaji Baru
          </button>
        </div>
        
        {q && (
          <div style={{ marginBottom: '20px', color: '#38bdf8', fontSize: '0.9rem' }}>
            Menampilkan hasil filter untuk: <strong>"{searchParams.get('q')}"</strong>
          </div>
        )}

        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: '900px', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.05)', color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <th style={{ padding: '16px 16px' }}>Identitas</th>
                <th style={{ padding: '16px 8px', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>Gaji & Tunjangan</th>
                <th style={{ padding: '16px 8px', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>Jasa Medis</th>
                <th style={{ padding: '16px 8px', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>Potongan</th>
                <th style={{ padding: '16px 12px', background: 'rgba(56, 189, 248, 0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>Take Home Pay</th>
                <th style={{ padding: '16px 16px', textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                    Mengambil data penggajian dari Server...
                  </td>
                </tr>
              ) : filtered.length > 0 ? filtered.map((p) => {
                const totalGajiTunjangan = Number(p.gajiPokok) + Number(p.tunjanganJabatan);
                const totalPotongan = Number(p.potonganBPJS) + Number(p.pajak);
                const thp = calculateTHP(p);

                return (
                  <tr key={p.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)', color: '#f8fafc', fontSize: '0.9rem' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{p.name}</div>
                      <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '2px' }}>{p.role}</div>
                      <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '2px', fontFamily: 'monospace' }}>{p.id}</div>
                    </td>
                    
                    <td style={{ padding: '14px 8px', borderLeft: '1px dashed rgba(255,255,255,0.05)' }}>
                      <div style={{ color: '#cbd5e1' }}>Pokok: <span style={{ fontFamily: 'monospace' }}>{formatRp(p.gajiPokok)}</span></div>
                      <div style={{ color: '#cbd5e1' }}>Jabatan: <span style={{ fontFamily: 'monospace' }}>{formatRp(p.tunjanganJabatan)}</span></div>
                      <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '4px', borderTop: '1px dotted rgba(255,255,255,0.1)', paddingTop: '2px' }}>
                        Subt: <span style={{ color: '#f8fafc', fontWeight: 500 }}>{formatRp(totalGajiTunjangan)}</span>
                      </div>
                    </td>

                    <td style={{ padding: '14px 8px', borderLeft: '1px dashed rgba(255,255,255,0.05)' }}>
                       <div style={{ color: '#34d399', fontWeight: 500, fontFamily: 'monospace' }}>+ {formatRp(p.insentifMedis)}</div>
                       <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Fee / Insentif</div>
                    </td>

                    <td style={{ padding: '14px 8px', borderLeft: '1px dashed rgba(255,255,255,0.05)' }}>
                      <div style={{ color: '#f87171' }}>BPJS: <span style={{ fontFamily: 'monospace' }}>{formatRp(p.potonganBPJS)}</span></div>
                      <div style={{ color: '#f87171' }}>Pajak: <span style={{ fontFamily: 'monospace' }}>{formatRp(p.pajak)}</span></div>
                      <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '4px', borderTop: '1px dotted rgba(255,255,255,0.1)', paddingTop: '2px' }}>
                        Subt: <span style={{ color: '#f87171', fontWeight: 500 }}>- {formatRp(totalPotongan)}</span>
                      </div>
                    </td>
                    
                    <td style={{ padding: '14px 12px', background: 'rgba(56, 189, 248, 0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ fontWeight: 700, color: '#38bdf8', fontSize: '1.05rem', fontFamily: 'monospace' }}>{formatRp(thp)}</div>
                      <div style={{ marginTop: '4px' }}>
                        <span style={{ 
                          padding: '2px 8px', 
                          background: p.status === 'Sudah Dibayar' ? 'rgba(52, 211, 153, 0.1)' : 'rgba(251, 191, 36, 0.1)', 
                          color: p.status === 'Sudah Dibayar' ? '#34d399' : '#fbbf24', 
                          borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600, border: `1px solid ${p.status === 'Sudah Dibayar' ? 'rgba(52, 211, 153, 0.2)' : 'rgba(251, 191, 36, 0.2)' }` 
                        }}>
                          {p.status}
                        </span>
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px', textAlign: 'right', verticalAlign: 'top' }}>
                       <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
                          <button onClick={() => handleDownloadSlip(p)} style={{ width: '85px', padding: '6px 12px', background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.3)', color: '#34d399', borderRadius: '6px', cursor: 'pointer', transition: 'background 0.2s', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(52, 211, 153, 0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(52, 211, 153, 0.1)'}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            Cetak
                          </button>
                          <button onClick={() => handleOpenEdit(p)} style={{ width: '85px', padding: '6px 12px', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#f8fafc', borderRadius: '6px', cursor: 'pointer', transition: 'background 0.2s', fontSize: '0.8rem' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
                            Detail
                          </button>
                          <button onClick={() => handleDelete(p.id, p.dbId)} style={{ width: '85px', padding: '6px 12px', background: 'transparent', border: '1px solid rgba(248,113,113,0.3)', color: '#f87171', borderRadius: '6px', cursor: 'pointer', transition: 'background 0.2s', fontSize: '0.8rem' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(248,113,113,0.1)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                            Hapus
                          </button>
                       </div>
                    </td>
                  </tr>
                )
              }
              ) : (
                <tr>
                  <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                    Tidak ada data penggajian yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* MODAL FORM */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(2, 6, 23, 0.8)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '600px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', overflowY: 'auto', maxHeight: '90vh' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', fontWeight: 600, color: '#f8fafc' }}>
              {modalMode === 'create' ? 'Buat Data Gaji Baru' : 'Edit Kalkulasi Kompensasi'}
            </h3>
            <p style={{ margin: '0 0 24px 0', fontSize: '0.85rem', color: '#64748b' }}>Masukkan nominal angka saja untuk kalkulasi otomatis.</p>
            
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Row 1: ID, Name, Dept */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ flex: '0 0 100px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px' }}>ID Slip</label>
                  <input required type="text" value={formData.id} onChange={(e) => setFormData({...formData, id: e.target.value})} disabled={modalMode === 'edit'} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: modalMode === 'edit' ? '#64748b' : '#f8fafc', boxSizing: 'border-box', outline: 'none' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px' }}>Identitas Karyawan</label>
                  <input required type="text" value={formData.name} placeholder="Nama Lengkap" onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}/>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px' }}>Jabatan / Profesi</label>
                  <input required type="text" value={formData.role} placeholder="Cth: Dokter Spealis Anak" onChange={(e) => setFormData({...formData, role: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}/>
                </div>
              </div>

              {/* SECTION: KOMPONEN PENDAPATAN */}
              <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(56, 189, 248, 0.03)', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
                <h4 style={{ margin: '0 0 16px 0', fontSize: '0.9rem', color: '#38bdf8' }}>Komponen Hak Pendapatan</h4>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px' }}>Gaji Pokok Dasar</label>
                    <input required type="number" min="0" step="50000" value={formData.gajiPokok} onChange={(e) => setFormData({...formData, gajiPokok: Number(e.target.value)})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}/>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px' }}>Tunjangan Jabatan</label>
                    <input required type="number" min="0" step="50000" value={formData.tunjanganJabatan} onChange={(e) => setFormData({...formData, tunjanganJabatan: Number(e.target.value)})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}/>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px' }}>Insentif / Jasa Medis</label>
                    <input required type="number" min="0" step="50000" value={formData.insentifMedis} onChange={(e) => setFormData({...formData, insentifMedis: Number(e.target.value)})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(52, 211, 153, 0.05)', border: '1px solid rgba(52, 211, 153, 0.3)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#34d399'} onBlur={(e) => e.target.style.borderColor = 'rgba(52, 211, 153, 0.3)'}/>
                  </div>
                </div>
              </div>

              {/* SECTION: KOMPONEN POTONGAN */}
              <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(248, 113, 113, 0.03)', border: '1px solid rgba(248, 113, 113, 0.1)' }}>
                <h4 style={{ margin: '0 0 16px 0', fontSize: '0.9rem', color: '#f87171' }}>Komponen Pemotongan</h4>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px' }}>Iuran BPJS (Kes & TK)</label>
                    <input required type="number" min="0" step="10000" value={formData.potonganBPJS} onChange={(e) => setFormData({...formData, potonganBPJS: Number(e.target.value)})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#f87171'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}/>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px' }}>Potongan PPh 21 Bersih</label>
                    <input required type="number" min="0" step="10000" value={formData.pajak} onChange={(e) => setFormData({...formData, pajak: Number(e.target.value)})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#f87171'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}/>
                  </div>
                </div>
              </div>

              {/* SUMMARY THP & STATUS */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px', background: 'linear-gradient(90deg, rgba(56, 189, 248, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px' }}>Status Pembayaran</div>
                  <select required value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255,255,255,0.2)', color: '#f8fafc', outline: 'none', fontWeight: 600 }}>
                    <option value="Pending">Menunggu (Pending)</option>
                    <option value="Sudah Dibayar">Sudah Ditransfer</option>
                  </select>
                </div>
                
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px' }}>Auto Kalkulasi Take Home Pay</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#38bdf8', fontFamily: 'monospace' }}>
                    {formatRp(calculateTHP(formData))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '12px 20px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.2s', fontWeight: 500 }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>Batal</button>
                <button type="submit" style={{ padding: '12px 20px', background: 'linear-gradient(135deg, #38bdf8, #818cf8)', border: 'none', color: '#0f172a', fontWeight: 600, borderRadius: '8px', cursor: 'pointer', transition: 'transform 0.1s' }} onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.96)'} onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}>Simpan Dokumen Gaji</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default function PenggajianPage() {
  return (
    <Suspense fallback={<div className={styles.card}>Memuat kalkulasi sistem...</div>}>
      <PenggajianContent />
    </Suspense>
  );
}
