"use client";

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/authStore';
import { ShieldCheck, MapPin, Calendar, Clock, UserCog, Loader2, AlertCircle, Printer, Badge } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';

export default function GozetmenPortali() {
  const { user } = useAuthStore();
  const [yukleniyor, setYukleniyor] = useState(true);
  
  // SENIOR DOKUNUŞU: Neyi yazdıracağımızı tutan state (belge veya yaka)
  const [printType, setPrintType] = useState<'belge' | 'yaka' | null>(null);
  
  const [atamalar, setAtamalar] = useState<any[]>([]);
  const [profilDetay, setProfilDetay] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      const userId = (user as any)?.kullaniciId || (user as any)?.id;
      if (userId) {
        try {
          const resAtama = await api.get(`/Gozetmenler/Atamalarim/${userId}`);
          setAtamalar(resAtama.data);
          
          const resProfil = await api.get(`/Gozetmenler/Detay/${userId}`);
          setProfilDetay(resProfil.data);
        } catch (error) { console.error("Veriler çekilemedi."); }
      }
      setYukleniyor(false);
    };

    fetchData();
  }, [user]);

  const varsayilanFoto = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";

  const getFotoUrl = (url: string) => {
    if (!url || url.trim() === "" || url === "-") return varsayilanFoto;
    if (url.startsWith("http")) return url;
    const baseUrl = api.defaults.baseURL ? api.defaults.baseURL.replace('/api', '') : 'http://localhost:7060';
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
  };

  const handlePrint = (type: 'belge' | 'yaka') => {
    setPrintType(type);
    setTimeout(() => {
      window.print();
      setPrintType(null); // Yazdırma bitince normale dön
    }, 400); 
  };

  if (!user || yukleniyor) return <div style={{ padding: '5rem', display: 'flex', justifyContent: 'center' }}><Loader2 className="animate-spin" size={40} color="var(--primary)" /></div>;

  const tckn = profilDetay?.tckn || (user as any).tcKimlikNo || (user as any).tckn;
  const adSoyad = profilDetay ? `${profilDetay.unvan ? profilDetay.unvan + ' ' : ''}${profilDetay.ad} ${profilDetay.soyad}` : "Sayın Görevli";
  const profilFoto = getFotoUrl(profilDetay?.profilFotoUrl);

  // YAZDIRMA (PRINT) EKRANLARI
  if (printType) {
    return (
      <div style={{ background: '#fff', color: '#000', width: '100%', minHeight: '100vh', padding: '0', fontFamily: 'Arial, sans-serif', position: 'absolute', top: 0, left: 0, zIndex: 99999 }}>
        <style dangerouslySetInnerHTML={{__html: `
          @media print { 
            @page { size: A4 portrait; margin: 10mm; } 
            body { background: white !important; margin: 0; padding: 0; -webkit-print-color-adjust: exact; } 
            table { page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            th, td { padding: 6px !important; }
            .yaka-karti { border: 2px dashed #000; padding: 20px; text-align: center; page-break-inside: avoid; width: 100%; max-width: 350px; margin: 50px auto; }
          }
        `}} />
        
        {/* SADECE GÖREV BELGESİ YAZDIRILIYORSA */}
        {printType === 'belge' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '15px', borderBottom: '2px solid #000', paddingBottom: '10px', position: 'relative' }}>
              <h2 style={{ margin: '0 0 5px 0', fontSize: '20px' }}>T.C. ANADOLU ÜNİVERSİTESİ</h2>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'normal' }}>Açıköğretim Fakültesi - Sınav Görevlisi Belgesi</h3>
              <p style={{ margin: '5px 0 0 0', fontSize: '13px', fontWeight: 'bold' }}>Bahar Dönemi Ara Sınavı - 2025/2026</p>
              <div style={{ position: 'absolute', right: '0', top: '0', width: '90px', height: '115px', border: '1px solid #000' }}>
                <img src={profilFoto} alt="Profil" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
            
            <h4 style={{ fontSize: '14px', margin: '10px 0 5px 0', textTransform: 'uppercase' }}>Görevli Bilgileri</h4>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px', fontSize: '12px' }}>
              <tbody>
                <tr><th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6', width: '30%' }}>TC Kimlik Numarası</th><td style={{ border: '1px solid #000', padding: '6px' }}>{tckn}</td></tr>
                <tr><th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6' }}>Adı Soyadı</th><td style={{ border: '1px solid #000', padding: '6px' }}>{adSoyad}</td></tr>
                <tr><th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6' }}>Kurum Bilgisi</th><td style={{ border: '1px solid #000', padding: '6px' }}>{profilDetay?.kurumAd || "Anadolu Üniversitesi Sınav Merkezi"}</td></tr>
              </tbody>
            </table>

            <h4 style={{ fontSize: '14px', margin: '10px 0 5px 0', textTransform: 'uppercase' }}>Görev Atama Bilgileri</h4>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px', fontSize: '12px' }}>
              <thead>
                <tr>
                  <th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6' }}>Oturum / Tarih / Saat</th>
                  <th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6' }}>Bina ve Salon Bilgisi</th>
                  <th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6' }}>Görevi</th>
                </tr>
              </thead>
              <tbody>
                {atamalar.length > 0 ? atamalar.map((atama, idx) => (
                  <tr key={idx}>
                    <td style={{ border: '1px solid #000', padding: '6px' }}><strong>{atama.oturumAdi}</strong><br/>{atama.tarih}<br/>Saat: {atama.saat}</td>
                    <td style={{ border: '1px solid #000', padding: '6px' }}><strong>{atama.binaAdi}</strong><br/>Salon: {atama.sinifAdi}</td>
                    <td style={{ border: '1px solid #000', padding: '6px', fontWeight: 'bold' }}>{atama.gorevAdi}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={3} style={{ border: '1px solid #000', padding: '15px', textAlign: 'center', fontWeight: 'bold' }}>Aktif sınav görevi bulunmamaktadır.</td></tr>
                )}
              </tbody>
            </table>

            <div style={{ fontSize: '11px', lineHeight: '1.4', marginBottom: '10px' }}>
              <strong>ÖNEMLİ BİLGİ:</strong> Sınav görevlilerinin sınav başlama saatinden en az 45 dakika önce sınav binasında hazır bulunmaları ve bina sorumlusu toplantısına katılmaları zorunludur. Sınav süresince yaka kartınızın görünür şekilde takılı olması gerekmektedir.
            </div>
          </div>
        )}

        {/* SADECE YAKA KARTI YAZDIRILIYORSA */}
        {printType === 'yaka' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>Lütfen kesikli çizgilerden keserek yaka kartı kılıfına yerleştiriniz.</div>
            <div className="yaka-karti">
              <div style={{ fontWeight: 'bold', fontSize: '20px', borderBottom: '2px solid #000', paddingBottom: '10px', marginBottom: '15px' }}>
                ANADOLU ÜNİVERSİTESİ<br/>
                <span style={{ fontSize: '16px', fontWeight: 'normal' }}>Açıköğretim Fakültesi</span>
              </div>
              
              <div style={{ width: '90px', height: '115px', border: '1px solid #000', margin: '0 auto 20px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src={profilFoto} alt="Profil" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>

              <div style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px', textTransform: 'uppercase' }}>
                {adSoyad}
              </div>
              
              <div style={{ background: '#000', color: '#fff', padding: '10px', fontSize: '18px', fontWeight: 'bold', marginTop: '15px', textTransform: 'uppercase' }}>
                SINAV GÖREVLİSİ
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  // NORMAL PORTAL GÖRÜNÜMÜ
  return (
    <div className="animate-in fade-in duration-500">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <img 
            src={profilFoto} 
            onError={(e) => { e.currentTarget.src = varsayilanFoto; }}
            style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} 
          />
          <div>
            <h1 className="page-title" style={{margin: 0}}>Gözetmen Portalı</h1>
            <p className="page-subtitle" style={{margin: '5px 0 0 0'}}>Hoş geldiniz, {adSoyad}. Sınav görev atamalarınızı buradan takip edebilirsiniz.</p>
          </div>
        </div>

        <Link href="/gozetmen/profil" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', boxShadow: 'var(--shadow)', textDecoration: 'none' }}>
          <UserCog size={18} style={{ color: 'var(--primary)' }} /> Profilimi Düzenle
        </Link>
      </div>

      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><ShieldCheck size={28}/></div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>KİMLİK NUMARASI</div><div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-main)' }}>{tckn}</div></div>
        </div>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><Calendar size={28}/></div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>TOPLAM GÖREV SAYISI</div><div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-main)' }}>{atamalar.length} Adet</div></div>
        </div>
      </div>

      <div className="list-card">
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><MapPin size={20} style={{ color: '#ef4444' }} /> Sınav Görev Atamalarım</h2>
          
          {/* İKİ AYRI YAZDIRMA BUTONU */}
          {atamalar.length > 0 && (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => handlePrint('yaka')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)' }}>
                <Badge size={16} /> Yaka Kartını Yazdır
              </button>
              <button onClick={() => handlePrint('belge')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 4px rgba(59, 130, 246, 0.3)' }}>
                <Printer size={16} /> Görev Belgesini Yazdır
              </button>
            </div>
          )}

        </div>
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {atamalar.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem', backgroundColor: 'rgba(59, 130, 246, 0.05)', border: '1px dashed #3b82f6', borderRadius: '12px', textAlign: 'center' }}>
              <AlertCircle size={40} color="#3b82f6" style={{ marginBottom: '1rem' }} />
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#3b82f6' }}>Aktif Görev Bulunmuyor</h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Mevcut sınav dönemi için tarafınıza tanımlanmış bir görev bulunmamaktadır.</p>
            </div>
          ) : (
            atamalar.map((atama, index) => (
              <div key={index} style={{ border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                <div style={{ backgroundColor: 'var(--bg-main)', padding: '15px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary)' }}>{atama.oturumAdi}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14}/> {atama.tarih}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={14}/> Toplanma Saati: {atama.saat}</span>
                    </div>
                  </div>
                  <span style={{ padding: '6px 12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', fontSize: '0.85rem', fontWeight: 800, borderRadius: '20px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>{atama.gorevAdi}</span>
                </div>
                <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <MapPin size={18} color="#ef4444" style={{ marginTop: '2px' }}/>
                    <div>
                      <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>{atama.binaAdi}</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '4px' }}>Görevli Olunan Salon: <strong style={{color: '#111827'}}>{atama.sinifAdi}</strong></div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}