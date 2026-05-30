using System;
using System.ComponentModel.DataAnnotations;

namespace QuanLySinhVien.Models
{
    public class SinhVien
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(20)]
        public string MaSV { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string HoTen { get; set; } = string.Empty;

        [Required]
        public DateTime NgaySinh { get; set; }

        [StringLength(50)]
        public string Lop { get; set; } = string.Empty;
    }
}