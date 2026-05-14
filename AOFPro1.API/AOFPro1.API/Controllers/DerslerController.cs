using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AOFPro1.API.Models;
using System.Data.Common; // GetDbConnection() metodu için gereklidir

namespace AOFPro1.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DerslerController : ControllerBase
    {
        private readonly AofDbContext _context;

        public DerslerController(AofDbContext context)
        {
            _context = context;
        }

        // 1. LİSTELE
        [HttpGet("Listele")]
        public async Task<IActionResult> GetDersler()
        {
            // Include ile Bölüm bilgisini getiriyoruz, böylece Next.js arayüzünde bölüm adını gösterebilirsiniz.
            var dersler = await _context.Set<Dersler>()
                .Include(d => d.Bolum)
                .AsNoTracking()
                .ToListAsync();

            return Ok(dersler);
        }

        // 2. DETAY GETİR
        [HttpGet("Detay/{id}")]
        public async Task<IActionResult> GetDers(int id)
        {
            var ders = await _context.Set<Dersler>()
                .Include(d => d.Bolum)
                .FirstOrDefaultAsync(d => d.Id == id);

            if (ders == null) return NotFound(new { mesaj = "Ders bulunamadı!" });
            return Ok(ders);
        }

        // 3. YENİ DERS EKLE
        [HttpPost("Ekle")]
        public async Task<IActionResult> DersEkle([FromBody] Dersler yeniDers)
        {
            // Temel validasyon
            if (string.IsNullOrWhiteSpace(yeniDers.Kod) || string.IsNullOrWhiteSpace(yeniDers.Ad))
            {
                return BadRequest(new { mesaj = "Ders kodu ve adı boş olamaz!" });
            }

            try
            {
                // EF Core'un ilişkili nesneyi (Bolum) yanlışlıkla yeniden veritabanına eklemeye çalışmasını engeller
                yeniDers.Bolum = null!;

                // Aynı koda sahip ders var mı kontrolü (Aynı dersi 2 kez eklemeyi önler)
                var kodMevcutMu = await _context.Set<Dersler>().AnyAsync(d => d.Kod == yeniDers.Kod);
                if (kodMevcutMu) return BadRequest(new { mesaj = "Bu ders kodu zaten sistemde kayıtlı!" });

                _context.Set<Dersler>().Add(yeniDers);
                await _context.SaveChangesAsync();

                return Ok(new { mesaj = "Ders başarıyla eklendi.", ders = yeniDers });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Veritabanı hatası: " + ex.Message });
            }
        }

        // 4. DERS GÜNCELLE
        [HttpPut("Guncelle/{id}")]
        public async Task<IActionResult> DersGuncelle(int id, [FromBody] Dersler guncelDers)
        {
            if (id != guncelDers.Id) return BadRequest(new { mesaj = "ID uyuşmazlığı!" });

            var mevcutDers = await _context.Set<Dersler>().FindAsync(id);
            if (mevcutDers == null) return NotFound(new { mesaj = "Güncellenecek ders bulunamadı!" });

            // Sadece tablonuzda var olan alanları tek tek aktarıyoruz (Güvenli güncelleme)
            mevcutDers.BolumId = guncelDers.BolumId;
            mevcutDers.Kod = guncelDers.Kod;
            mevcutDers.Ad = guncelDers.Ad;
            mevcutDers.Donem = guncelDers.Donem;
            mevcutDers.Kredi = guncelDers.Kredi;
            mevcutDers.Akts = guncelDers.Akts;

            try
            {
                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Ders başarıyla güncellendi." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata: " + ex.Message });
            }
        }

        // 5. DERS SİL
        [HttpDelete("Sil/{id}")]
        public async Task<IActionResult> DersSil(int id)
        {
            var ders = await _context.Set<Dersler>().FindAsync(id);
            if (ders == null) return NotFound(new { mesaj = "Silinecek ders bulunamadı!" });

            try
            {
                // 1. Öğrenci bağlantısı kontrolü (EF Core ile - Modeli olduğu için sorunsuz çalışır)
                bool ogrenciBaglantisiVarMi = await _context.Set<OgrenciDersleri>().AnyAsync(od => od.DersId == id);

                // 2. Oturum bağlantısı kontrolü (Ara tablo olduğu için Raw SQL / ADO.NET ile kontrol ediyoruz)
                bool oturumBaglantisiVarMi = false;

                using (var connection = _context.Database.GetDbConnection())
                {
                    using (var cmd = connection.CreateCommand())
                    {
                        cmd.CommandText = $"SELECT COUNT(*) FROM OturumDersleri WHERE DersId = {id}";

                        // Bağlantı zaten açık değilse aç
                        if (connection.State != System.Data.ConnectionState.Open)
                        {
                            await connection.OpenAsync();
                        }

                        var countResult = await cmd.ExecuteScalarAsync();
                        oturumBaglantisiVarMi = Convert.ToInt32(countResult) > 0;
                    }
                }

                // Eğer ders bir yere atanmışsa silmeyi reddet
                if (ogrenciBaglantisiVarMi || oturumBaglantisiVarMi)
                {
                    return BadRequest(new { mesaj = "Bu ders öğrencilere veya sınav oturumlarına atandığı için silinemez! Önce atamaları kaldırın." });
                }

                _context.Set<Dersler>().Remove(ders);
                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Ders başarıyla silindi." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata: " + ex.Message });
            }
        }
    }
}