using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AOFPro1.API.Models;
using System.Threading.Tasks;
using System.Linq;

namespace AOFPro1.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly AofDbContext _context;

        public AdminController(AofDbContext context)
        {
            _context = context;
        }

        [HttpGet("Istatistikler")]
        public async Task<IActionResult> GetIstatistikler()
        {
            // Toplam öğrenci sayısı
            var toplamOgrenci = await _context.Set<Ogrenciler>().CountAsync();

            // Sadece Aktif olan gözetmenleri sayalım (RolId = 3 Gözetmendir ve AktifMi nullable olduğu için == true kontrolü yapıyoruz)
            var aktifGozetmen = await _context.Set<Kullanicilar>().CountAsync(k => k.RolId == 3 && k.AktifMi == true);

            // Bina sayısı
            var binaSayisi = await _context.Set<Binalar>().CountAsync();

            // "Bekliyor" durumundaki gözetmen ödemelerinin toplam tutarını hesapla
            var bekleyenOdemeTutar = await _context.Set<GozetmenOdemeleri>()
                .Where(o => o.OdemeDurumu == "Bekliyor")
                .SumAsync(o => (decimal?)o.HesaplananTutar) ?? 0;

            return Ok(new
            {
                toplamOgrenci,
                aktifGozetmen,
                binaSayisi,
                bekleyenOdemeTutar
            });
        }
    }
}