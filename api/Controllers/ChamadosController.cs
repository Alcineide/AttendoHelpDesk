using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using api.Data;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ChamadosController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ChamadosController(AppDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier);
            return claim != null ? int.Parse(claim.Value) : 0;
        }

        private string GetUserRole()
        {
            var claim = User.FindFirst(ClaimTypes.Role);
            return claim?.Value ?? "Aluno";
        }

        [HttpGet]
        public async Task<IActionResult> Listar([FromQuery] string? categoria, [FromQuery] string? status)
        {
            int userId = GetUserId();
            string userRole = GetUserRole();

            var query = _context.Chamados
                .Include(c => c.UsuarioSolicitante)
                .Include(c => c.TecnicoResponsavel)
                .AsQueryable();

            // Filtro por Perfil de Usuário
            if (userRole == "Aluno" || userRole == "Professor")
            {
                // Usuário comum só vê seus próprios chamados
                query = query.Where(c => c.UsuarioSolicitanteId == userId);
            }
            else if (userRole == "Atendente")
            {
                // Técnicos vêm todos os chamados
                // Opcional: filtrar chamados atribuídos a ele ou sem técnico
            }

            // Filtros de busca
            if (!string.IsNullOrEmpty(categoria))
            {
                query = query.Where(c => c.Categoria.Equals(categoria, StringComparison.OrdinalIgnoreCase));
            }

            if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(c => c.Status.Equals(status, StringComparison.OrdinalIgnoreCase));
            }

            var chamados = await query
                .OrderByDescending(c => c.DataAbertura)
                .ToListAsync();

            return Ok(chamados);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> ObterPorId(int id)
        {
            int userId = GetUserId();
            string userRole = GetUserRole();

            var chamado = await _context.Chamados
                .Include(c => c.UsuarioSolicitante)
                .Include(c => c.TecnicoResponsavel)
                .Include(c => c.Historicos)
                    .ThenInclude(h => h.Usuario)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (chamado == null)
            {
                return NotFound("Chamado não encontrado.");
            }

            // Restrição de acesso
            if ((userRole == "Aluno" || userRole == "Professor") && chamado.UsuarioSolicitanteId != userId)
            {
                return Forbid();
            }

            // Ordena o histórico de forma cronológica antes de retornar
            chamado.Historicos = chamado.Historicos.OrderBy(h => h.DataCad).ToList();

            return Ok(chamado);
        }

        [HttpPost]
        public async Task<IActionResult> Criar([FromBody] CriarChamadoDto dto)
        {
            int userId = GetUserId();

            if (string.IsNullOrWhiteSpace(dto.Assunto) || string.IsNullOrWhiteSpace(dto.Descricao))
            {
                return BadRequest("Assunto e Descrição são obrigatórios.");
            }

            var chamado = new Chamado
            {
                UsuarioSolicitanteId = userId,
                Categoria = dto.Categoria, // TI, Manutencao
                Assunto = dto.Assunto,
                Descricao = dto.Descricao,
                Prioridade = dto.Prioridade, // Baixa, Media, Alta
                Status = "Aberto",
                DataAbertura = DateTime.UtcNow
            };

            _context.Chamados.Add(chamado);
            await _context.SaveChangesAsync();

            // Salva um histórico inicial
            var historicoInicial = new HistoricoChamado
            {
                ChamadoId = chamado.Id,
                Mensagem = $"Chamado aberto: {dto.Descricao}",
                UsuarioId = userId,
                DataCad = DateTime.UtcNow
            };
            _context.HistoricoChamados.Add(historicoInicial);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(ObterPorId), new { id = chamado.Id }, chamado);
        }

        [HttpPost("{id}/historico")]
        public async Task<IActionResult> AdicionarHistorico(int id, [FromBody] AdicionarHistoricoDto dto)
        {
            int userId = GetUserId();
            string userRole = GetUserRole();

            var chamado = await _context.Chamados.FindAsync(id);
            if (chamado == null)
            {
                return NotFound("Chamado não encontrado.");
            }

            // Restrição de acesso
            if ((userRole == "Aluno" || userRole == "Professor") && chamado.UsuarioSolicitanteId != userId)
            {
                return Forbid();
            }

            if (string.IsNullOrWhiteSpace(dto.Mensagem))
            {
                return BadRequest("Mensagem de resposta não pode estar vazia.");
            }

            var historico = new HistoricoChamado
            {
                ChamadoId = id,
                Mensagem = dto.Mensagem,
                UsuarioId = userId,
                NomeArquivo = dto.NomeArquivo,
                Extensao = dto.Extensao,
                ArquivoBase64 = dto.ArquivoBase64,
                DataCad = DateTime.UtcNow
            };

            _context.HistoricoChamados.Add(historico);

            // Atualiza automaticamente o status do chamado dependendo de quem respondeu
            if (userRole == "Atendente" || userRole == "Admin")
            {
                chamado.Status = "Respondido(Técnico)";
            }
            else
            {
                chamado.Status = "Respondido(Solicitante)";
            }

            _context.Entry(chamado).State = EntityState.Modified;
            await _context.SaveChangesAsync();

            // Retorna o histórico com os dados do usuário incluídos
            var historicoRetorno = await _context.HistoricoChamados
                .Include(h => h.Usuario)
                .FirstOrDefaultAsync(h => h.Id == historico.Id);

            return Ok(historicoRetorno);
        }

        [HttpPut("{id}/status")]
        public async Task<IActionResult> AtualizarStatus(int id, [FromBody] AtualizarStatusDto dto)
        {
            string userRole = GetUserRole();
            int userId = GetUserId();

            if (userRole != "Atendente" && userRole != "Admin")
            {
                return Forbid("Apenas atendentes e administradores podem atualizar o status de chamados.");
            }

            var chamado = await _context.Chamados.FindAsync(id);
            if (chamado == null)
            {
                return NotFound("Chamado não encontrado.");
            }

            string statusAntigo = chamado.Status;
            chamado.Status = dto.Status;

            if (dto.Status.Equals("Concluido", StringComparison.OrdinalIgnoreCase))
            {
                chamado.DataFechamento = DateTime.UtcNow;
            }

            if (dto.AtribuirParaMim)
            {
                chamado.TecnicoResponsavelId = userId;
            }
            else if (dto.TecnicoResponsavelId.HasValue)
            {
                chamado.TecnicoResponsavelId = dto.TecnicoResponsavelId.Value;
            }

            _context.Entry(chamado).State = EntityState.Modified;

            // Registra a alteração no histórico
            var msgHistorico = $"Status alterado de '{statusAntigo}' para '{dto.Status}'";
            if (dto.AtribuirParaMim)
            {
                msgHistorico += $". Técnico atribuído: {User.Identity?.Name}";
            }
            
            var historico = new HistoricoChamado
            {
                ChamadoId = id,
                Mensagem = msgHistorico,
                UsuarioId = userId,
                DataCad = DateTime.UtcNow
            };
            _context.HistoricoChamados.Add(historico);

            await _context.SaveChangesAsync();

            return Ok(chamado);
        }
    }

    public class CriarChamadoDto
    {
        public string Categoria { get; set; } = "TI";
        public string Assunto { get; set; } = string.Empty;
        public string Descricao { get; set; } = string.Empty;
        public string Prioridade { get; set; } = "Media";
    }

    public class AdicionarHistoricoDto
    {
        public string Mensagem { get; set; } = string.Empty;
        public string? NomeArquivo { get; set; }
        public string? Extensao { get; set; }
        public string? ArquivoBase64 { get; set; }
    }

    public class AtualizarStatusDto
    {
        public string Status { get; set; } = string.Empty;
        public bool AtribuirParaMim { get; set; }
        public int? TecnicoResponsavelId { get; set; }
    }
}
