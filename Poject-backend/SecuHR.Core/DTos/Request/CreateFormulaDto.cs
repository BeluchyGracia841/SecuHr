using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class CreateFormulaDto
     {
          public int? DeductCode { get; set; }

          [Required(ErrorMessage = "Le paramètre est requis")]
          public string Parameter { get; set; } // "inférieur ou égal à", "supérieur ou égal à", "compris entre", "tout"

          [Required(ErrorMessage = "La valeur 1 est requise")]
          public decimal ParamValue1 { get; set; }

          public decimal? ParamValue2 { get; set; }

          public decimal? AppPercent { get; set; }

          public decimal? AppValue { get; set; }
     }
}