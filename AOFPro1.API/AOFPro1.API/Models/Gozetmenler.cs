using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class Gozetmenler
{
    public int Id { get; set; }

    public string Ad { get; set; } = null!;

    public string Soyad { get; set; } = null!;

    public string? Unvan { get; set; }

    public string? KurumSicilNo { get; set; }

    public string? BankaAdi { get; set; }

    public string? Iban { get; set; }

    public string? VergiDairesi { get; set; }

    public string? VergiKimlikNo { get; set; }

    public string? Adres { get; set; }

    public virtual ICollection<GozetmenAtamalari> GozetmenAtamalaris { get; set; } = new List<GozetmenAtamalari>();

    public virtual Kullanicilar IdNavigation { get; set; } = null!;
}
