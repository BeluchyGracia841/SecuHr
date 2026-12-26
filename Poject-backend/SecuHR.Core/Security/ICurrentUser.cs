namespace SecurHR.Core.Security
{
     /// <summary>
     /// Qui fait la requête, et à quelle branche il est limité. Le super_admin
     /// voit tout ; les autres ne voient que leur branche.
     /// </summary>
     public interface ICurrentUser
     {
          string Username { get; }
          string IpAddress { get; }
          string UserAgent { get; }
          bool IsRestricted { get; }
          int? BranchId { get; }
     }
}
