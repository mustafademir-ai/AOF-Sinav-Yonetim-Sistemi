"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Search, Plus, Trash2, UserCog, Users, X, Loader2, AlertCircle, Save, IdCard, BookOpen, Image as ImageIcon } from 'lucide-react';

export default function AdminOgrencilerPage() {
  const [ogrenciler, setOgrenciler] = useState<any[]>([]);
  const [bolumler, setBolumler] = useState<any[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [arama, setArama] = useState('');
  
  const [modalAcik, setModalAcik] = useState(false);
  const [islemYapiliyor, setIslemYapiliyor] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');
  const [duzenlenenId, setDuzenlenenId] = useState<number | null>(null);
  
  const [seciliFoto, setSeciliFoto] = useState<File | null>(null);
  const [previewFotoUrl, setPreviewFotoUrl] = useState<string>(''); // CANLI ÖNİZLEME EKLENDİ
  
  const [formData, setFormData] = useState<any>({
    tckn: '', ogrenciNo: '', email: '', ad: '', soyad: '', bolumId: '', sifre: '', 
    engelliMi: false, secilenDersIds: []
  });

  const fetchData = async () => {
    try {
      setYukleniyor(true);
      const [resOgrenci, resBolum] = await Promise.all([
        api.get('/Ogrenciler/Listele'), 
        api.get('/Ogrenciler/BolumVeDersleriGetir')
      ]);
      setOgrenciler(resOgrenci.data); 
      setBolumler(resBolum.data);
    } catch { console.error("Veriler çekilemedi"); } finally { setYukleniyor(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const seciliBolumDersleri = bolumler.find(b => b.id === Number(formData.bolumId))?.dersler || [];

  const handleYeniEkleClick = () => {
    setHataMesaji(''); setDuzenlenenId(null); setSeciliFoto(null); setPreviewFotoUrl('');
    setFormData({ tckn: '', ogrenciNo: '', email: '', ad: '', soyad: '', bolumId: '', sifre: '', engelliMi: false, secilenDersIds: [] });
    setModalAcik(true);
  };

  const handleDuzenleClick = async (id: number) => {
    setHataMesaji(''); setDuzenlenenId(id); setSeciliFoto(null); setPreviewFotoUrl('');
    try {
      const res = await api.get(`/Ogrenciler/Detay/${id}`);
      setFormData({ 
        tckn: res.data.tckn || '', 
        ogrenciNo: res.data.ogrenciNo || '', 
        email: res.data.email || '', 
        ad: res.data.ad || '', 
        soyad: res.data.soyad || '', 
        bolumId: res.data.bolumId || '', 
        sifre: '', 
        engelliMi: res.data.engelliMi || false, 
        secilenDersIds: res.data.secilenDersIds || [],
        profilFotoUrl: res.data.profilFotoUrl || ''
      }); 
      setModalAcik(true);
    } catch { alert("Öğrenci detayları getirilemedi."); }
  };

  const handleFotoSecimi = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSeciliFoto(file);
      setPreviewFotoUrl(URL.createObjectURL(file));
    }
  };

  const handleDersSecim = (dersId: number) => {
    setFormData((prev: any) => {
      const secili = prev.secilenDersIds.includes(dersId) 
        ? prev.secilenDersIds.filter((id: number) => id !== dersId) 
        : [...prev.secilenDersIds, dersId];
      return { ...prev, secilenDersIds: secili };
    });
  };

  const handleKaydet = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setIslemYapiliyor(true); 
    setHataMesaji('');

    const bolumIdNum = parseInt(formData.bolumId, 10);
    if (!bolumIdNum || bolumIdNum === 0) {
      setHataMesaji("Lütfen geçerli bir bölüm seçiniz.");
      setIslemYapiliyor(false);
      return;
    }

    try {
      const data = new FormData();
      
      data.append('Tckn', formData.tckn);
      data.append('OgrenciNo', formData.ogrenciNo);
      data.append('Email', formData.email);
      data.append('Ad', formData.ad);
      data.append('Soyad', formData.soyad);
      data.append('BolumId', bolumIdNum.toString());
      data.append('EngelliMi', formData.engelliMi ? 'true' : 'false');
      
      if (formData.sifre && formData.sifre.trim() !== '') {
        data.append('Sifre', formData.sifre);
      }

      if (formData.secilenDersIds && formData.secilenDersIds.length > 0) {
        formData.secilenDersIds.forEach((id: number) => {
          data.append('SecilenDersIds', id.toString());
        });
      }

      if (seciliFoto) {
        data.append('ProfilFoto', seciliFoto);
      }

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' }
      };

      if (duzenlenenId) {
        await api.put(`/Ogrenciler/Guncelle/${duzenlenenId}`, data, config);
      } else {
        await api.post('/Ogrenciler/Ekle', data, config);
      }
      
      setModalAcik(false); 
      fetchData();
    } catch (err: any) { 
      setHataMesaji(err.response?.data?.mesaj || "İşlem sırasında bir hata oluştu. Girdiğiniz verileri kontrol edin."); 
    } finally { 
      setIslemYapiliyor(false); 
    }
  };

  const handleSil = async (id: number, adSoyad: string) => {
    if (!window.confirm(`${adSoyad} isimli öğrenciyi silmek istediğinize emin misiniz?`)) return;
    try { await api.delete(`/Ogrenciler/Sil/${id}`); fetchData(); } catch (err: any) { alert(err.response?.data?.mesaj || "Silme işlemi başarısız."); }
  };

  const varsayilanFoto = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";

  const getFotoUrl = (url: string) => {
    if (!url || url.trim() === "" || url === "-") return varsayilanFoto;
    if (url.startsWith("http")) return url;
    const baseUrl = api.defaults.baseURL ? api.defaults.baseURL.replace('/api', '') : 'http://localhost:7060';
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
  };

  const filtrelenmisListe = ogrenciler.filter(o => o.adSoyad?.toLowerCase().includes(arama.toLowerCase()) || o.ogrenciNo?.includes(arama) || o.tckn?.includes(arama));

  return (
    <div className="animate-in fade-in duration-500">
      <style dangerouslySetInnerHTML={{__html: `
        .modern-modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(17,24,39,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modern-modal-content { background: #fff; width: 100%; max-width: 850px; border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); display: flex; flex-direction: column; max-height: 90vh; overflow: hidden; }
        .modern-modal-header { padding: 1.5rem 2rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; background: #f9fafb; }
        .modern-modal-body { padding: 2rem; overflow-y: auto; flex: 1; }
        .modern-modal-footer { padding: 1.5rem 2rem; border-top: 1px solid #e5e7eb; background: #f9fafb; display: flex; justify-content: flex-end; gap: 1rem; }
        .form-section { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .form-section-title { font-size: 1.05rem; font-weight: 600; color: #111827; display: flex; align-items: center; gap: 8px; margin-bottom: 1.25rem; padding-bottom: 0.75rem; border-bottom: 1px solid #f3f4f6; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
        .modern-label { display: block; font-size: 0.85rem; font-weight: 600; color: #4b5563; margin-bottom: 6px; }
        .modern-input { width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.95rem; background: #fff; outline: none; transition: 0.2s; }
        .modern-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
        .ders-kutu { border: 1px solid #e5e7eb; padding: 10px; border-radius: 8px; display: flex; align-items: center; gap: 10px; cursor: pointer; transition: 0.2s; }
        .ders-kutu:hover { border-color: #3b82f6; background: #eff6ff; }
      `}} />

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div><h1 className="page-title">Öğrenci Yönetimi</h1><p className="page-subtitle">Öğrencilerin akademik kimliklerini yönetin.</p></div>
        <button onClick={handleYeniEkleClick} className="btn-primary" style={{ display: 'flex', gap: '8px', padding: '12px 20px', borderRadius: '10px' }}><Plus size={20} /> Yeni Öğrenci Ekle</button>
      </div>

      <div className="list-card">
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          {/* ARAMA KUTUSU GÖZETMEN SAYFASIYLA AYNI ŞIKLIĞA GETİRİLDİ */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '350px' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
            <input 
              placeholder="Öğrenci No, İsim veya TCKN ara..." 
              value={arama} 
              onChange={e => setArama(e.target.value)} 
              style={{ width: '100%', padding: '10px 14px 10px 40px', border: '1px solid #d1d5db', borderRadius: '8px', outline: 'none', fontSize: '0.95rem', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', backgroundColor: '#fff' }} 
              onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.15)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#d1d5db'; e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)'; }}
            />
          </div>

          <div style={{ fontWeight: 600, color: '#4b5563', backgroundColor: '#f3f4f6', padding: '8px 16px', borderRadius: '20px' }}>Kayıtlı: {filtrelenmisListe.length}</div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: '#f9fafb', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}><th style={{ padding: '15px 20px', color: '#4b5563' }}>Öğrenci Bilgisi</th><th style={{ padding: '15px 20px', color: '#4b5563' }}>Bölüm</th><th style={{ padding: '15px 20px', color: '#4b5563' }}>E-Posta / İletişim</th><th style={{ padding: '15px 20px', textAlign: 'right', color: '#4b5563' }}>İşlemler</th></tr></thead>
            <tbody>
              {yukleniyor ? <tr><td colSpan={4} style={{ textAlign: 'center', padding: '3rem' }}><Loader2 className="animate-spin" style={{ margin: '0 auto', color: '#3b82f6' }} /></td></tr> : 
              filtrelenmisListe.map(o => (
                <tr key={o.id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background-color 0.2s' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '15px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    
                    {/* RESİM KIRIKLIĞI DÜZELTİLDİ: onError zırhı eklendi, crossOrigin silindi */}
                    <img 
                      src={getFotoUrl(o.profilFotoUrl)} 
                      onError={(e) => { e.currentTarget.src = varsayilanFoto; }}
                      alt="" 
                      style={{width:'45px', height:'45px', borderRadius:'50%', objectFit:'cover', border:'2px solid #e5e7eb', backgroundColor: '#f9fafb'}} 
                    />

                    <div>
                      <span style={{color: 'var(--primary)', fontWeight: 800, fontSize: '0.85rem'}}>{o.ogrenciNo}</span><br/>
                      <strong style={{ color: '#111827', fontSize: '1rem' }}>{o.adSoyad}</strong> 
                      {o.engelliMi && <span style={{fontSize:'10px', background:'#fee2e2', color:'#ef4444', padding:'2px 6px', borderRadius:'10px', marginLeft:'8px'}}>Engelli</span>}
                    </div>
                  </td>
                  <td style={{ padding: '15px 20px', color: '#374151', fontWeight: 500 }}>{o.bolumAd || '-'}</td>
                  <td style={{ padding: '15px 20px', fontSize: '0.9rem' }}><span style={{ color: '#4b5563' }}>{o.email}</span><br/><span style={{ fontSize:'0.8rem', color:'#9ca3af' }}>Tel: {o.telefon !== '-' ? o.telefon : 'Belirtilmedi'}</span></td>
                  <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                    <button onClick={() => handleDuzenleClick(o.id)} style={{ marginRight: '12px', color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#2563eb'} onMouseLeave={e => e.currentTarget.style.color = '#3b82f6'}><UserCog size={20}/></button>
                    <button onClick={() => handleSil(o.id, o.adSoyad)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#dc2626'} onMouseLeave={e => e.currentTarget.style.color = '#ef4444'}><Trash2 size={20}/></button>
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
              <div><h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, fontSize: '1.25rem' }}><Users color="#3b82f6" /> {duzenlenenId ? 'Öğrenci Güncelle' : 'Yeni Öğrenci Kaydı'}</h2></div>
              <button onClick={() => setModalAcik(false)} style={{ background: '#f3f4f6', border: 'none', cursor: 'pointer', borderRadius: '50%', padding: '8px', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#e5e7eb'} onMouseLeave={e => e.currentTarget.style.background = '#f3f4f6'}><X size={20}/></button>
            </div>
            
            <div className="modern-modal-body">
              {hataMesaji && <div style={{ padding: '12px', background: '#fef2f2', color: '#ef4444', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #fecaca' }}><AlertCircle size={18}/> {hataMesaji}</div>}
              
              <form id="ogrenciForm" onSubmit={handleKaydet}>
                <div className="form-section">
                  <div className="form-section-title"><IdCard size={18} color="#3b82f6"/> Kimlik ve Fotoğraf Bilgileri</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid #f3f4f6' }}>
                    <div style={{ width: '70px', height: '70px', borderRadius: '50%', overflow: 'hidden', border: '2px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                      {/* EĞER YENİ FOTO SEÇİLDİYSE ONU, YOKSA MEVCUTU GÖSTER */}
                      <img 
                        src={previewFotoUrl || getFotoUrl(formData.profilFotoUrl)} 
                        onError={(e) => { e.currentTarget.src = varsayilanFoto; }}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label className="modern-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><ImageIcon size={16}/> {duzenlenenId ? 'Fotoğrafı Değiştir' : 'Öğrenci Fotoğrafı Yükle'}</label>
                      <input type="file" accept="image/*" onChange={handleFotoSecimi} className="modern-input" style={{ padding: '8px', border: '1px dashed #3b82f6', background: '#eff6ff', cursor: 'pointer' }} />
                    </div>
                  </div>
                  <div className="grid-2">
                    <div><label className="modern-label">TC Kimlik No *</label><input required maxLength={11} value={formData.tckn} onChange={e=>setFormData({...formData, tckn: e.target.value})} className="modern-input"/></div>
                    <div><label className="modern-label">Öğrenci No *</label><input required value={formData.ogrenciNo} onChange={e=>setFormData({...formData, ogrenciNo: e.target.value})} className="modern-input"/></div>
                    <div><label className="modern-label">Ad *</label><input required value={formData.ad} onChange={e=>setFormData({...formData, ad: e.target.value})} className="modern-input"/></div>
                    <div><label className="modern-label">Soyad *</label><input required value={formData.soyad} onChange={e=>setFormData({...formData, soyad: e.target.value})} className="modern-input"/></div>
                  </div>
                  
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '1.5rem', padding: '10px', background: formData.engelliMi ? '#fef2f2' : '#f9fafb', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, color: formData.engelliMi ? '#ef4444' : '#4b5563', border: '1px solid', borderColor: formData.engelliMi ? '#fecaca' : '#e5e7eb' }}>
                    <input type="checkbox" checked={formData.engelliMi} onChange={e => setFormData({...formData, engelliMi: e.target.checked})} style={{ width: '18px', height: '18px' }} />
                    Özel Gereksinimli / Engelli Öğrenci (Öğrenci kendi profilinden detayları girecektir)
                  </label>
                </div>

                <div className="form-section">
                  <div className="form-section-title"><BookOpen size={18} color="#8b5cf6"/> Bölüm ve Ders Kaydı</div>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label className="modern-label">Öğrencinin Bölümü</label>
                    <select required value={formData.bolumId} onChange={e => setFormData({...formData, bolumId: e.target.value, secilenDersIds: []})} className="modern-input">
                      <option value="">-- Bölüm Seçiniz --</option>
                      {bolumler.map(b => <option key={b.id} value={b.id}>{b.ad}</option>)}
                    </select>
                  </div>
                  {formData.bolumId && seciliBolumDersleri.length > 0 && (
                    <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <label className="modern-label" style={{ marginBottom: '10px' }}>Alınacak Dersleri Seçin</label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        {seciliBolumDersleri.map((d: any) => (
                          <div key={d.id} className="ders-kutu" onClick={() => handleDersSecim(d.id)} style={{ borderColor: formData.secilenDersIds.includes(d.id) ? '#3b82f6' : '#e5e7eb', background: formData.secilenDersIds.includes(d.id) ? '#eff6ff' : '#fff' }}>
                            <input type="checkbox" checked={formData.secilenDersIds.includes(d.id)} readOnly style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>{d.ad}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="form-section" style={{ marginBottom: 0 }}>
                  <div className="form-section-title"><Users size={18} color="#10b981"/> Sistem Erişimi</div>
                  <div className="grid-2">
                    <div style={{gridColumn:'1/-1'}}><label className="modern-label">E-Posta *</label><input required type="email" value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} className="modern-input"/></div>
                    <div style={{gridColumn:'1/-1', marginTop:'0.5rem'}}><label className="modern-label">Giriş Şifresi</label><input type="password" placeholder="Boş bırakılırsa değişmez / Yeni kayıtta 123456 atanır" value={formData.sifre} onChange={e=>setFormData({...formData, sifre: e.target.value})} className="modern-input" style={{backgroundColor: '#f8fafc'}}/></div>
                  </div>
                </div>
              </form>
            </div>
            
            <div className="modern-modal-footer">
              <button type="button" onClick={() => setModalAcik(false)} className="btn-secondary" style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontWeight: 600, color: '#4b5563' }}>İptal</button>
              <button type="submit" form="ogrenciForm" disabled={islemYapiliyor} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#3b82f6', color: '#fff', display: 'flex', gap: '8px', cursor: 'pointer', fontWeight: 600, boxShadow: '0 4px 6px rgba(59,130,246,0.2)' }}>{islemYapiliyor ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>} Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}