using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class Siniflar
{
    public int Id { get; set; }

    public int BinaId { get; set; }

    public string Ad { get; set; } = null!;

    public int Kapasite { get; set; }

    public int? BulunduguKat { get; set; }

    public bool? EngelliErisimiVarMi { get; set; }

    public virtual Binalar Bina { get; set; } = null!;

    public virtual ICollection<GozetmenAtamalari> GozetmenAtamalaris { get; set; } = new List<GozetmenAtamalari>();

    public virtual ICollection<SinavYerlesimleri> SinavYerlesimleris { get; set; } = new List<SinavYerlesimleri>();
}
