using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class Bolumler
{
    public int Id { get; set; }

    public int FakulteId { get; set; }

    public string Ad { get; set; } = null!;

    public virtual ICollection<Dersler> Derslers { get; set; } = new List<Dersler>();

    public virtual Fakulteler Fakulte { get; set; } = null!;

    public virtual ICollection<Ogrenciler> Ogrencilers { get; set; } = new List<Ogrenciler>();
}
