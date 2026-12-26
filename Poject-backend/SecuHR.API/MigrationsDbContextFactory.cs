using System;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;
using SecurHR.Data;

namespace SecurHR.API
{
     /// <summary>
     /// Contexte des outils EF (dotnet ef, et le programme "migrer" de l'image Docker).
     /// Sans lui, EF démarre toute l'API pour obtenir le contexte : pendant la construction
     /// de l'image il n'y a ni base ni secret, et la construction échoue.
     /// </summary>
     public class MigrationsDbContextFactory : IDesignTimeDbContextFactory<SecurHRDbContext>
     {
          public SecurHRDbContext CreateDbContext(string[] args)
          {
               var configuration = new ConfigurationBuilder()
                    .SetBasePath(System.IO.Directory.GetCurrentDirectory())
                    .AddJsonFile("appsettings.json", optional: true)
                    .AddJsonFile("appsettings.Development.json", optional: true)
                    .AddEnvironmentVariables()
                    .Build();

               // Pas de chaîne : EF peut quand même lire le modèle et préparer les migrations.
               // Les appliquer échouera alors, faute de serveur.
               var connection = configuration.GetConnectionString("DefaultConnection");
               var options = new DbContextOptionsBuilder<SecurHRDbContext>();
               Action<Microsoft.EntityFrameworkCore.Infrastructure.SqlServerDbContextOptionsBuilder> sql =
                    // Une base gratuite en pause met jusqu'à une minute à se réveiller.
                    o => o.EnableRetryOnFailure(8, TimeSpan.FromSeconds(15), null).CommandTimeout(180);
               if (string.IsNullOrWhiteSpace(connection)) options.UseSqlServer(sql);
               else options.UseSqlServer(connection, sql);
               return new SecurHRDbContext(options.Options);
          }
     }
}
