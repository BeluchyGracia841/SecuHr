using System;
using System.Security.Cryptography;
using System.Text;

namespace SecurHR.Core.Security
{
     /// <summary>
     /// Hachage des mots de passe, en un seul endroit.
     ///
     /// Le projet utilisait un SHA-256 simple, sans sel : deux comptes ayant le
     /// même mot de passe avaient la même empreinte, et SHA-256 est conçu pour
     /// être rapide, donc une carte graphique en essaie des milliards par
     /// seconde. Une fuite de la table user_db aurait rendu tous les mots de
     /// passe courants lisibles par simple table arc-en-ciel.
     ///
     /// On passe à PBKDF2-HMAC-SHA256 : un sel aléatoire par mot de passe, et
     /// un grand nombre d'itérations pour rendre chaque essai coûteux.
     ///
     /// Les empreintes existantes restent acceptées : <see cref="Verifier"/>
     /// signale qu'elles sont périmées, et l'appelant les remplace à la volée
     /// à la connexion suivante. Personne n'a de mot de passe à changer.
     /// </summary>
     public static class PasswordHash
     {
          // Le prefixe sert a reconnaitre le format : tout ce qui ne commence
          // pas par la est une ancienne empreinte SHA-256.
          private const string Prefixe = "$pbkdf2-sha256$";

          // Recommandation OWASP (Password Storage Cheat Sheet) pour
          // PBKDF2-HMAC-SHA256. Le nombre est stocke dans l'empreinte :
          // l'augmenter plus tard ne casse pas les comptes existants, ils
          // seront simplement rehaches a leur prochaine connexion.
          private const int Iterations = 600_000;

          private const int TailleSel = 16;   // 128 bits
          private const int TailleCle = 32;   // 256 bits

          /// <summary>
          /// Produit l'empreinte a stocker. Deux appels avec le meme mot de
          /// passe donnent deux resultats differents : c'est le sel.
          /// </summary>
          public static string Creer(string password)
          {
               if (string.IsNullOrEmpty(password))
                    throw new ArgumentException("Le mot de passe est vide.", nameof(password));

               var sel = RandomNumberGenerator.GetBytes(TailleSel);
               var cle = Rfc2898DeriveBytes.Pbkdf2(
                   Encoding.UTF8.GetBytes(password), sel, Iterations,
                   HashAlgorithmName.SHA256, TailleCle);

               return $"{Prefixe}{Iterations}${Convert.ToBase64String(sel)}${Convert.ToBase64String(cle)}";
          }

          /// <summary>
          /// Verifie un mot de passe contre l'empreinte stockee.
          /// </summary>
          /// <param name="aRehacher">
          /// Vrai quand le mot de passe est bon mais que l'empreinte est
          /// perimee : ancien format, ou trop peu d'iterations. L'appelant doit
          /// alors enregistrer <see cref="Creer"/> a la place. C'est le seul
          /// moment ou le mot de passe en clair est disponible.
          /// </param>
          public static bool Verifier(string password, string? empreinte, out bool aRehacher)
          {
               aRehacher = false;

               if (string.IsNullOrEmpty(password) || string.IsNullOrWhiteSpace(empreinte))
                    return false;

               if (!empreinte.StartsWith(Prefixe, StringComparison.Ordinal))
                    return VerifierAncienFormat(password, empreinte, out aRehacher);

               // $pbkdf2-sha256$<iterations>$<sel>$<cle>
               var parties = empreinte.Substring(Prefixe.Length).Split('$');
               if (parties.Length != 3)
                    return false;

               if (!int.TryParse(parties[0], out var iterations) || iterations <= 0)
                    return false;

               byte[] sel, cleAttendue;
               try
               {
                    sel = Convert.FromBase64String(parties[1]);
                    cleAttendue = Convert.FromBase64String(parties[2]);
               }
               catch (FormatException)
               {
                    // Empreinte abimee en base : on refuse, on ne devine pas.
                    return false;
               }

               var cle = Rfc2898DeriveBytes.Pbkdf2(
                   Encoding.UTF8.GetBytes(password), sel, iterations,
                   HashAlgorithmName.SHA256, cleAttendue.Length);

               // Comparaison a temps constant : comparer octet par octet avec
               // un arret au premier different laisse mesurer combien on en a
               // devine.
               if (!CryptographicOperations.FixedTimeEquals(cle, cleAttendue))
                    return false;

               // Le cout a ete releve depuis que ce compte a ete hache.
               aRehacher = iterations < Iterations;
               return true;
          }

          /// <summary>
          /// SHA-256 nu, en base64 : le format d'avant. Accepte uniquement pour
          /// laisser les comptes existants se connecter une derniere fois sous
          /// l'ancienne empreinte, qui est alors remplacee.
          /// </summary>
          private static bool VerifierAncienFormat(string password, string empreinte, out bool aRehacher)
          {
               aRehacher = false;

               byte[] attendu;
               try
               {
                    attendu = Convert.FromBase64String(empreinte);
               }
               catch (FormatException)
               {
                    return false;
               }

               var calcule = SHA256.HashData(Encoding.UTF8.GetBytes(password));

               if (!CryptographicOperations.FixedTimeEquals(calcule, attendu))
                    return false;

               aRehacher = true;
               return true;
          }
     }
}
