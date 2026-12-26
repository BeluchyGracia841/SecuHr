using SecurHR.Core.Security;

namespace SecurHR.API.Security
{
     public class CurrentUser : ICurrentUser
     {
          /// <summary>Branche choisie par le super_admin (« Connecte » dans la liste des branches).</summary>
          public const string BranchHeader = "X-Branch-Id";

          private readonly IHttpContextAccessor _accessor;

          public CurrentUser(IHttpContextAccessor accessor) => _accessor = accessor;

          private HttpContext? Http => _accessor.HttpContext;
          private bool SignedIn => Http?.User.Identity?.IsAuthenticated == true;
          private bool IsSuperAdmin => Http?.User.IsInRole(AccessRoles.SuperAdmin) == true;

          private int? ChosenBranch =>
               int.TryParse(Http?.Request.Headers[BranchHeader].ToString(), out var id) ? id : null;

          public string Username => Http?.User.Identity?.Name ?? "";

          public string IpAddress => Http?.Connection.RemoteIpAddress?.ToString() ?? "";
          public string UserAgent => Http?.Request.Headers.UserAgent.ToString() ?? "";

          public bool IsRestricted => SignedIn && (!IsSuperAdmin || ChosenBranch != null);

          public int? BranchId => IsSuperAdmin
               ? ChosenBranch
               : int.TryParse(Http?.User.FindFirst("BranchId")?.Value, out var id) ? id : null;
     }
}
