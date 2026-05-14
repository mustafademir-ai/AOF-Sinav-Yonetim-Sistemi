using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class GozetmenOdemeleri
{
    public int Id { get; set; }

    public int GozetmenAtamaId { get; set; }

    public decimal HesaplananTutar { get; set; }

    public string? OdemeDurumu { get; set; }

    public DateTime? OdemeTarihi { get; set; }

    public string? DekontNo { get; set; }

    public virtual GozetmenAtamalari GozetmenAtama { get; set; } = null!;
}
