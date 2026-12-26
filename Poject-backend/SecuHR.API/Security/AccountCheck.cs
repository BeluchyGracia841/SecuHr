using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using SecurHR.Data;

namespace SecurHR.API.Security
{
     public static class AccountCheck
     {
          /// <summary>Le compte du jeton existe, est actif, et garde le même rôle et la même branche.</summary>
          public static async Task<bool> IsCurrentAsync(SecurHRDbContext db, ClaimsPrincipal principal)
          {
               var username = principal.Identity?.Name;
               var account = await (from u in db.UserDbs.AsNoTracking()
                                    join i in db.UserInvitations.AsNoTracking() on u.CodeInvint equals i.CodeInvint
                                    where u.Username == username
                                    select new { i.UserRole, i.UserStatus, i.BranchId }).FirstOrDefaultAsync();
               return account != null && account.UserStatus == "actif" &&
                      principal.IsInRole(account.UserRole) &&
                      principal.FindFirstValue("BranchId") == (account.BranchId?.ToString() ?? "");
          }
     }
}
