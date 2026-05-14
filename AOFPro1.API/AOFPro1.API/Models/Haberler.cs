using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class Haberler
{
    public int Id { get; set; }

    public string Baslik { get; set; } = null!;

    public string? Ozet { get; set; }

    public string Icerik { get; set; } = null!;

    public string? GorselUrl { get; set; }

    public DateTime? YayinTarihi { get; set; }

    public bool? AktifMi { get; set; }
}
