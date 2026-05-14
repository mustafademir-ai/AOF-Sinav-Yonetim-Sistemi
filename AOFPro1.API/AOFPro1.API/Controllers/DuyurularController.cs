using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AOFPro1.API.Models;

namespace AOFPro1.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DuyurularController : ControllerBase
    {
        private readonly AofDbContext _context;
        public DuyurularController(AofDbContext context) { _context = context; }

        // 1. AKTİF DUYURULAR (Öğrenci/Ana sayfa için)
        [HttpGet("AktifDuyurular")]
        public async Task<IActionResult> GetAktifDuyurular()
        {
            var suAn = DateTime.Now;

            // Senior Dokunuşu: Sadece AktifMi=true olanları değil, aynı zamanda Bitiş Tarihi henüz geçmemiş olanları getir.
            var duyurular = await _context.Set<Duyurular>()
                .Where(d => d.AktifMi == true && (d.BitisTarihi == null || d.BitisTarihi > suAn))
                .OrderByDescending(d => d.YayinTarihi)
                .AsNoTracking()
                .ToListAsync();

            return Ok(duyurular);
        }

        // 2. TÜM DUYURULAR (Admin paneli için - Pasifler ve süresi geçenler dahil)
        [HttpGet("Listele")]
        public async Task<IActionResult> GetTumDuyurular()
        {
            var duyurular = await _context.Set<Duyurular>()
                .OrderByDescending(d => d.YayinTarihi)
                .AsNoTracking()
                .ToListAsync();

            return Ok(duyurular);
        }

        // 3. DETAY GETİR (Güncelleme işlemi yapılmak istendiğinde tek kayıt çekmek için)
        [HttpGet("Detay/{id}")]
        public async Task<IActionResult> GetDuyuru(int id)
        {
            var duyuru = await _context.Set<Duyurular>().FindAsync(id);
            if (duyuru == null) return NotFound(new { mesaj = "Duyuru bulunamadı!" });
            return Ok(duyuru);
        }

        // 4. DUYURU EKLE
        [HttpPost("Ekle")]
        public async Task<IActionResult> DuyuruEkle([FromBody] Duyurular yeniDuyuru)
        {
            // Temel Validasyon
            if (string.IsNullOrWhiteSpace(yeniDuyuru.Baslik) || string.IsNullOrWhiteSpace(yeniDuyuru.Icerik))
            {
                return BadRequest(new { mesaj = "Başlık ve içerik alanları boş bırakılamaz!" });
            }

            try
            {
                yeniDuyuru.YayinTarihi = DateTime.Now;
                yeniDuyuru.AktifMi = true;

                _context.Set<Duyurular>().Add(yeniDuyuru);
                await _context.SaveChangesAsync();

                return Ok(new { mesaj = "Duyuru başarıyla yayınlandı.", duyuru = yeniDuyuru });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata oluştu: " + ex.Message });
            }
        }

        // 5. DUYURU GÜNCELLE (Eksikti, baştan eklendi)
        [HttpPut("Guncelle/{id}")]
        public async Task<IActionResult> DuyuruGuncelle(int id, [FromBody] Duyurular guncelDuyuru)
        {
            if (id != guncelDuyuru.Id) return BadRequest(new { mesaj = "ID uyuşmazlığı!" });

            var mevcutDuyuru = await _context.Set<Duyurular>().FindAsync(id);
            if (mevcutDuyuru == null) return NotFound(new { mesaj = "Güncellenecek duyuru bulunamadı!" });

            if (string.IsNullOrWhiteSpace(guncelDuyuru.Baslik) || string.IsNullOrWhiteSpace(guncelDuyuru.Icerik))
            {
                return BadRequest(new { mesaj = "Başlık ve içerik alanları boş bırakılamaz!" });
            }

            // Sadece değişmesi gereken alanları veritabanına yansıtıyoruz
            mevcutDuyuru.Baslik = guncelDuyuru.Baslik;
            mevcutDuyuru.Icerik = guncelDuyuru.Icerik;
            mevcutDuyuru.BitisTarihi = guncelDuyuru.BitisTarihi;
            mevcutDuyuru.AktifMi = guncelDuyuru.AktifMi;

            try
            {
                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Duyuru başarıyla güncellendi." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata: " + ex.Message });
            }
        }

        // 6. DUYURU SİL
        [HttpDelete("Sil/{id}")]
        public async Task<IActionResult> DuyuruSil(int id)
        {
            var duyuru = await _context.Set<Duyurular>().FindAsync(id);
            if (duyuru == null) return NotFound(new { mesaj = "Silinecek duyuru bulunamadı!" });

            try
            {
                _context.Set<Duyurular>().Remove(duyuru);
                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Duyuru başarıyla silindi." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata: " + ex.Message });
            }
        }
    }
}