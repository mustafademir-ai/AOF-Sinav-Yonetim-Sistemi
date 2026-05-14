"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Calendar, Clock, Plus, Trash2, Edit, X, Loader2, Save, BookOpen, Search } from 'lucide-react';

export default function SinavOturumlariPage() {
  const [oturumlar, setOturumlar] = useState<any[]>([]);
  const [dersler, setDersler] = useState<any[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [arama, setArama] = useState('');
  const [modalAcik, setModalAcik] = useState(false);
  const [islemYapiliyor, setIslemYapiliyor] = useState(false);
  const [duzenlenenId, setDuzenlenenId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    ad: '', oturumTarihi: '', baslangicSaati: '09:30', bitisSaati: '11:30', oturumDurumu: 'Planlandi', dersIds: [] as number[]
  });

  const fetchData = async () => {
    try {
      setYukleniyor(true);
      const [oRes, dRes] = await Promise.all([
        api.get('/SinavOturumlari/Listele'),
        api.get('/SinavOturumlari/TumDersler')
      ]);
      setOturumlar(oRes.data);
      setDersler(dRes.data);
    } catch (err) { console.error(err); } 
    finally { setYukleniyor(false); }
  };

  useEffect(() => { fetchData(); }, []);

  // SİLME FONKSİYONU - ARTIK BUTONA BAĞLI
  const handleSil = async (id: number, ad: string) => {
    if (!window.confirm(`"${ad}" oturumunu ve bu oturuma bağlı tüm ders seçimlerini silmek istediğinize emin misiniz?`)) return;
    
    try {
      await api.delete(`/SinavOturumlari/Sil/${id}`);
      // Sayfayı yenilemeden listeden temizle (Hızlı kullanıcı deneyimi)
      setOturumlar(oturumlar.filter(o => o.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.mesaj || "Silme işlemi başarısız. Bu oturuma atanmış yerleşimler olabilir.");
    }
  };

  const handleDersToggle = (id: number) => {
    setFormData(prev => ({
      ...prev,
      dersIds: prev.dersIds.includes(id) ? prev.dersIds.filter(x => x !== id) : [...prev.dersIds, id]
    }));
  };

  const handleKaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    setIslemYapiliyor(true);
    try {
      if (duzenlenenId) await api.put(`/SinavOturumlari/Guncelle/${duzenlenenId}`, formData);
      else await api.post('/SinavOturumlari/Ekle', formData);
      setModalAcik(false);
      fetchData();
    } catch (err: any) { alert(err.response?.data?.mesaj || "Hata oluştu"); } 
    finally { setIslemYapiliyor(false); }
  };

  const handleDuzenle = async (id: number) => {
    try {
      const res = await api.get(`/SinavOturumlari/Detay/${id}`);
      const { oturum, dersIds } = res.data;
      setDuzenlenenId(id);
      setFormData({
        ad: oturum.ad,
        oturumTarihi: oturum.oturumTarihi.split('T')[0],
        baslangicSaati: oturum.baslangicSaati.slice(0, 5),
        bitisSaati: oturum.bitisSaati.slice(0, 5),
        oturumDurumu: oturum.oturumDurumu,
        dersIds: dersIds || []
      });
      setModalAcik(true);
    } catch (err) { alert("Detay alınamadı."); }
  };

  const filtrelenmisOturumlar = oturumlar.filter(o => 
    o.ad?.toLowerCase().includes(arama.toLowerCase())
  );

  return (
    <div className="animate-in fade-in duration-500">
      <style dangerouslySetInnerHTML={{__html: `
        .modern-modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(17,24,39,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modern-modal-content { background: #fff; width: 100%; max-width: 750px; border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); display: flex; flex-direction: column; max-height: 90vh; overflow: hidden; }
        .modern-modal-header { padding: 1.5rem 2rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; background: #f9fafb; }
        .modern-modal-body { padding: 2rem; overflow-y: auto; flex: 1; }
        .modern-modal-footer { padding: 1.5rem 2rem; border-top: 1px solid #e5e7eb; background: #f9fafb; display: flex; justify-content: flex-end; gap: 1rem; }
        .modern-label { display: block; font-size: 0.85rem; font-weight: 600; color: #4b5563; margin-bottom: 6px; }
        .modern-input { width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.95rem; background: #fff; outline: none; transition: 0.2s; }
        .modern-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
        .form-section { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; }
        .ders-kart { border: 1px solid #e2e8f0; padding: 10px; border-radius: 8px; display: flex; align-items: center; gap: 8px; cursor: pointer; transition: 0.2s; background: #fff; }
        .ders-kart:hover { border-color: #3b82f6; background: #eff6ff; }
      `}} />

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div><h1 className="page-title">Sınav Oturum Yönetimi</h1><p className="page-subtitle">Sınav takvimini ve ders dağılımlarını profesyonelce yönetin.</p></div>
        <button onClick={() => { setDuzenlenenId(null); setFormData({ ad: '', oturumTarihi: '', baslangicSaati: '09:30', bitisSaati: '11:30', oturumDurumu: 'Planlandi', dersIds: [] }); setModalAcik(true); }} className="btn-primary" style={{ display: 'flex', gap: '8px', padding: '12px 20px', borderRadius: '10px' }}>
          <Plus size={20} /> Yeni Oturum Tanımla
        </button>
      </div>

      <div className="list-card">
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '350px' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
            <input 
              placeholder="Oturum adı ara..." 
              value={arama} 
              onChange={e => setArama(e.target.value)} 
              className="modern-input" 
              style={{ paddingLeft: '40px' }}
            />
          </div>
          <div style={{ fontWeight: 600, color: '#4b5563', backgroundColor: '#f3f4f6', padding: '8px 16px', borderRadius: '20px' }}>Toplam: {filtrelenmisOturumlar.length} Oturum</div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Oturum Bilgisi</th>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Tarih & Saat</th>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Ders Sayısı</th>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Durum</th>
                <th style={{ padding: '15px 20px', textAlign: 'right', color: '#4b5563' }}>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {yukleniyor ? (
                <tr><td colSpan={5} style={{ padding: '3rem', textAlign: 'center' }}><Loader2 className="animate-spin" style={{ margin: '0 auto', color: '#3b82f6' }} /></td></tr>
              ) : filtrelenmisOturumlar.map(o => (
                <tr key={o.id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background-color 0.2s' }}>
                  <td style={{ padding: '15px 20px' }}><strong style={{ color: '#111827', fontSize: '1rem' }}>{o.ad}</strong></td>
                  <td style={{ padding: '15px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: '#374151' }}><Calendar size={14} color="#3b82f6"/> {new Date(o.oturumTarihi).toLocaleDateString('tr-TR')}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#6b7280', marginTop: '4px' }}><Clock size={14}/> {o.baslangicSaati.slice(0,5)} - {o.bitisSaati.slice(0,5)}</div>
                  </td>
                  <td style={{ padding: '15px 20px' }}>
                    <span style={{ padding: '6px 12px', borderRadius: '20px', backgroundColor: '#eff6ff', color: '#3b82f6', fontSize: '0.8rem', fontWeight: 800, border: '1px solid #dbeafe' }}>{o.dersSayisi} Ders</span>
                  </td>
                  <td style={{ padding: '15px 20px' }}>
                    <span style={{ padding: '6px 12px', borderRadius: '12px', fontSize: '0.75rem', backgroundColor: o.oturumDurumu === 'Planlandi' ? '#f3f4f6' : '#dcfce7', color: o.oturumDurumu === 'Planlandi' ? '#4b5563' : '#16a34a', fontWeight: 700 }}>
                      {o.oturumDurumu}
                    </span>
                  </td>
                  <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                    <button onClick={() => handleDuzenle(o.id)} style={{ marginRight: '12px', color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer' }}><Edit size={20}/></button>
                    {/* SİLME BUTONU ARTIK AKTİF! */}
                    <button onClick={() => handleSil(o.id, o.ad)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={20}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalAcik && (
        <div className="modern-modal-overlay">
          <div className="modern-modal-content animate-in zoom-in-95 duration-200">
            <div className="modern-modal-header">
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, fontSize: '1.25rem' }}><Calendar color="#3b82f6" /> {duzenlenenId ? 'Oturumu Güncelle' : 'Yeni Sınav Oturumu'}</h2>
              <button onClick={() => setModalAcik(false)} style={{ background: '#f3f4f6', border: 'none', cursor: 'pointer', borderRadius: '50%', padding: '8px' }}><X size={20}/></button>
            </div>
            
            <div className="modern-modal-body">
              <form id="oturumForm" onSubmit={handleKaydet} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
                  <div style={{ gridColumn: '1/-1' }}>
                    <label className="modern-label">Oturum Başlığı *</label>
                    <input required value={formData.ad} onChange={e=>setFormData({...formData, ad: e.target.value})} className="modern-input" placeholder="Örn: Cumartesi Sabah" />
                  </div>
                  <div>
                    <label className="modern-label">Sınav Tarihi *</label>
                    <input type="date" required value={formData.oturumTarihi} onChange={e=>setFormData({...formData, oturumTarihi: e.target.value})} className="modern-input" />
                  </div>
                  <div>
                    <label className="modern-label">Durum</label>
                    <select value={formData.oturumDurumu} onChange={e=>setFormData({...formData, oturumDurumu: e.target.value})} className="modern-input">
                      <option value="Planlandi">Planlandı</option>
                      <option value="Devam Ediyor">Devam Ediyor</option>
                      <option value="Tamamlandi">Tamamlandı</option>
                    </select>
                  </div>
                  <div>
                    <label className="modern-label">Başlangıç Saati *</label>
                    <input type="time" required value={formData.baslangicSaati} onChange={e=>setFormData({...formData, baslangicSaati: e.target.value})} className="modern-input" />
                  </div>
                  <div>
                    <label className="modern-label">Bitiş Saati *</label>
                    <input type="time" required value={formData.bitisSaati} onChange={e=>setFormData({...formData, bitisSaati: e.target.value})} className="modern-input" />
                  </div>
                </div>

                <div className="form-section">
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem', color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpen size={18} color="#3b82f6"/> Bu Oturumda Sınavı Yapılacak Dersler
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', maxHeight: '200px', overflowY: 'auto', paddingRight: '8px' }}>
                    {dersler.map(ders => (
                      <div key={ders.id} className="ders-kart" onClick={() => handleDersToggle(ders.id)} style={{ 
                        borderColor: formData.dersIds.includes(ders.id) ? '#3b82f6' : '#e2e8f0', 
                        backgroundColor: formData.dersIds.includes(ders.id) ? '#eff6ff' : '#fff' 
                      }}>
                        <input type="checkbox" checked={formData.dersIds.includes(ders.id)} readOnly style={{ cursor: 'pointer' }} />
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>{ders.ad}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            </div>

            <div className="modern-modal-footer">
              <button type="button" onClick={() => setModalAcik(false)} className="btn-secondary" style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontWeight: 600, color: '#4b5563' }}>İptal</button>
              <button type="submit" form="oturumForm" disabled={islemYapiliyor} className="btn-primary" style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#3b82f6', color: '#fff', display: 'flex', gap: '8px', cursor: 'pointer', fontWeight: 600, boxShadow: '0 4px 6px rgba(59, 130, 246, 0.2)' }}>
                {islemYapiliyor ? <Loader2 className="animate-spin" size={18}/> : <Save size={18} />} Kaydet ve Planla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}