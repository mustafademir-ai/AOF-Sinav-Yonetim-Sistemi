"use client";

import { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '@/lib/authStore';
import api from '@/lib/api';
import { Phone, Save, Camera, ArrowLeft, Loader2, Building, CreditCard } from 'lucide-react';
import Link from 'next/link';

export default function GozetmenProfilDuzenle() {
  const { user, updateProfilePhoto } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [yukleniyor, setYukleniyor] = useState(true);
  const [previewFotoUrl, setPreviewFotoUrl] = useState('');
  const [seciliFotoDosya, setSeciliFotoDosya] = useState<File | null>(null);
  const [sabitVeri, setSabitVeri] = useState<any>({});

  const [formData, setFormData] = useState({
    email: '', telefon: '', unvan: '', kurumSicilNo: '', bankaAdi: '', iban: '', vergiDairesi: '', vergiKimlikNo: '', adres: ''
  });

  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [mesaj, setMesaj] = useState({ tip: '', metin: '' });

  useEffect(() => {
    const fetchProfilData = async () => {
      const userId = (user as any)?.kullaniciId || (user as any)?.id;
      if (!userId) return;
      try {
        const res = await api.get(`/Gozetmenler/Detay/${userId}`);
        const data = res.data;
        
        setSabitVeri(data);
        
        setFormData({
          email: data.email || '',
          telefon: data.telefon || '',
          unvan: data.unvan || '',
          kurumSicilNo: data.kurumSicilNo || '',
          bankaAdi: data.bankaAdi || '',
          iban: data.iban || '',
          vergiDairesi: data.vergiDairesi || '',
          vergiKimlikNo: data.vergiKimlikNo || '',
          adres: data.adres || ''
        });

        if (data.profilFotoUrl && data.profilFotoUrl !== "-") {
          const baseUrl = api.defaults.baseURL ? api.defaults.baseURL.replace('/api', '') : 'http://localhost:7060';
          setPreviewFotoUrl(data.profilFotoUrl.startsWith('/') ? `${baseUrl}${data.profilFotoUrl}` : `${baseUrl}/${data.profilFotoUrl}`);
        }
      } catch (error) {
        console.error("Profil verisi çekilemedi", error);
      } finally {
        setYukleniyor(false);
      }
    };
    fetchProfilData();
  }, [user]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFotoSecimi = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSeciliFotoDosya(file);
      setPreviewFotoUrl(URL.createObjectURL(file));
    }
  };

  const handleKaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    setKaydediliyor(true);
    setMesaj({ tip: '', metin: '' });

    try {
      const userId = (user as any)?.kullaniciId || (user as any)?.id;
      
      const data = new FormData();
      // GözetmenController Güncelle metodu GozetmenIslemDto bekliyor. Sabit verileri de ekliyoruz.
      data.append('Tckn', sabitVeri.tckn);
      data.append('Ad', sabitVeri.ad);
      data.append('Soyad', sabitVeri.soyad);
      
      data.append('Email', formData.email);
      data.append('Telefon', formData.telefon);
      data.append('Unvan', formData.unvan);
      data.append('KurumSicilNo', formData.kurumSicilNo);
      data.append('BankaAdi', formData.bankaAdi);
      data.append('Iban', formData.iban);
      data.append('VergiDairesi', formData.vergiDairesi);
      data.append('VergiKimlikNo', formData.vergiKimlikNo);
      data.append('Adres', formData.adres);
      
      if (seciliFotoDosya) {
        data.append('ProfilFoto', seciliFotoDosya); 
      }

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };

      await api.put(`/Gozetmenler/Guncelle/${userId}`, data, config);
      
      if(previewFotoUrl) updateProfilePhoto(previewFotoUrl);

      setMesaj({ tip: 'basari', metin: 'Profil bilgileriniz başarıyla güncellendi.' });
      setTimeout(() => { window.location.href = '/gozetmen'; }, 1000);

    } catch (error: any) {
      setMesaj({ tip: 'hata', metin: error.response?.data?.mesaj || 'Güncelleme sırasında hata oluştu.' });
    } finally {
      setKaydediliyor(false);
    }
  };

  const varsayilanFoto = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";

  if (!user) return null;
  if (yukleniyor) return <div style={{ padding: '3rem', textAlign: 'center' }}><Loader2 className="animate-spin" style={{ margin: '0 auto', color: 'var(--primary)' }}/></div>;

  return (
    <div className="animate-in fade-in duration-500 max-w-3xl" style={{ margin: '0 auto', padding: '2rem' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Profilimi Düzenle</h1>
          <p className="page-subtitle">İletişim, finansal ve kurum bilgilerinizi güncelleyin.</p>
        </div>
        <Link href="/gozetmen" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600, textDecoration: 'none' }}>
          <ArrowLeft size={16} /> Portala Dön
        </Link>
      </div>

      <div className="list-card" style={{ padding: '2rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '16px', boxShadow: 'var(--shadow)' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ width: '90px', height: '90px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 'bold', overflow: 'hidden', border: '3px solid var(--bg-surface)', boxShadow: 'var(--shadow)' }}>
             <img 
               src={previewFotoUrl || varsayilanFoto} 
               onError={(e) => { e.currentTarget.src = varsayilanFoto; }}
               alt="Profil" 
               style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
             />
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Profil Fotoğrafı</h3>
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFotoSecimi} style={{ display: 'none' }} />
            <button type="button" onClick={() => fileInputRef.current?.click()} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600 }}>
              <Camera size={16} /> Fotoğraf Değiştir
            </button>
          </div>
        </div>

        {mesaj.metin && (
          <div style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: '8px', backgroundColor: mesaj.tip === 'hata' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: mesaj.tip === 'hata' ? '#ef4444' : '#10b981', fontWeight: 600, border: `1px solid ${mesaj.tip === 'hata' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}` }}>
            {mesaj.metin}
          </div>
        )}

        <form onSubmit={handleKaydet}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            
            <div style={{ gridColumn: '1 / -1' }}><h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--primary)' }}>Kimlik Bilgileri (Yalnızca Admin Değiştirebilir)</h3></div>
            
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>TC Kimlik Numarası</label><input type="text" disabled value={sabitVeri.tckn || ''} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'rgba(0,0,0,0.03)', color: 'var(--text-muted)' }} /></div>
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Ad Soyad</label><input type="text" disabled value={sabitVeri.ad ? `${sabitVeri.ad} ${sabitVeri.soyad}` : ''} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'rgba(0,0,0,0.03)', color: 'var(--text-muted)' }} /></div>

            <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}><h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Phone size={18} /> İletişim Bilgileri</h3></div>
            
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>E-Posta Adresi</label><input type="email" name="email" value={formData.email} onChange={handleChange} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} /></div>
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Cep Telefonu</label><input type="text" name="telefon" value={formData.telefon} onChange={handleChange} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} /></div>
            <div style={{ gridColumn: '1 / -1' }}><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>İkamet Adresi</label><input type="text" name="adres" value={formData.adres} onChange={handleChange} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} /></div>

            <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}><h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Building size={18} /> Kurum Bilgileri</h3></div>
            
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Ünvan</label><input type="text" name="unvan" placeholder="Örn: Prof. Dr. / Araştırma Görevlisi" value={formData.unvan} onChange={handleChange} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} /></div>
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Kurum Sicil No</label><input type="text" name="kurumSicilNo" value={formData.kurumSicilNo} onChange={handleChange} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} /></div>

            <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}><h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><CreditCard size={18} /> Finansal Bilgiler</h3></div>

            <div style={{ gridColumn: '1 / -1' }}><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Banka Adı</label><input type="text" name="bankaAdi" value={formData.bankaAdi} onChange={handleChange} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} /></div>
            <div style={{ gridColumn: '1 / -1' }}><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>IBAN Numarası</label><input type="text" name="iban" placeholder="TR ile başlayan 26 haneli IBAN" value={formData.iban} onChange={handleChange} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} /></div>
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Vergi Dairesi</label><input type="text" name="vergiDairesi" value={formData.vergiDairesi} onChange={handleChange} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} /></div>
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Vergi Kimlik No</label><input type="text" name="vergiKimlikNo" value={formData.vergiKimlikNo} onChange={handleChange} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} /></div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
            <button type="submit" disabled={kaydediliyor} style={{ padding: '0.85rem 2rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 600, cursor: kaydediliyor ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 6px rgba(59, 130, 246, 0.2)' }}>
              {kaydediliyor ? <Loader2 className="animate-spin" size={18}/> : <Save size={18} />} 
              {kaydediliyor ? 'Kaydediliyor...' : 'Bilgileri Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}