using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class Duyurular
{
    public int Id { get; set; }

    public string Baslik { get; set; } = null!;

    public string Icerik { get; set; } = null!;

    public DateTime? YayinTarihi { get; set; }

    public DateTime? BitisTarihi { get; set; }

    public bool? AktifMi { get; set; }

    public int? EkleyenKullaniciId { get; set; }

    public virtual Kullanicilar? EkleyenKullanici { get; set; }
}
