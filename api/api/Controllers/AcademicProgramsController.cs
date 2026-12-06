using api.Data;
using api.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion.Internal;

namespace api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AcademicProgramsController : ControllerBase
    {
        private readonly SocContext _context;
        private readonly ILogger<AcademicProgramsController> _logger;
        public AcademicProgramsController(SocContext context, ILogger<AcademicProgramsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        [HttpGet("GetAllPrograms")]
        public async Task<ActionResult<List<AcademicProgram>>> GetAcademicPrograms()
        {
            var programs = await _context.AcademicPrograms.ToListAsync();

            return Ok(programs);
        }

        [HttpGet("GetProgram/{id:int}")]
        public async Task<ActionResult<AcademicProgram>> GetProgram([FromRoute] int id)
        {
            var program = await _context.AcademicPrograms.FindAsync(id);
            if (program == null)
            {
                return NotFound();
            }

            return Ok(program);
        }

        [HttpPost("AddProgram")]
        public async Task<ActionResult<AcademicProgram>> AddProgram([FromBody] AcademicProgram program)
        {
            if (program == null)
            {
                return BadRequest("Invalid request body.");
            }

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

            try
            {
                _context.AcademicPrograms.Add(program);
                await _context.SaveChangesAsync();


                return CreatedAtAction(nameof(GetProgram), new { id = program.ProgramID }, program);
            }
            catch (DbUpdateException e)
            {
                _logger.LogError(e, "Error adding academic program.");

                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    "An error occurred while adding the academic program."
                );
            }
        }

        [HttpPut("EditProgram/{id:int}")]
        public async Task<IActionResult> EditProgram([FromRoute] int id, [FromBody] AcademicProgram updatedProgram)
        {
            if (updatedProgram == null)
            {
                return BadRequest("Invalid request body.");
            }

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

            try
            {
                program.ProgramName = updatedProgram.ProgramName;

                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (DbUpdateConcurrencyException e)
            {
                _logger.LogWarning(
                    e,
                    "Academic program {ProgramID} was modified or deleted during an update.",
                    id
                );

                return Conflict("The academic program was modified by another request.");
            }
            catch (DbUpdateException e)
            {
                _logger.LogError(e, "Error updating academic program {ProgramID}.", id);

                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    "An error occurred while updating the academic program."
                );
            }
        }

        [HttpDelete("DeleteProgram/{id:int}")]
        public async Task<IActionResult> DeleteProgram([FromRoute] int id)
        {
            var program = await _context.AcademicPrograms.FindAsync(id);
            if (program == null)
            {
                return NotFound("Academic program not found.");
            }

            try
            {
                _context.AcademicPrograms.Remove(program);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (DbUpdateException ex)
            {
                _logger.LogWarning(
                    ex,
                    "Unable to delete academic program {ProgramID}.",
                    id
                );

                return Conflict(
                    "This academic program cannot be deleted because it is being used by one or more users."
                );
            }
        }

    }
}
