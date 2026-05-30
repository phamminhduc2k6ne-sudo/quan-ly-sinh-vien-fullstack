using System.ComponentModel.DataAnnotations;

namespace QuanLySinhVien.Models
{
    public class MonHoc
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(20)]
        public string MaMon { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string TenMon { get; set; } = string.Empty;

        [Required]
        public int SoTinChi { get; set; }
    }
}