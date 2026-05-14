using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class SinavOturumlari
{
    public int Id { get; set; }

    public string Ad { get; set; } = null!;

    public DateOnly OturumTarihi { get; set; }

    public TimeOnly BaslangicSaati { get; set; }

    public TimeOnly BitisSaati { get; set; }

    public string? OturumDurumu { get; set; }

    public virtual ICollection<GozetmenAtamalari> GozetmenAtamalaris { get; set; } = new List<GozetmenAtamalari>();

    public virtual ICollection<SinavYerlesimleri> SinavYerlesimleris { get; set; } = new List<SinavYerlesimleri>();

    public virtual ICollection<Dersler> Ders { get; set; } = new List<Dersler>();
}
