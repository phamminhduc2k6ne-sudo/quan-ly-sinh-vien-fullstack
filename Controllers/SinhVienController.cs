using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLySinhVien.Models;

namespace QuanLySinhVien.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SinhVienController : ControllerBase
    {
        private readonly AppDbContext _context;

        public SinhVienController(AppDbContext context)
        {
            _context = context;
        }

        // 1. LẤY DANH SÁCH TẤT CẢ_SINH VIÊN (READ)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<SinhVien>>> GetSinhViens()
        {
            return await _context.SinhViens.ToListAsync();
        }

        // 2. LẤY THÔNG TIN 1 SÍNH VIÊN THEO ID (READ DETAILED)
        [HttpGet("{id}")]
        public async Task<ActionResult<SinhVien>> GetSinhVien(int id)
        {
            var sinhVien = await _context.SinhViens.FindAsync(id);
            if (sinhVien == null) return NotFound(new { message = "Không tìm thấy sinh viên" });
            return sinhVien;
        }

        // 3. THÊM MỚI SINH VIÊN (CREATE)
        [HttpPost]
        public async Task<ActionResult<SinhVien>> PostSinhVien(SinhVien sinhVien)
        {
            _context.SinhViens.Add(sinhVien);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetSinhVien), new { id = sinhVien.Id }, sinhVien);
        }

        // 4. CẬP NHẬT THÔNG TIN SINH VIÊN (UPDATE)
        [HttpPut("{id}")]
        public async Task<IActionResult> PutSinhVien(int id, SinhVien sinhVien)
        {
            if (id != sinhVien.Id) return BadRequest(new { message = "ID không trùng khớp" });

            _context.Entry(sinhVien).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.SinhViens.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return Ok(new { message = "Cập nhật sinh viên thành công" });
        }

        // 5. XÓA SINH VIÊN (DELETE)
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSinhVien(int id)
        {
            var sinhVien = await _context.SinhViens.FindAsync(id);
            if (sinhVien == null) return NotFound(new { message = "Không tìm thấy sinh viên" });

            _context.SinhViens.Remove(sinhVien);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa sinh viên thành công" });
        }
    }
}