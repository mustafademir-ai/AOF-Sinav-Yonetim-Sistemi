using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class KitapcikTurleri
{
    public int Id { get; set; }

    public string Ad { get; set; } = null!;

    public virtual ICollection<SinavYerlesimleri> SinavYerlesimleris { get; set; } = new List<SinavYerlesimleri>();
}
