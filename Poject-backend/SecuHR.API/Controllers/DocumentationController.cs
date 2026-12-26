using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.Models;
using SecurHR.Core.Security;
using SecurHR.Data;

namespace SecurHR.API.Controllers
{
     [Authorize(Roles = AccessRoles.DocumentationRead)]
     public class DocumentationController : BaseApiController
     {
          private const int MaxSize = 10 * 1024 * 1024;

          // Pas de html ni svg : ouverts depuis l'API, ils exécuteraient leur script.
          private static readonly Dictionary<string, string> Types = new(StringComparer.OrdinalIgnoreCase)
          {
               [".pdf"] = "application/pdf", [".txt"] = "text/plain", [".csv"] = "text/csv",
               [".png"] = "image/png", [".jpg"] = "image/jpeg", [".jpeg"] = "image/jpeg",
               [".doc"] = "application/msword", [".docx"] = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
               [".xls"] = "application/vnd.ms-excel", [".xlsx"] = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
               [".ppt"] = "application/vnd.ms-powerpoint", [".pptx"] = "application/vnd.openxmlformats-officedocument.presentationml.presentation"
          };

          private readonly SecurHRDbContext _db;

          public DocumentationController(SecurHRDbContext db) => _db = db;

          [HttpGet]
          public async Task<IActionResult> GetAll([FromQuery] string? search) => ApiResponse(await _db.StoredDocuments
               .Where(d => string.IsNullOrEmpty(search) || d.DocName.Contains(search))
               .OrderBy(d => d.DocName)
               .Select(d => new { d.DocId, d.DocName, d.DocExtension, d.SizeBytes, d.UploadedBy, d.CreatedAt })
               .ToListAsync());

          [HttpGet("{id:int}/download")]
          public async Task<IActionResult> Download(int id)
          {
               var doc = await _db.StoredDocuments.FirstOrDefaultAsync(d => d.DocId == id);
               return doc == null
                    ? ApiNotFound("Document non trouvé")
                    : File(doc.Content, doc.ContentType, doc.DocName + doc.DocExtension);
          }

          [HttpPost]
          [Authorize(Roles = AccessRoles.DocumentationImport)]
          [RequestSizeLimit(MaxSize + 64 * 1024)]
          public async Task<IActionResult> Import(IFormFile file)
          {
               if (file == null || file.Length == 0) return ApiBadRequest("Le fichier est vide");
               if (file.Length > MaxSize) return ApiBadRequest("Le fichier dépasse 10 Mo");

               var extension = Path.GetExtension(file.FileName);
               if (!Types.TryGetValue(extension, out var type))
                    return ApiBadRequest($"Type de fichier refusé. Acceptés : {string.Join(", ", Types.Keys)}");

               var name = Path.GetFileNameWithoutExtension(file.FileName).Trim();
               if (name.Length is 0 or > 150) return ApiBadRequest("Le nom doit avoir entre 1 et 150 caractères");
               if (await _db.StoredDocuments.AnyAsync(d => d.DocName == name && d.DocExtension == extension))
                    return ApiBadRequest("Un document porte déjà ce nom");

               using var content = new MemoryStream();
               await file.CopyToAsync(content);
               var doc = new StoredDocument
               {
                    DocName = name, DocExtension = extension.ToLowerInvariant(), ContentType = type, SizeBytes = file.Length,
                    Content = content.ToArray(), UploadedBy = User.Identity?.Name ?? ""
               };
               _db.StoredDocuments.Add(doc);
               await _db.SaveChangesAsync();
               return ApiCreated(new { doc.DocId, doc.DocName, doc.DocExtension }, "Document importé avec succès");
          }

          /// <summary>Change le nom ; l'extension reste celle du fichier.</summary>
          [HttpPut("{id:int}")]
          [Authorize(Roles = AccessRoles.DocumentationImport)]
          public async Task<IActionResult> Rename(int id, [FromBody] RenameDocumentDto dto)
          {
               var name = dto.Name.Trim();
               if (name.Length is 0 or > 150 || name.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0)
                    return ApiBadRequest("Nom invalide");

               var doc = await _db.StoredDocuments.FirstOrDefaultAsync(d => d.DocId == id);
               if (doc == null) return ApiNotFound("Document non trouvé");
               if (await _db.StoredDocuments.AnyAsync(d => d.DocId != id && d.DocName == name && d.DocExtension == doc.DocExtension))
                    return ApiBadRequest("Un document porte déjà ce nom");

               doc.DocName = name;
               await _db.SaveChangesAsync();
               return ApiResponse(true, "Document renommé avec succès");
          }
     }

     public class RenameDocumentDto
     {
          public string Name { get; set; } = "";
     }
}
