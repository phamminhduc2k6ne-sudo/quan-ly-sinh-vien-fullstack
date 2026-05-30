using Microsoft.EntityFrameworkCore;

namespace QuanLySinhVien.Models
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<SinhVien> SinhViens { get; set; }
        public DbSet<MonHoc> MonHocs { get; set; }
        // THÊM DÒNG NÀY ĐỂ TẠO BẢNG ĐIỂM
        public DbSet<Diem> Diems { get; set; } 
    }
}