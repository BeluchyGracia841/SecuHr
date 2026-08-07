using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class FormulaResponseDto
     {
          public int FormCode { get; set; }
          public int DeductCode { get; set; }
          public string Parameter { get; set; }
          public decimal ParamValue1 { get; set; }
          public decimal? ParamValue2 { get; set; }
          public decimal? AppPercent { get; set; }
          public decimal? AppValue { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}