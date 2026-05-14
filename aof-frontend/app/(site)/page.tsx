"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { CalendarDays, Megaphone, Clock, ChevronRight, GraduationCap, Users, LogIn, X } from 'lucide-react';
import Link from 'next/link';

export default function PublicHomePage() {
  const [duyurular, setDuyurular] = useState([]);
  const [oturumlari, setOturumlari] = useState([]);
  const [haberler, setHaberler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  // SENIOR DOKUNUŞU: Tıklanan içeriği (Duyuru veya Haber) tutacak state
  const [seciliIcerik, setSeciliIcerik] = useState<any>(null);

  useEffect(() => {
    // Veritabanındaki halka açık uçlardan verileri çekiyoruz
    const fetchData = async () => {
      try {
        const [duyuruRes, oturumRes, haberRes] = await Promise.all([
          api.get('/Duyurular/AktifDuyurular').catch(() => ({ data: [] })),
          api.get('/SinavOturumlari/Listele').catch(() => ({ data: [] })),
          api.get('/Haberler/AktifHaberler').catch(() => ({ data: [] }))
        ]);
        setDuyurular(duyuruRes.data.slice(0, 4));
        setOturumlari(oturumRes.data.slice(0, 4));
        setHaberler(haberRes.data.slice(0, 2));
      } catch (error) {
        console.error("Veri Çekme Hatası:", error);
      } finally {
        setYukleniyor(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div>
      {/* SADECE GÖRSEL: Modal Stilleri */}
      <style dangerouslySetInnerHTML={{__html: `
        .modern-modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(17,24,39,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modern-modal-content { background: var(--bg-surface); width: 100%; max-width: 800px; border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); display: flex; flex-direction: column; max-height: 90vh; overflow: hidden; }
        .modern-modal-header { padding: 1.5rem 2rem; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
        .modern-modal-body { padding: 2rem; overflow-y: auto; flex: 1; color: var(--text-main); line-height: 1.8; font-size: 1.05rem; }
        .html-content-container p { margin-bottom: 1em; }
        .html-content-container strong { font-weight: bold; }
        .html-content-container em { font-style: italic; }
      `}} />

      {/* 1. KARŞILAMA VE BAŞLIK ALANI */}
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '3.5rem', marginTop: '2rem' }}>
        <h1 className="page-title" style={{ fontSize: '2.8rem', marginBottom: '1rem', letterSpacing: '-1px', color: 'var(--text-main)' }}>
          AÖF Sınav Yönetim Sistemi
        </h1>
        <p className="page-subtitle" style={{ fontSize: '1.1rem', maxWidth: '700px', margin: '0 auto', lineHeight: '1.6' }}>
          Anadolu Üniversitesi Açıköğretim Fakültesi güncel duyurularını ve sınav takvimini buradan takip edebilirsiniz. İşlem yapmak için lütfen sisteminize giriş yapın.
        </p>
      </div>

      {/* 2. PORTAL GİRİŞ KARTLARI (Öğrenci ve Gözetmen) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '4rem', maxWidth: '900px', margin: '0 auto 4rem auto' }}>
        
        {/* Öğrenci Portalı Giriş Kartı */}
        <Link href="/ogrenci/login" className="stat-card" style={{ textDecoration: 'none', cursor: 'pointer', borderTop: '5px solid #3b82f6', padding: '2rem' }}>
          <div className="stat-icon-wrapper" style={{ width: '70px', height: '70px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', borderRadius: '16px' }}>
            <GraduationCap size={36} />
          </div>
          <div style={{ flex: 1, paddingLeft: '1rem' }}>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.4rem' }}>Öğrenci Girişi</div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Sınav belgeleri ve not sonuçları</div>
          </div>
          <LogIn size={24} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
        </Link>

        {/* Gözetmen Portalı Giriş Kartı */}
        <Link href="/gozetmen/login" className="stat-card" style={{ textDecoration: 'none', cursor: 'pointer', borderTop: '5px solid #10b981', padding: '2rem' }}>
          <div className="stat-icon-wrapper" style={{ width: '70px', height: '70px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: '16px' }}>
            <Users size={36} />
          </div>
          <div style={{ flex: 1, paddingLeft: '1rem' }}>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.4rem' }}>Görevli Girişi</div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Görev tercihleri ve atamalar</div>
          </div>
          <LogIn size={24} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
        </Link>

      </div>

      {/* 3. VERİTABANINDAN ÇEKİLEN HALKA AÇIK BİLGİLER */}
      <div className="lists-grid">
        
        {/* Sol Kolon: Duyurular ve Haberler */}
        <div className="list-card">
          <div className="list-header">
            <h2 className="list-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Megaphone size={20} style={{ color: 'var(--primary)' }} /> 
              Genel Duyurular
            </h2>
          </div>
          <div className="list-body">
            {yukleniyor ? (
               <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Sistem verileri yükleniyor...</div>
            ) : (
              <>
                {duyurular.map((d: any) => (
                  <div key={`d-${d.id}`} className="list-item" onClick={() => setSeciliIcerik({...d, tip: 'DUYURU'})} style={{ cursor: 'pointer' }}>
                    <div style={{ flex: 1, paddingRight: '1rem' }}>
                      <span style={{ display: 'inline-block', padding: '3px 8px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', fontSize: '0.7rem', fontWeight: 'bold', borderRadius: '6px', marginBottom: '8px' }}>
                        DUYURU
                      </span>
                      <div className="item-title">{d.baslik}</div>
                      <div className="item-desc">
                        <Clock size={14} /> {new Date(d.yayinTarihi).toLocaleDateString('tr-TR')}
                      </div>
                    </div>
                    <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                  </div>
                ))}
                
                {haberler.map((h: any) => (
                  <div key={`h-${h.id}`} className="list-item" onClick={() => setSeciliIcerik({...h, tip: 'HABER'})} style={{ cursor: 'pointer' }}>
                    <div style={{ flex: 1, paddingRight: '1rem' }}>
                       <span style={{ display: 'inline-block', padding: '3px 8px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', fontSize: '0.7rem', fontWeight: 'bold', borderRadius: '6px', marginBottom: '8px' }}>
                        HABER
                      </span>
                      <div className="item-title">{h.baslik}</div>
                      <div className="item-desc">
                        <Clock size={14} /> {new Date(h.yayinTarihi).toLocaleDateString('tr-TR')}
                      </div>
                    </div>
                    <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                  </div>
                ))}

                {(duyurular.length === 0 && haberler.length === 0) && (
                  <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Sistemde aktif duyuru veya haber bulunmuyor.</div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Sağ Kolon: Sınav Takvimi */}
        <div className="list-card">
          <div className="list-header">
            <h2 className="list-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CalendarDays size={20} style={{ color: '#8b5cf6' }} /> 
              Sınav Takvimi (Genel Bakış)
            </h2>
          </div>
          <div className="list-body">
            {yukleniyor ? (
               <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Sistem verileri yükleniyor...</div>
            ) : oturumlari.length > 0 ? (
              oturumlari.map((o: any) => (
                <div key={o.id} className="list-item">
                  <div style={{ flex: 1 }}>
                    <div className="item-title">{o.ad}</div>
                    <div className="item-desc">
                      <Clock size={14} /> {o.baslangicSaati?.substring(0,5)} - {o.bitisSaati?.substring(0,5)}
                    </div>
                  </div>
                  <div style={{ padding: '10px 16px', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border)', borderRadius: '10px', textAlign: 'center', minWidth: '70px' }}>
                    <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--text-main)', lineHeight: '1' }}>{new Date(o.oturumTarihi).getDate()}</div>
                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: '4px', fontWeight: 'bold' }}>{new Date(o.oturumTarihi).toLocaleString('tr-TR', { month: 'short' })}</div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Yakın tarihte planlanmış bir sınav oturumu bulunmuyor.</div>
            )}
          </div>
        </div>
      </div>

      {/* İÇERİK DETAY MODALI (Duyuru veya Haber tıklandığında açılır) */}
      {seciliIcerik && (
        <div className="modern-modal-overlay" onClick={() => setSeciliIcerik(null)}>
          <div className="modern-modal-content animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="modern-modal-header">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
                  <span style={{ 
                    padding: '4px 10px', 
                    backgroundColor: seciliIcerik.tip === 'DUYURU' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(16, 185, 129, 0.1)', 
                    color: seciliIcerik.tip === 'DUYURU' ? '#3b82f6' : '#10b981', 
                    borderRadius: '12px' 
                  }}>
                    {seciliIcerik.tip}
                  </span>
                  <Clock size={14} /> {new Date(seciliIcerik.yayinTarihi).toLocaleDateString('tr-TR')}
                </div>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, fontSize: '1.4rem', color: 'var(--text-main)' }}>
                  {seciliIcerik.baslik}
                </h2>
              </div>
              <button onClick={() => setSeciliIcerik(null)} style={{ background: 'var(--bg-main)', border: '1px solid var(--border)', cursor: 'pointer', borderRadius: '50%', padding: '8px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={20}/>
              </button>
            </div>
            
            <div className="modern-modal-body html-content-container">
               {/* CKEditor'den gelen HTML içeriği okuyoruz */}
               <div dangerouslySetInnerHTML={{ __html: seciliIcerik.icerik }} />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}