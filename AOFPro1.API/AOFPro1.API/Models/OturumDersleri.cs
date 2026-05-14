using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AOFPro1.API.Models
{
    [Table("OturumDersleri")]
    public partial class OturumDersleri
    {
        [Key]
        public int Id { get; set; }
        public int OturumId { get; set; }
        public int DersId { get; set; }
    }
}