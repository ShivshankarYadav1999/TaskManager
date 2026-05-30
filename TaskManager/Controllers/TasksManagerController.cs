using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using TaskManager.Data;
using TaskManager.Models;
using TaskManager.Models.DTOs;

namespace TaskManager.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class TasksManagerController : ControllerBase
    {
        private readonly TaskManagerDBContext _context;

        public TasksManagerController(TaskManagerDBContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TaskDTO>>> GetTasks()
        {
            // Implementation for retrieving tasks
            var tasks = await _context.Tasks.Select(t => new TaskDTO
            {
                Id = t.Id,
                Title = t.Title,
                Description = t.Description,
                IsCompleted = t.IsCompleted,
                CreatedAt = t.CreatedAt,
                CompletedAt = t.CompletedAt,
                DueDate = t.DueDate,
            }).ToListAsync();

            if (tasks == null || !tasks.Any())
            {
                return BadRequest("No tasks found");
            }
                
           return Ok(tasks);

        }

        [HttpGet("id")]
        public async Task<ActionResult<TaskDTO>> GetTask(int id)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null)
            {
                return NotFound();
            }

            TaskDTO taskDTO = new TaskDTO
            {
                Id = task.Id,
                Title = task.Title,
                Description = task.Description,
                IsCompleted = task.IsCompleted,
                CreatedAt = task.CreatedAt,
                CompletedAt = task.CompletedAt,
                DueDate = task.DueDate
            };

            return Ok(new JsonResult(taskDTO));
        }

        [HttpPost]
        public async Task<ActionResult<TaskDTO>> CreateTask(CreateTaskDTO dto)
        {
            int createdById = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
            string createdByName = User.FindFirst(ClaimTypes.Name)?.Value;

            var task = new TaskItem
            {
                Title = dto.Title,
                Description = dto.Description,
                DueDate = dto.DueDate,
                CreatedAt = DateTime.Now,
                IsCompleted = false,
                CreatedById = createdById,
                CreatedBy = createdByName
            };
            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();

            TaskDTO taskDTO = new TaskDTO
            {
                Id = task.Id,
                Title = task.Title,
                Description = task.Description,
                IsCompleted = task.IsCompleted,
                CreatedAt = task.CreatedAt,
                CompletedAt = task.CompletedAt,
                DueDate = task.DueDate
            };

            return CreatedAtAction(nameof(GetTask), new { id = task.Id }, taskDTO);
        }

        [HttpPut("id")]
        public async Task<IActionResult> UpdateTask(int id, UpdateTaskDTO dto)
        {
            var task = await _context.Tasks.FindAsync(id);
            if(task == null)
                return NotFound();

            if(!string.IsNullOrEmpty(dto.Title))
                task.Title = dto.Title;

            if(!string.IsNullOrEmpty(dto.Description))
                task.Description = dto.Description;

            task.IsCompleted = dto.IsCompleted;

            if(dto.DueDate != null)
                task.DueDate = dto.DueDate;

            task.CompletedAt = dto.IsCompleted ? dto.CompletedAt ?? DateTime.Now : null;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("id")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var task = await _context.Tasks.FindAsync(id);
            if(task == null)
            {
                return NotFound();
            }

            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
