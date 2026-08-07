using System;
using System.Collections.Generic;

namespace SecurHR.Core.DTOs.Responses
{
     public class DeductibleResponseDto
     {
          public int DeductCode { get; set; }
          public string DeductName { get; set; }
          public string DeductAbrev { get; set; }
          public string DeductType { get; set; }
          public string DeductBearer { get; set; }
          public string DeductComment { get; set; }
          public string AppParameter { get; set; }
          public int? BranchId { get; set; }
          public List<FormulaResponseDto> Formulas { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}