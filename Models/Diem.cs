using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanLySinhVien.Models
{
    public class Diem
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int SinhVienId { get; set; }
        
        [ForeignKey("SinhVienId")]
        public SinhVien? SinhVien { get; set; }

        [Required]
        public int MonHocId { get; set; }

        [ForeignKey("MonHocId")]
        public MonHoc? MonHoc { get; set; }

        [Required]
        [Range(0, 10, ErrorMessage = "Điểm số phải từ 0 đến 10")]
        public double DiemSo { get; set; }
    }
}