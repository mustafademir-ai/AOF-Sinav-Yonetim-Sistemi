using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AOFPro1.API.Models;
using System;
using System.Threading.Tasks;

namespace AOFPro1.API.Controllers
{
    // React'ten gelen verilerle tam eşleşmesi için LoginDto'nun özellikleri böyle olmalı:
    public class LoginDto
    {
        public string Tckn { get; set; }  // React'ten "tckn" olarak geliyor
        public string Sifre { get; set; } // React'ten "sifre" olarak geliyor
        public string Rol { get; set; }   // React'ten "rol" olarak geliyor
    }

    // YENİ EKLENDİ: Admin Girişi İçin (Adminler E-Posta ile girer)
    public class AdminLoginDto
    {
        public string Email { get; set; } = null!;
        public string Sifre { get; set; } = null!;
    }

    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AofDbContext _context;

        public AuthController(AofDbContext context)
        {
            _context = context;
        }

        // ==========================================================
        // 1. ÖĞRENCİ VE GÖZETMEN GİRİŞİ (SENİN KODUN - DOKUNULMADI)
        // ==========================================================
        [HttpPost("Login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Tckn) || string.IsNullOrWhiteSpace(dto.Sifre))
            {
                return BadRequest(new { mesaj = "TCKN ve Şifre boş olamaz." });
            }

            var kullanici = await _context.Set<Kullanicilar>()
                .FirstOrDefaultAsync(k => k.Tckn == dto.Tckn && k.SifreHash == dto.Sifre);

            if (kullanici == null)
            {
                return Unauthorized(new { mesaj = "TCKN veya Şifre hatalı!" });
            }

            if (!kullanici.AktifMi ?? false)
            {
                return Unauthorized(new { mesaj = "Hesabınız pasif duruma alınmıştır. Lütfen idare ile iletişime geçin." });
            }

            if (dto.Rol == "Ogrenci" && kullanici.RolId != 2)
            {
                return Unauthorized(new { mesaj = "Bu ekrandan sadece öğrenciler giriş yapabilir!" });
            }
            if (dto.Rol == "Gozetmen" && kullanici.RolId != 3)
            {
                return Unauthorized(new { mesaj = "Bu ekrandan sadece gözetmenler giriş yapabilir!" });
            }

            string gercekAdSoyad = "Kullanıcı";

            if (kullanici.RolId == 2)
            {
                var ogrenci = await _context.Set<Ogrenciler>().FirstOrDefaultAsync(o => o.Id == kullanici.Id);
                if (ogrenci != null)
                {
                    gercekAdSoyad = $"{ogrenci.Ad} {ogrenci.Soyad}";
                }
            }
            else if (kullanici.RolId == 3)
            {
                var gozetmen = await _context.Set<Gozetmenler>().FirstOrDefaultAsync(g => g.Id == kullanici.Id);
                if (gozetmen != null)
                {
                    gercekAdSoyad = $"{gozetmen.Ad} {gozetmen.Soyad}";
                }
            }

            kullanici.SonGirisTarihi = DateTime.Now;
            await _context.SaveChangesAsync();

            return Ok(new
            {
                mesaj = "Giriş Başarılı",
                kullaniciId = kullanici.Id,
                tcKimlikNo = kullanici.Tckn,
                adSoyad = gercekAdSoyad,
                profilFotoUrl = kullanici.ProfilFotoUrl ?? "",
                rolId = kullanici.RolId
            });
        }

        // ==========================================================
        // 2. ADMİN GİRİŞİ (YENİ EKLENDİ)
        // ==========================================================
        [HttpPost("AdminLogin")]
        public async Task<IActionResult> AdminLogin([FromBody] AdminLoginDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Sifre))
            {
                return BadRequest(new { mesaj = "E-Posta ve Şifre boş olamaz." });
            }

            // Sadece RolId = 1 olanlar (Adminler) giriş yapabilir
            var admin = await _context.Set<Kullanicilar>()
                .FirstOrDefaultAsync(k => k.Email == dto.Email && k.SifreHash == dto.Sifre && k.RolId == 1);

            if (admin == null)
            {
                return Unauthorized(new { mesaj = "Hatalı E-Posta, şifre veya bu alana giriş yetkiniz yok!" });
            }

            if (!admin.AktifMi ?? false)
            {
                return Unauthorized(new { mesaj = "Yönetici hesabınız askıya alınmış!" });
            }

            admin.SonGirisTarihi = DateTime.Now;
            await _context.SaveChangesAsync();

            return Ok(new
            {
                mesaj = "Yönetici girişi başarılı.",
                kullanici = new
                {
                    id = admin.Id,
                    email = admin.Email,
                    adSoyad = "Sistem Yöneticisi",
                    rolId = admin.RolId
                },
                token = "aof-admin-auth-token-2026" // Frontend'de güvenliği sağlamak için kilit anahtarı
            });
        }
    }
}