using System;
using System.Collections.Generic;

namespace AOFPro1.API.DTOs
{
    public class SinavOturumIslemDto
    {
        public string Ad { get; set; } = null!;
        public DateTime OturumTarihi { get; set; }
        public string BaslangicSaati { get; set; } = null!;
        public string BitisSaati { get; set; } = null!;
        public string? OturumDurumu { get; set; }

        // YENİ: Bu oturuma atanacak derslerin ID listesi
        public List<int> DersIds { get; set; } = new List<int>();
    }
}