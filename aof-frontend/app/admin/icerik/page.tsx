"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Search, Plus, Trash2, Edit, Megaphone, X, Loader2, AlertCircle, Save } from 'lucide-react';
import dynamic from 'next/dynamic';

// SENIOR DOKUNUŞU: Next.js SSR hatasını önlemek için CKEditor SADECE tarayıcıda (Client) yükleniyor
const Editor = dynamic(() => import('@ckeditor/ckeditor5-react').then(mod => {
  const { CKEditor } = mod;
  return import('@ckeditor/ckeditor5-build-classic').then(classic => {
    return function EditorWrapper({ value, onChange }: any) {
      return (
        <div style={{ color: '#000' }}> {/* Editör yazıları siyah olsun diye */}
          <CKEditor
            editor={classic.default}
            data={value}
            onChange={(event, editor) => {
              const data = editor.getData();
              onChange(data);
            }}
          />
        </div>
      );
    }
  })
}), { ssr: false, loading: () => <div style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}><Loader2 className="animate-spin inline mr-2" size={18}/> Editör Yükleniyor...</div> });

interface DuyuruListe {
  id: number;
  baslik: string;
  icerik: string;
  yayinTarihi: string;
  bitisTarihi: string | null;
  aktifMi: boolean;
}

export default function AdminDuyurularPage() {
  const [duyurular, setDuyurular] = useState<DuyuruListe[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [arama, setArama] = useState('');
  
  const [modalAcik, setModalAcik] = useState(false);
  const [islemYapiliyor, setIslemYapiliyor] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');
  const [duzenlenenId, setDuzenlenenId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    baslik: '', icerik: '', bitisTarihi: '', aktifMi: true
  });

  const fetchDuyurular = async () => {
    try {
      setYukleniyor(true);
      const res = await api.get('/Duyurular/Listele');
      setDuyurular(res.data);
    } catch (error) {
      console.error("Duyuru listesi çekilemedi", error);
    } finally {
      setYukleniyor(false);
    }
  };

  useEffect(() => { fetchDuyurular(); }, []);

  const handleYeniEkleClick = () => {
    setHataMesaji('');
    setDuzenlenenId(null);
    setFormData({ baslik: '', icerik: '', bitisTarihi: '', aktifMi: true });
    setModalAcik(true);
  };

  const handleDuzenleClick = async (id: number) => {
    setHataMesaji('');
    setDuzenlenenId(id);
    try {
      const res = await api.get(`/Duyurular/Detay/${id}`);
      const d = res.data;
      
      let formatliTarih = '';
      if (d.bitisTarihi) {
        const dateObj = new Date(d.bitisTarihi);
        formatliTarih = dateObj.toISOString().slice(0, 16);
      }

      setFormData({
        baslik: d.baslik || '',
        icerik: d.icerik || '',
        bitisTarihi: formatliTarih,
        aktifMi: d.aktifMi
      });
      setModalAcik(true);
    } catch { alert("Duyuru detayları getirilemedi."); }
  };

  const handleKaydet = async (e: React.FormEvent) => {
    e.preventDefault();

    // Güvenlik: CKEditor içini boş bırakıp göndermesinler diye kontrol
    const temizIcerik = formData.icerik.replace(/<[^>]*>?/gm, '').trim();
    if (!temizIcerik) {
      setHataMesaji("Lütfen duyuru içeriğini doldurun.");
      return;
    }

    setIslemYapiliyor(true);
    setHataMesaji('');
    
    try {
      const payload = { 
        ...formData, 
        bitisTarihi: formData.bitisTarihi ? new Date(formData.bitisTarihi).toISOString() : null 
      };

      if (duzenlenenId) {
        await api.put(`/Duyurular/Guncelle/${duzenlenenId}`, payload);
      } else {
        await api.post('/Duyurular/Ekle', payload);
      }
      setModalAcik(false);
      fetchDuyurular();
    } catch (err: any) {
      setHataMesaji(err.response?.data?.mesaj || "İşlem başarısız.");
    } finally { setIslemYapiliyor(false); }
  };

  const handleSil = async (id: number, baslik: string) => {
    if (!window.confirm(`"${baslik}" başlıklı duyuruyu kalıcı olarak silmek istediğinize emin misiniz?`)) return;
    try {
      await api.delete(`/Duyurular/Sil/${id}`);
      setDuyurular(duyurular.filter(d => d.id !== id));
    } catch (err: any) { alert(err.response?.data?.mesaj || "Hata."); }
  };

  const filtrelenmisListe = duyurular.filter(d => 
    d.baslik?.toLowerCase().includes(arama.toLowerCase()) || 
    d.icerik?.toLowerCase().includes(arama.toLowerCase())
  );

  return (
    <div className="animate-in fade-in duration-500">
      <style dangerouslySetInnerHTML={{__html: `
        .modern-modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(17,24,39,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modern-modal-content { background: #fff; width: 100%; max-width: 800px; border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); display: flex; flex-direction: column; max-height: 90vh; overflow: hidden; }
        .modern-modal-header { padding: 1.5rem 2rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; background: #f9fafb; }
        .modern-modal-body { padding: 2rem; overflow-y: auto; flex: 1; }
        .modern-modal-footer { padding: 1.5rem 2rem; border-top: 1px solid #e5e7eb; background: #f9fafb; display: flex; justify-content: flex-end; gap: 1rem; }
        .modern-label { display: block; font-size: 0.85rem; font-weight: 600; color: #4b5563; margin-bottom: 6px; }
        .modern-input { width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.95rem; background: #fff; outline: none; transition: 0.2s; }
        .modern-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
        .ck-editor__editable { min-height: 250px; } /* CKEditor yüksekliği */
      `}} />

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div><h1 className="page-title">Duyuru ve Haber Yönetimi</h1><p className="page-subtitle">Sistemdeki tüm bilgilendirmeleri buradan yönetebilirsiniz.</p></div>
        <button onClick={handleYeniEkleClick} className="btn-primary" style={{ display: 'flex', gap: '8px', padding: '12px 20px', borderRadius: '10px' }}>
          <Plus size={20} /> Yeni Duyuru Yayınla
        </button>
      </div>

      <div className="list-card">
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          {/* ŞIK VE MODERN ARAMA KUTUSU EKLENDİ */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '350px' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
            <input 
              placeholder="Başlık veya içerikte ara..." 
              value={arama} 
              onChange={e => setArama(e.target.value)} 
              style={{ width: '100%', padding: '10px 14px 10px 40px', border: '1px solid #d1d5db', borderRadius: '8px', outline: 'none', fontSize: '0.95rem', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', backgroundColor: '#fff' }} 
              onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.15)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#d1d5db'; e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)'; }}
            />
          </div>

          <div style={{ fontWeight: 600, color: '#4b5563', backgroundColor: '#f3f4f6', padding: '8px 16px', borderRadius: '20px' }}>Toplam: {filtrelenmisListe.length}</div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9fafb', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Duyuru Başlığı</th>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Yayın Tarihi</th>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Son Tarih</th>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Durum</th>
                <th style={{ padding: '15px 20px', textAlign: 'right', color: '#4b5563' }}>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {yukleniyor ? (
                <tr><td colSpan={5} style={{ padding: '3rem', textAlign: 'center' }}><Loader2 className="animate-spin" style={{ margin: '0 auto', color: '#3b82f6' }} /></td></tr>
              ) : filtrelenmisListe.length > 0 ? filtrelenmisListe.map(d => {
                const suresiGecmis = d.bitisTarihi && new Date(d.bitisTarihi) < new Date();
                
                return (
                <tr key={d.id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background-color 0.2s', opacity: !d.aktifMi || suresiGecmis ? 0.6 : 1 }} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '15px 20px', maxWidth: '300px' }}>
                    <div style={{ fontWeight: 700, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '1rem' }}>{d.baslik}</div>
                  </td>
                  <td style={{ padding: '15px 20px', fontSize: '0.9rem', color: '#374151' }}>{new Date(d.yayinTarihi).toLocaleString('tr-TR')}</td>
                  <td style={{ padding: '15px 20px', fontSize: '0.9rem', color: '#374151' }}>{d.bitisTarihi ? new Date(d.bitisTarihi).toLocaleString('tr-TR') : 'Süresiz'}</td>
                  <td style={{ padding: '15px 20px' }}>
                    {!d.aktifMi ? (
                      <span style={{ padding: '6px 12px', borderRadius: '12px', fontSize: '0.75rem', backgroundColor: '#fef2f2', color: '#ef4444', fontWeight: 700 }}>Yayından Kaldırıldı</span>
                    ) : suresiGecmis ? (
                      <span style={{ padding: '6px 12px', borderRadius: '12px', fontSize: '0.75rem', backgroundColor: '#fffbeb', color: '#d97706', fontWeight: 700 }}>Süresi Doldu</span>
                    ) : (
                      <span style={{ padding: '6px 12px', borderRadius: '12px', fontSize: '0.75rem', backgroundColor: '#ecfdf5', color: '#10b981', fontWeight: 700 }}>Aktif Yayında</span>
                    )}
                  </td>
                  <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                    <button onClick={() => handleDuzenleClick(d.id)} style={{ marginRight: '10px', color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#2563eb'} onMouseLeave={e => e.currentTarget.style.color = '#3b82f6'}><Edit size={20}/></button>
                    <button onClick={() => handleSil(d.id, d.baslik)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#dc2626'} onMouseLeave={e => e.currentTarget.style.color = '#ef4444'}><Trash2 size={20}/></button>
                  </td>
                </tr>
              )}) : (
                <tr><td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Kayıt bulunamadı.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalAcik && (
        <div className="modern-modal-overlay">
          <div className="modern-modal-content animate-in zoom-in-95 duration-200">
            <div className="modern-modal-header">
              <div><h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, fontSize: '1.25rem' }}><Megaphone color="#3b82f6" /> {duzenlenenId ? 'Duyuruyu Güncelle' : 'Yeni Duyuru'}</h2></div>
              <button onClick={() => setModalAcik(false)} style={{ background: '#f3f4f6', border: 'none', cursor: 'pointer', borderRadius: '50%', padding: '8px', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#e5e7eb'} onMouseLeave={e => e.currentTarget.style.background = '#f3f4f6'}><X size={20}/></button>
            </div>
            
            <div className="modern-modal-body">
              {hataMesaji && <div style={{ padding: '12px', backgroundColor: '#fef2f2', color: '#ef4444', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #fecaca' }}><AlertCircle size={18}/> {hataMesaji}</div>}
              
              <form id="duyuruForm" onSubmit={handleKaydet} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <label className="modern-label">Duyuru Başlığı</label>
                  <input required value={formData.baslik} onChange={e=>setFormData({...formData, baslik: e.target.value})} className="modern-input" placeholder="Örn: 2026 Bahar Dönemi Sınav Takvimi" />
                </div>
                
                <div>
                  <label className="modern-label">Duyuru İçeriği</label>
                  <div style={{ border: '1px solid #d1d5db', borderRadius: '8px', overflow: 'hidden' }}>
                    {/* CKEDITOR BURADA ÇALIŞACAK */}
                    <Editor 
                      value={formData.icerik} 
                      onChange={(data: string) => setFormData({...formData, icerik: data})} 
                    />
                  </div>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', backgroundColor: '#f8fafc', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <label className="modern-label">Bitiş Tarihi (Opsiyonel)</label>
                    <input type="datetime-local" value={formData.bitisTarihi} onChange={e=>setFormData({...formData, bitisTarihi: e.target.value})} className="modern-input" />
                    <span style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px', display: 'block' }}>Belirtilmezse süresiz yayınlanır.</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', paddingTop: '10px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 600, color: formData.aktifMi ? '#059669' : '#4b5563', padding: '10px', borderRadius: '8px', border: '1px solid', borderColor: formData.aktifMi ? '#a7f3d0' : '#e5e7eb', backgroundColor: formData.aktifMi ? '#ecfdf5' : '#fff', transition: 'all 0.2s', width: '100%' }}>
                      <input type="checkbox" checked={formData.aktifMi} onChange={e=>setFormData({...formData, aktifMi: e.target.checked})} style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                      Herkese Açık (Aktif)
                    </label>
                  </div>
                </div>
              </form>
            </div>

            <div className="modern-modal-footer">
              <button type="button" onClick={() => setModalAcik(false)} className="btn-secondary" style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontWeight: 600, color: '#4b5563' }}>İptal</button>
              <button type="submit" form="duyuruForm" disabled={islemYapiliyor} className="btn-primary" style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#3b82f6', color: '#fff', display: 'flex', gap: '8px', cursor: 'pointer', fontWeight: 600, boxShadow: '0 4px 6px rgba(59,130,246,0.2)' }}>
                {islemYapiliyor ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>} 
                {duzenlenenId ? 'Değişiklikleri Kaydet' : 'Yayına Al'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}