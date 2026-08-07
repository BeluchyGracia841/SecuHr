using System;

namespace SecurHR.Core.DTOs.Responses
{
     public class ScheduleResponseDto
     {
          public string SchedName { get; set; }
          public string SchedAbrev { get; set; }
          public string SchedDescrip { get; set; }
          public int StartDayInitial { get; set; }
          public TimeSpan SchedStartTime { get; set; }
          public int EndDayInitial { get; set; }
          public TimeSpan SchedEndTime { get; set; }
          public string OvertimeStatus { get; set; }
          public string OvertimeMethod { get; set; }
          public int OvertimeStartHour { get; set; }
          public int? BranchId { get; set; }
          public DateTime CreatedAt { get; set; }
          public DateTime UpdatedAt { get; set; }
     }
}