using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AOFPro1.API.Models;
using AOFPro1.API.DTOs;
using System;
using System.Threading.Tasks;
using System.Linq;
using System.Collections.Generic;

namespace AOFPro1.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SinavOturumlariController : ControllerBase
    {
        private readonly AofDbContext _context;
        public SinavOturumlariController(AofDbContext context) { _context = context; }

        // 1. TÜM DERSLERİ LİSTELE (Atama Modalı İçin)
        [HttpGet("TumDersler")]
        public async Task<IActionResult> GetDersler()
        {
            var dersler = await _context.Set<Dersler>()
                .Select(d => new { id = d.Id, ad = d.Kod + " - " + d.Ad })
                .ToListAsync();
            return Ok(dersler);
        }

        [HttpGet("Listele")]
        public async Task<IActionResult> GetOturumlar()
        {
            var oturumlar = await _context.Set<SinavOturumlari>()
                .Select(o => new {
                    o.Id,
                    o.Ad,
                    o.OturumTarihi,
                    o.BaslangicSaati,
                    o.BitisSaati,
                    o.OturumDurumu,
                    DersSayisi = _context.Set<OturumDersleri>().Count(od => od.OturumId == o.Id)
                })
                .OrderBy(o => o.OturumTarihi).ThenBy(o => o.BaslangicSaati)
                .AsNoTracking().ToListAsync();
            return Ok(oturumlar);
        }

        [HttpGet("Detay/{id}")]
        public async Task<IActionResult> GetOturum(int id)
        {
            var oturum = await _context.Set<SinavOturumlari>().FindAsync(id);
            if (oturum == null) return NotFound();

            var dersIds = await _context.Set<OturumDersleri>()
                .Where(od => od.OturumId == id).Select(od => od.DersId).ToListAsync();

            return Ok(new { oturum, dersIds });
        }

        [HttpPost("Ekle")]
        public async Task<IActionResult> OturumEkle([FromBody] SinavOturumIslemDto dto)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                if (!TimeOnly.TryParse(dto.BaslangicSaati, out TimeOnly baslangic) || !TimeOnly.TryParse(dto.BitisSaati, out TimeOnly bitis))
                    return BadRequest(new { mesaj = "Saat formatı geçersiz." });

                var yeniOturum = new SinavOturumlari
                {
                    Ad = dto.Ad,
                    OturumTarihi = DateOnly.FromDateTime(dto.OturumTarihi),
                    BaslangicSaati = baslangic,
                    BitisSaati = bitis,
                    OturumDurumu = string.IsNullOrEmpty(dto.OturumDurumu) ? "Planlandi" : dto.OturumDurumu
                };

                _context.Set<SinavOturumlari>().Add(yeniOturum);
                await _context.SaveChangesAsync();

                if (dto.DersIds.Any())
                {
                    var odList = dto.DersIds.Select(dId => new OturumDersleri { OturumId = yeniOturum.Id, DersId = dId });
                    _context.Set<OturumDersleri>().AddRange(odList);
                    await _context.SaveChangesAsync();
                }

                await transaction.CommitAsync();
                return Ok(new { mesaj = "Oturum ve ders atamaları başarıyla planlandı." });
            }
            catch (Exception ex) { await transaction.RollbackAsync(); return StatusCode(500, new { mesaj = "Hata: " + ex.Message }); }
        }

        [HttpPut("Guncelle/{id}")]
        public async Task<IActionResult> OturumGuncelle(int id, [FromBody] SinavOturumIslemDto dto)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var mevcut = await _context.Set<SinavOturumlari>().FindAsync(id);
                if (mevcut == null) return NotFound();

                if (!TimeOnly.TryParse(dto.BaslangicSaati, out TimeOnly baslangic) || !TimeOnly.TryParse(dto.BitisSaati, out TimeOnly bitis))
                    return BadRequest(new { mesaj = "Saat formatı geçersiz." });

                mevcut.Ad = dto.Ad; mevcut.OturumTarihi = DateOnly.FromDateTime(dto.OturumTarihi);
                mevcut.BaslangicSaati = baslangic; mevcut.BitisSaati = bitis; mevcut.OturumDurumu = dto.OturumDurumu;

                // Eski dersleri temizle yenileri ekle
                var eskiDersler = _context.Set<OturumDersleri>().Where(od => od.OturumId == id);
                _context.Set<OturumDersleri>().RemoveRange(eskiDersler);

                if (dto.DersIds.Any())
                {
                    var odList = dto.DersIds.Select(dId => new OturumDersleri { OturumId = id, DersId = dId });
                    _context.Set<OturumDersleri>().AddRange(odList);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                return Ok(new { mesaj = "Oturum güncellendi." });
            }
            catch (Exception ex) { await transaction.RollbackAsync(); return StatusCode(500, new { mesaj = "Hata: " + ex.Message }); }
        }

        [HttpDelete("Sil/{id}")]
        public async Task<IActionResult> OturumSil(int id)
        {
            // 1. Oturumu bul
            var oturum = await _context.Set<SinavOturumlari>().FindAsync(id);
            if (oturum == null) return NotFound(new { mesaj = "Oturum bulunamadı." });

            // 2. Veritabanı tutarlılığı için Transaction başlat
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                // 3. KRİTİK KONTROLLER: Bu oturuma bağlı başka veriler var mı?

                // Sınav yerleşimi (öğrenci ataması) var mı?
                if (await _context.Set<SinavYerlesimleri>().AnyAsync(sy => sy.OturumId == id))
                    return BadRequest(new { mesaj = "Bu oturuma ait öğrenci yerleşimleri bulunduğu için silinemez." });

                // Gözetmen ataması var mı? (Bu tablo genellikle silmeye engel olur)
                // Not: Tablo adın farklıysa 'GozetmenAtamalari' kısmını kendine göre düzenle
                if (await _context.Set<GozetmenAtamalari>().AnyAsync(ga => ga.OturumId == id))
                    return BadRequest(new { mesaj = "Bu oturuma atanmış gözetmenler olduğu için silinemez. Önce gözetmen atamalarını iptal edin." });

                // 4. İLİŞKİLİ DERSLERİ TEMİZLE (OturumDersleri tablosu)
                var bagliDersler = _context.Set<OturumDersleri>().Where(od => od.OturumId == id);
                _context.Set<OturumDersleri>().RemoveRange(bagliDersler);
                await _context.SaveChangesAsync();

                // 5. OTURUMU SİL
                _context.Set<SinavOturumlari>().Remove(oturum);
                await _context.SaveChangesAsync();

                // 6. Onayla
                await transaction.CommitAsync();
                return Ok(new { mesaj = "Oturum ve bağlı tüm ders tanımlamaları başarıyla silindi." });
            }
            catch (Exception ex)
            {
                // Bir hata olursa işlemleri geri al
                await transaction.RollbackAsync();

                // Eğer hata bir Foreign Key hatasıysa kullanıcıya bilgi ver
                string hataDetayi = ex.InnerException != null ? ex.InnerException.Message : ex.Message;
                return StatusCode(500, new { mesaj = "Silme işlemi sırasında veritabanı hatası oluştu: " + hataDetayi });
            }
        }
    }
}