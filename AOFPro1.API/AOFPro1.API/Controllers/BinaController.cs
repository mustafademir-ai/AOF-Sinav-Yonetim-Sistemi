using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AOFPro1.API.Models;

namespace AOFPro1.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BinaController : ControllerBase
    {
        private readonly AofDbContext _context;

        public BinaController(AofDbContext context)
        {
            _context = context;
        }

        // 1. LİSTELE (Tüm Binalar)
        [HttpGet("Listele")]
        public async Task<IActionResult> GetBinalar()
        {
            var binalar = await _context.Set<Binalar>().AsNoTracking().ToListAsync();
            return Ok(binalar);
        }

        // 2. DETAY GETİR (ID'ye Göre)
        [HttpGet("Detay/{id}")]
        public async Task<IActionResult> GetBina(int id)
        {
            var bina = await _context.Set<Binalar>().FindAsync(id);
            if (bina == null) return NotFound(new { mesaj = "Bina bulunamadı!" });
            return Ok(bina);
        }

        // 3. ARAMA YAP (İsme Göre Filtreleme)
        [HttpGet("Ara")]
        public async Task<IActionResult> BinaAra([FromQuery] string kelime)
        {
            if (string.IsNullOrWhiteSpace(kelime)) return BadRequest(new { mesaj = "Arama kelimesi boş olamaz." });

            var sonuclar = await _context.Set<Binalar>()
                .AsNoTracking()
                .Where(b => b.Ad.Contains(kelime))
                .ToListAsync();

            if (!sonuclar.Any()) return NotFound(new { mesaj = "Eşleşen bina bulunamadı." });
            return Ok(sonuclar);
        }

        // 4. YENİ BİNA EKLE
        [HttpPost("Ekle")]
        public async Task<IActionResult> BinaEkle([FromBody] Binalar yeniBina)
        {
            try
            {
                _context.Set<Binalar>().Add(yeniBina);
                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Bina başarıyla eklendi.", bina = yeniBina });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata oluştu: " + ex.Message });
            }
        }

        // 5. BİNA GÜNCELLE (Eksikler Giderildi)
        [HttpPut("Guncelle/{id}")]
        public async Task<IActionResult> BinaGuncelle(int id, [FromBody] Binalar guncelBina)
        {
            if (id != guncelBina.Id) return BadRequest(new { mesaj = "ID uyuşmazlığı!" });

            var mevcutBina = await _context.Set<Binalar>().FindAsync(id);
            if (mevcutBina == null) return NotFound(new { mesaj = "Güncellenecek bina bulunamadı!" });

            // Frontend'den gelen tüm alanların veritabanına aktarıldığından emin oluyoruz
            mevcutBina.Ad = guncelBina.Ad;
            mevcutBina.Adres = guncelBina.Adres;             // EKLENDİ
            mevcutBina.IletisimNo = guncelBina.IletisimNo;   // EKLENDİ
            mevcutBina.AsansorVarMi = guncelBina.AsansorVarMi;

            try
            {
                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Bina başarıyla güncellendi." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata: " + ex.Message });
            }
        }

        // 6. BİNA SİL
        [HttpDelete("Sil/{id}")]
        public async Task<IActionResult> BinaSil(int id)
        {
            var bina = await _context.Set<Binalar>().FindAsync(id);
            if (bina == null) return NotFound(new { mesaj = "Silinecek bina bulunamadı!" });

            try
            {
                // İlişkili sınıflar varsa silmeyi engelle (Veritabanı güvenliği)
                bool sinifVarMi = await _context.Set<Siniflar>().AnyAsync(s => s.BinaId == id);
                if (sinifVarMi) return BadRequest(new { mesaj = "Bu binaya ait sınıflar var, önce sınıfları silmelisiniz!" });

                _context.Set<Binalar>().Remove(bina);
                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Bina başarıyla silindi." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata: " + ex.Message });
            }
        }
    }
}