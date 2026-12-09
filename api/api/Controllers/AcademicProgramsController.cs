using api.Data;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion.Internal;

namespace api.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class AcademicProgramsController : ControllerBase
    {
        private readonly SocContext _context;
        public AcademicProgramsController(SocContext context)
        {
            _context = context;
        }

        [AllowAnonymous]
        [HttpGet("GetAllPrograms")]
        public async Task<ActionResult<List<AcademicProgram>>> GetAcademicPrograms()
        {
            var programs = await _context.AcademicPrograms.ToListAsync();

            return Ok(programs);
        }

        [AllowAnonymous]
        [HttpGet("GetProgram/{id:int}")]
        public async Task<ActionResult<AcademicProgram>> GetProgram([FromRoute] int id)
        {
            var program = await _context.AcademicPrograms.FindAsync(id);
            if (program == null)
            {
                return NotFound("Academic program not found.");
            }

            return Ok(program);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("AddProgram")]
        public async Task<ActionResult<AcademicProgram>> AddProgram([FromBody] AcademicProgram program)
        {
            if (string.IsNullOrWhiteSpace(program.ProgramName))
            {
                return BadRequest("Program name is required.");
            }

            bool exists = await _context.AcademicPrograms
                .AnyAsync(p => p.ProgramName == program.ProgramName);

            if (exists)
            {
                return Conflict("This academic program already exists.");
            }

                _context.AcademicPrograms.Add(program);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetProgram), new { id = program.ProgramID }, program);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("EditProgram/{id:int}")]
        public async Task<IActionResult> EditProgram([FromRoute] int id, [FromBody] AcademicProgram updatedProgram)
        {
            if (string.IsNullOrWhiteSpace(updatedProgram.ProgramName))
            {
                return BadRequest("Program name is required.");
            }

            var program = await _context.AcademicPrograms.FindAsync(id);

            if (program == null)
            {
                return NotFound("Academic program not found.");
            }
            
            bool exists = await _context.AcademicPrograms
                .AnyAsync(p => p.ProgramName == updatedProgram.ProgramName && p.ProgramID != id);

            if (exists)
            {
                return Conflict("This academic program already exists.");
            }

                program.ProgramName = updatedProgram.ProgramName;

                await _context.SaveChangesAsync();

                return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("DeleteProgram/{id:int}")]
        public async Task<IActionResult> DeleteProgram([FromRoute] int id)
        {
            var program = await _context.AcademicPrograms.FindAsync(id);
            if (program == null)
            {
                return NotFound("Academic program not found.");
            }

            bool isAssigned = await _context.Users
                .AnyAsync(u => u.PreferredProgramID == id);

            if (isAssigned)
            {
                return Conflict(
                    "This academic program cannot be deleted because it is assigned to one or more users."
                );
            }

            _context.AcademicPrograms.Remove(program);
                await _context.SaveChangesAsync();

                return NoContent();
        }

    }
}
