using System.Collections.Generic;

namespace SecurHR.Core.DTOs.Responses
{
     public class PagedResultDto<T> where T : class
     {
          public int Page { get; set; }
          public int PageSize { get; set; }
          public int TotalCount { get; set; }
          public int TotalPages { get; set; }
          public IEnumerable<T> Items { get; set; }

          public bool HasPreviousPage => Page > 1;
          public bool HasNextPage => Page < TotalPages;
     }
}