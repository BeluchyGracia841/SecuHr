using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class EquipmentResponseDto
     {
          public string EqSerie { get; set; }
          public string EqMark { get; set; }
          public string EqModel { get; set; }
          public string EqType { get; set; }
          public string EqRef { get; set; }
          public string EqCondition { get; set; }
          public string EqStatus { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}