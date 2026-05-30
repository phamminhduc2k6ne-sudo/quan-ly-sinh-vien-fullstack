using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLySinhVien.Models;

namespace QuanLySinhVien.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DiemController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DiemController(AppDbContext context)
        {
            _context = context;
        }

        // 1. LẤY DANH SÁCH ĐIỂM (Kèm thông tin Sinh viên & Môn học)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Diem>>> GetDiems()
        {
            return await _context.Diems
                .Include(d => d.SinhVien)
                .Include(d => d.MonHoc)
                .ToListAsync();
        }

        // 2. THÊM ĐIỂM MỚI
        [HttpPost]
        public async Task<ActionResult<Diem>> PostDiem(Diem diem)
        {
            _context.Diems.Add(diem);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Thêm điểm thành công" });
        }

        // 3. CẬP NHẬT ĐIỂM
        [HttpPut("{id}")]
        public async Task<IActionResult> PutDiem(int id, Diem diem)
        {
            if (id != diem.Id) return BadRequest();

            _context.Entry(diem).State = EntityState.Modified;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật điểm thành công" });
        }

        // 4. XÓA ĐIỂM
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDiem(int id)
        {
            var diem = await _context.Diems.FindAsync(id);
            if (diem == null) return NotFound();

            _context.Diems.Remove(diem);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa điểm thành công" });
        }
    }
}