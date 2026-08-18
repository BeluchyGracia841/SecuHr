using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateMessageDto
     {
          [Required(ErrorMessage = "Le destinataire est requis")]
          [StringLength(8)]
          public string RecipientUsername { get; set; }

          [Required(ErrorMessage = "Le sujet est requis")]
          [StringLength(150)]
          public string Subject { get; set; }

          [Required(ErrorMessage = "Le message ne peut pas être vide")]
          public string Body { get; set; }
     }

     public class CreateAnnouncementDto
     {
          [Required(ErrorMessage = "Le titre est requis")]
          [StringLength(150)]
          public string Title { get; set; }

          [Required(ErrorMessage = "Le contenu est requis")]
          public string Body { get; set; }

          // null = annonce globale, visible par toutes les branches
          public int? BranchId { get; set; }
     }

     public class UpdateAnnouncementDto
     {
          [StringLength(150)]
          public string? Title { get; set; }

          public string? Body { get; set; }

          public int? BranchId { get; set; }

          public bool? IsActive { get; set; }
     }
}
