using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class GozetmenAtamalari
{
    public int Id { get; set; }

    public int OturumId { get; set; }

    public int GozetmenId { get; set; }

    public int SinifId { get; set; }

    public int GorevTuruId { get; set; }

    public string? OnayDurumu { get; set; }

    public virtual GorevTurleri GorevTuru { get; set; } = null!;

    public virtual Gozetmenler Gozetmen { get; set; } = null!;

    public virtual ICollection<GozetmenOdemeleri> GozetmenOdemeleris { get; set; } = new List<GozetmenOdemeleri>();

    public virtual SinavOturumlari Oturum { get; set; } = null!;

    public virtual Siniflar Sinif { get; set; } = null!;
}
