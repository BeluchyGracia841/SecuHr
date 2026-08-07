using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class FunctionResponseDto
     {
          public int FuncCode { get; set; }
          public string FuncName { get; set; }
          public string FuncDescrip { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}