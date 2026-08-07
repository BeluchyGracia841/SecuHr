using System.ComponentModel.DataAnnotations;

namespace SecurHR.Core.DTOs.Requests
{
     public class UpdateFormulaDto
     {
          public int FormCode { get; set; }

          public string Parameter { get; set; }
          public decimal? ParamValue1 { get; set; }
          public decimal? ParamValue2 { get; set; }
          public decimal? AppPercent { get; set; }
          public decimal? AppValue { get; set; }
     }
}