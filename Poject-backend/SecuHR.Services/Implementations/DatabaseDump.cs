using System.Data;
using System.Data.Common;
using System.Globalization;
using System.IO.Compression;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using SecurHR.Data;

namespace SecurHR.Services.Implementations
{
     /// <summary>
     /// Sauvegarde de la base en un script SQL, écrit et relu par l'application.
     /// BACKUP DATABASE écrit sur le disque du serveur SQL : utilisable avec Docker,
     /// où les deux conteneurs partagent un volume, mais pas avec une base hébergée.
     /// Le script est signé : seul un fichier produit par l'application se restaure.
     /// </summary>
     public static class DatabaseDump
     {
          private const string Header = "-- SecuHR sauvegarde, migration ";
          private const string SignatureLine = "-- Signature ";
          // La liste des sauvegardes et le registre d'audit survivent à une restauration.
          private static readonly string[] Excluded = ["backup_record", "audit_log"];

          private static List<string> Tables(SecurHRDbContext db) => db.Model.GetEntityTypes()
               .Select(t => t.GetTableName()).Where(t => t != null && !Excluded.Contains(t)).Select(t => t!)
               .Distinct().OrderBy(t => t).ToList();

          private static async Task<string> MigrationAsync(SecurHRDbContext db) =>
               (await db.Database.GetAppliedMigrationsAsync()).LastOrDefault() ?? "";

          public static async Task<byte[]> CreateAsync(SecurHRDbContext db, string key)
          {
               var sql = new StringBuilder();
               sql.Append(Header).Append(await MigrationAsync(db)).Append('\n');

               await db.Database.OpenConnectionAsync();
               try
               {
                    var connection = db.Database.GetDbConnection();
                    foreach (var table in Tables(db))
                    {
                         await using var command = connection.CreateCommand();
                         command.CommandText = $"SELECT * FROM [{table}]";
                         command.CommandTimeout = 120;
                         await using var reader = await command.ExecuteReaderAsync();

                         var schema = await reader.GetColumnSchemaAsync();
                         var columns = string.Join(",", schema.Select(c => $"[{c.ColumnName}]"));
                         var identity = schema.Any(c => c.IsAutoIncrement == true);
                         var batch = 0;

                         while (await reader.ReadAsync())
                         {
                              if (batch++ % 200 == 0)
                              {
                                   if (batch > 1) sql.Append("\nGO\n");
                                   if (identity) sql.Append($"SET IDENTITY_INSERT [{table}] ON;\n");
                                   sql.Append($"INSERT INTO [{table}] ({columns}) VALUES\n(");
                              }
                              else sql.Append(",\n(");

                              for (var i = 0; i < reader.FieldCount; i++)
                              {
                                   if (i > 0) sql.Append(',');
                                   Literal(sql, reader.GetValue(i));
                              }
                              sql.Append(')');
                         }
                         if (batch > 0) sql.Append("\nGO\n");
                    }
               }
               finally
               {
                    await db.Database.CloseConnectionAsync();
               }

               var body = sql.ToString();
               return Encoding.UTF8.GetBytes(body + SignatureLine + Sign(body, key) + "\n");
          }

          public static async Task RestoreAsync(SecurHRDbContext db, byte[] file, string key)
          {
               var text = Encoding.UTF8.GetString(file);
               var at = text.LastIndexOf(SignatureLine, StringComparison.Ordinal);
               if (at < 0 || !text.StartsWith(Header))
                    throw new InvalidOperationException("Ce fichier n'est pas une sauvegarde de l'application.");

               var body = text[..at];
               if (!CryptographicOperations.FixedTimeEquals(
                         Encoding.ASCII.GetBytes(text[(at + SignatureLine.Length)..].Trim()), Encoding.ASCII.GetBytes(Sign(body, key))))
                    throw new InvalidOperationException("Cette sauvegarde a été modifiée ou vient d'une autre installation.");

               var firstLine = body.IndexOf('\n');
               if (body[Header.Length..firstLine] != await MigrationAsync(db))
                    throw new InvalidOperationException("Cette sauvegarde vient d'une autre version de l'application.");

               // Tout ou rien : une erreur en cours de route laisse la base intacte.
               await db.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
               {
                    await using var transaction = await db.Database.BeginTransactionAsync();
                    var tables = Tables(db);
                    foreach (var t in tables) await RunAsync(db, $"ALTER TABLE [{t}] NOCHECK CONSTRAINT ALL");
                    foreach (var t in tables) await RunAsync(db, $"DELETE FROM [{t}]");
                    // Un littéral ne contient jamais de saut de ligne : GO seul sur sa
                    // ligne est donc toujours un séparateur.
                    foreach (var batch in body[(firstLine + 1)..].Split("\nGO\n", StringSplitOptions.RemoveEmptyEntries))
                    {
                         await RunAsync(db, batch);
                         if (batch.StartsWith("SET IDENTITY_INSERT ["))
                              await RunAsync(db, batch[..batch.IndexOf("ON;", StringComparison.Ordinal)] + "OFF;");
                    }
                    foreach (var t in tables) await RunAsync(db, $"ALTER TABLE [{t}] WITH CHECK CHECK CONSTRAINT ALL");
                    await transaction.CommitAsync();
               });
               db.ChangeTracker.Clear();
          }

          // Pas ExecuteSqlRaw : il lirait les accolades des données comme des paramètres.
          private static async Task RunAsync(SecurHRDbContext db, string sql)
          {
               await using var command = db.Database.GetDbConnection().CreateCommand();
               command.Transaction = db.Database.CurrentTransaction!.GetDbTransaction();
               command.CommandText = sql;
               command.CommandTimeout = 120;
               await command.ExecuteNonQueryAsync();
          }

          private static string Sign(string body, string key) =>
               Convert.ToHexString(HMACSHA256.HashData(Encoding.UTF8.GetBytes("sauvegarde:" + key), Encoding.UTF8.GetBytes(body)));

          private static void Literal(StringBuilder sql, object value)
          {
               var inv = CultureInfo.InvariantCulture;
               switch (value)
               {
                    case DBNull: sql.Append("NULL"); break;
                    case string s:
                         sql.Append("N'").Append(s.Replace("'", "''").Replace("\r", "'+NCHAR(13)+N'").Replace("\n", "'+NCHAR(10)+N'")).Append('\'');
                         break;
                    case bool b: sql.Append(b ? '1' : '0'); break;
                    case DateTime d: sql.Append('\'').Append(d.ToString("yyyy-MM-ddTHH:mm:ss.fffffff", inv)).Append('\''); break;
                    case TimeSpan t: sql.Append('\'').Append(t.ToString("c", inv)).Append('\''); break;
                    case byte[] bytes: sql.Append("0x").Append(Convert.ToHexString(bytes)); break;
                    case Guid g: sql.Append('\'').Append(g).Append('\''); break;
                    case IFormattable f: sql.Append(f.ToString(null, inv)); break;
                    default: throw new NotSupportedException($"Type non pris en charge dans une sauvegarde : {value.GetType()}");
               }
          }

          public static byte[] Compress(byte[] data)
          {
               using var output = new MemoryStream();
               using (var gzip = new GZipStream(output, CompressionLevel.Optimal)) gzip.Write(data);
               return output.ToArray();
          }

          public static byte[] Decompress(byte[] data)
          {
               using var gzip = new GZipStream(new MemoryStream(data), CompressionMode.Decompress);
               using var output = new MemoryStream();
               gzip.CopyTo(output);
               return output.ToArray();
          }
     }
}
