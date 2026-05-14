using Microsoft.AspNetCore.Http;

namespace AOFPro1.API.DTOs
{
    public class GozetmenIslemDto
    {
        public string Tckn { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? Telefon { get; set; }
        public string? Sifre { get; set; }

        public string Ad { get; set; } = string.Empty;
        public string Soyad { get; set; } = string.Empty;
        public string? Unvan { get; set; }

        public string? KurumSicilNo { get; set; }
        public string? BankaAdi { get; set; }
        public string? Iban { get; set; }
        public string? VergiDairesi { get; set; }
        public string? VergiKimlikNo { get; set; }
        public string? Adres { get; set; }

        public IFormFile? ProfilFoto { get; set; }
    }
}