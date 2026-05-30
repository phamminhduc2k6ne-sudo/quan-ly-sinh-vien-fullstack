using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLySinhVien.Models;

namespace QuanLySinhVien.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MonHocController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MonHocController(AppDbContext context)
        {
            _context = context;
        }

        // 1. LẤY DANH SÁCH MÔN HỌC (READ)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<MonHoc>>> GetMonHocs()
        {
            return await _context.MonHocs.ToListAsync();
        }

        // 2. LẤY THÔNG TIN 1 MÔN HỌC THEO ID
        [HttpGet("{id}")]
        public async Task<ActionResult<MonHoc>> GetMonHoc(int id)
        {
            var monHoc = await _context.MonHocs.FindAsync(id);
            if (monHoc == null) return NotFound(new { message = "Không tìm thấy môn học" });
            return monHoc;
        }

        // 3. THÊM MỚI MÔN HỌC (CREATE)
        [HttpPost]
        public async Task<ActionResult<MonHoc>> PostMonHoc(MonHoc monHoc)
        {
            _context.MonHocs.Add(monHoc);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetMonHoc), new { id = monHoc.Id }, monHoc);
        }

        // 4. CẬP NHẬT MÔN HỌC (UPDATE)
        [HttpPut("{id}")]
        public async Task<IActionResult> PutMonHoc(int id, MonHoc monHoc)
        {
            if (id != monHoc.Id) return BadRequest(new { message = "ID không trùng khớp" });

            _context.Entry(monHoc).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.MonHocs.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return Ok(new { message = "Cập nhật môn học thành công" });
        }

        // 5. XÓA MÔN HỌC (DELETE)
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteMonHoc(int id)
        {
            var monHoc = await _context.MonHocs.FindAsync(id);
            if (monHoc == null) return NotFound(new { message = "Không tìm thấy môn học" });

            _context.MonHocs.Remove(monHoc);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa môn học thành công" });
        }
    }
}