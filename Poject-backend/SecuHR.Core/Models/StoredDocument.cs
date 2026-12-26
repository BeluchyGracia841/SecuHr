using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecurHR.Core.Models
{
     /// <summary>
     /// Fichier importé dans l'application. Le contenu est dans la base et non sur
     /// le disque : celui d'un conteneur est effacé à chaque redéploiement.
     /// </summary>
     [Table("stored_document")]
     public class StoredDocument : BaseEntity
     {
          [Key]
          public int DocId { get; set; }

          [StringLength(150)]
          public string DocName { get; set; } = "";

          /// <summary>Extension avec le point. Seul le nom peut être modifié.</summary>
          [StringLength(10)]
          public string DocExtension { get; set; } = "";

          [StringLength(100)]
          public string ContentType { get; set; } = "application/octet-stream";

          public long SizeBytes { get; set; }

          public byte[] Content { get; set; } = [];

          [StringLength(8)]
          public string UploadedBy { get; set; } = "";

          public int? BranchId { get; set; }
     }
}
