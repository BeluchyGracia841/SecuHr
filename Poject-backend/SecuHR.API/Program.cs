using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using SecuHR.Core.Interfaces.Services;
using SecuHR.Data;
using SecuHR.Services.Implementations;
//using SecuHR.Services.Mappings;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Data;
using SecurHR.Services.Implementations;
using SecurHR.Services.Mappings;
using System.Text;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// Render et les services du même genre imposent le port par la variable PORT.
if (Environment.GetEnvironmentVariable("PORT") is { Length: > 0 } port)
{
     builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

// ============================================
// 1. CONFIGURATION DE LA BASE DE DONNÉES
// ============================================
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

if (string.IsNullOrWhiteSpace(connectionString))
{
     throw new InvalidOperationException(
         "ConnectionStrings:DefaultConnection n'est pas définie. Renseignez-la dans " +
         "appsettings.Development.json en local, ou dans la variable d'environnement " +
         "ConnectionStrings__DefaultConnection sur le serveur.");
}

builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<SecurHR.Core.Security.ICurrentUser, SecurHR.API.Security.CurrentUser>();

builder.Services.AddDbContext<SecurHRDbContext>(options =>
    options.UseSqlServer(connectionString,
        sqlOptions =>
        {
             sqlOptions.EnableRetryOnFailure(
                 maxRetryCount: 5,
                 maxRetryDelay: TimeSpan.FromSeconds(30),
                 errorNumbersToAdd: null);
        }));

// ============================================
// 2. CONFIGURATION D'AUTOMAPPER
// ============================================
builder.Services.AddAutoMapper(typeof(MappingProfile));

// ============================================
// 3. INJECTION DES SERVICES
// ============================================

// Services d'authentification
builder.Services.AddScoped<IAuthenticationService, AuthenticationService>();
builder.Services.AddScoped<IEmailService, EmailService>();  // ← Maintenant IEmailService est dans Core

// Services de base
builder.Services.AddScoped<IBranchService, BranchService>();
builder.Services.AddScoped<IDepartmentService, DepartmentService>();
builder.Services.AddScoped<IFunctionService, FunctionService>();
builder.Services.AddScoped<IScheduleService, ScheduleService>();
builder.Services.AddScoped<IOvertimeService, OvertimeService>();
builder.Services.AddScoped<IBenefitService, BenefitService>();
builder.Services.AddScoped<ISalaryLoanService, SalaryLoanService>();
builder.Services.AddScoped<IDeductibleService, DeductibleService>();
builder.Services.AddScoped<IFormulaService, FormulaService>();
builder.Services.AddScoped<ILeaveService, LeaveService>();
builder.Services.AddScoped<ISanctionService, SanctionService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IAddressService, AddressService>();
builder.Services.AddScoped<IStationService, StationService>();

// Services RH
builder.Services.AddScoped<IApplicantService, ApplicantService>();
builder.Services.AddScoped<IEmployeeService, EmployeeService>();
builder.Services.AddScoped<IEmployeeSalaryService, EmployeeSalaryService>();
builder.Services.AddScoped<IEmployeeLoanService, EmployeeLoanService>();
builder.Services.AddScoped<IEmployeeLeaveService, EmployeeLeaveService>();
builder.Services.AddScoped<IEmployeeAssignmentService, EmployeeAssignmentService>();
builder.Services.AddScoped<IEmployeeSanctionService, EmployeeSanctionService>();
builder.Services.AddScoped<IEmployeeScheduleService, EmployeeScheduleService>();
builder.Services.AddScoped<IEmployeeWorktimeService, EmployeeWorktimeService>();

// Services de paie
builder.Services.AddScoped<IPayrollService, PayrollService>();

// Services d'inventaire
builder.Services.AddScoped<IWeaponService, WeaponService>();
builder.Services.AddScoped<IMunitionService, MunitionService>();
builder.Services.AddScoped<IEquipmentService, EquipmentService>();
builder.Services.AddScoped<IVehicleService, VehicleService>();
builder.Services.AddScoped<IMaterialService, MaterialService>();
builder.Services.AddScoped<IStockEntryService, StockEntryService>();
builder.Services.AddScoped<IStockOutService, StockOutService>();
builder.Services.AddScoped<IInventoryService, InventoryService>();
builder.Services.AddScoped<IStockReportService, StockReportService>();

// Services de référence
builder.Services.AddScoped<IReferenceService, ReferenceService>();

// Administration système (Paramètres Système)
builder.Services.AddScoped<ISystemSettingsService, SystemSettingsService>();
builder.Services.AddScoped<CsvImportService>();

// Communication (messages internes / annonces)
builder.Services.AddScoped<ICommunicationService, CommunicationService>();

// ============================================
// 4. CONFIGURATION DE L'AUTHENTIFICATION JWT
// ============================================
// Aucune valeur de repli : une clé écrite dans le dépôt est publique, et
// l'API signerait des jetons que n'importe qui peut fabriquer, sans rien
// signaler. Mieux vaut refuser de démarrer que de démarrer sans sécurité.
var jwtSecret = builder.Configuration["Jwt:Secret"];

if (string.IsNullOrWhiteSpace(jwtSecret))
{
     throw new InvalidOperationException(
         "Jwt:Secret n'est pas défini. Renseignez-le dans appsettings.Development.json " +
         "en local, ou dans la variable d'environnement Jwt__Secret sur le serveur.");
}

// HMAC-SHA256 exige une clé d'au moins 256 bits ; en ASCII, 32 caractères.
if (jwtSecret.Length < 32)
{
     throw new InvalidOperationException(
         $"Jwt:Secret est trop court ({jwtSecret.Length} caractères) : il en faut au moins 32.");
}

var key = Encoding.ASCII.GetBytes(jwtSecret);

builder.Services.AddAuthentication(x =>
{
     x.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
     x.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(x =>
{
     x.RequireHttpsMetadata = false;
     x.SaveToken = true;
     x.TokenValidationParameters = new TokenValidationParameters
     {
          ValidateIssuerSigningKey = true,
          IssuerSigningKey = new SymmetricSecurityKey(key),
          ValidateIssuer = false,
          ValidateAudience = false,
          ClockSkew = TimeSpan.Zero
     };
     // Un compte désactivé, ou dont le rôle ou la branche a changé, perd l'accès
     // tout de suite et non à l'expiration de son jeton.
     x.Events = new JwtBearerEvents
     {
          OnTokenValidated = async context =>
          {
               var db = context.HttpContext.RequestServices.GetRequiredService<SecurHRDbContext>();
               if (!await SecurHR.API.Security.AccountCheck.IsCurrentAsync(db, context.Principal!))
                    context.Fail("Compte désactivé ou modifié : reconnectez-vous.");
          }
     };
});

// ============================================
// 5. CONFIGURATION DE LA POLITIQUE DE CORS
// ============================================
// En ligne, seules les origines déclarées dans Cors:AllowedOrigins peuvent
// appeler l'API. Ouvert à tous, n'importe quel site pourrait la solliciter
// depuis le navigateur d'un utilisateur connecté.
// La liste accepte les deux écritures : un tableau dans appsettings.json, ou
// une seule variable d'environnement séparée par des virgules, plus commode à
// passer à Docker.
var allowedOrigins = (builder.Configuration
         .GetSection("Cors:AllowedOrigins")
         .Get<string[]>() ?? Array.Empty<string>())
    .SelectMany(origin => origin.Split(',', StringSplitOptions.RemoveEmptyEntries))
    .Select(origin => origin.Trim().TrimEnd('/'))
    .Where(origin => origin.Length > 0)
    .Distinct(StringComparer.OrdinalIgnoreCase)
    .ToArray();

// Hors développement, pas de liste vaut interdiction de démarrer, jamais
// ouverture à tous : une API en ligne ouverte par oubli ne se remarque pas.
if (!builder.Environment.IsDevelopment() && allowedOrigins.Length == 0)
{
     throw new InvalidOperationException(
         "Cors:AllowedOrigins est vide. Déclarez l'adresse du front " +
         "(variable Cors__AllowedOrigins__0), sinon l'API serait ouverte à tous.");
}

builder.Services.AddCors(options =>
{
     options.AddPolicy("AllowAll", policy =>
     {
          if (allowedOrigins.Length == 0)
          {
               // Développement seulement : le port de Vite change selon qu'il
               // est déjà pris.
               policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader();
          }
          else
          {
               policy.WithOrigins(allowedOrigins).AllowAnyMethod().AllowAnyHeader();
          }
     });
});

// Connexion et codes d'accès : 10 essais par minute et par adresse.
builder.Services.AddRateLimiter(options =>
{
     options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
     options.OnRejected = async (context, token) =>
          await context.HttpContext.Response.WriteAsJsonAsync(new
          {
               Success = false,
               Message = "Trop de tentatives. Réessayez dans une minute.",
               Timestamp = DateTime.UtcNow
          }, (System.Text.Json.JsonSerializerOptions?)new() { PropertyNamingPolicy = null }, token);
     options.AddPolicy("auth", http => RateLimitPartition.GetFixedWindowLimiter(
         http.Connection.RemoteIpAddress?.ToString() ?? "inconnu",
         _ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(1) }));
});

// ============================================
// 6. CONFIGURATION DES CONTROLEURS
// ============================================
builder.Services.AddControllers(options => options.Filters.Add<SecurHR.API.Security.AuditFilter>())
    .AddJsonOptions(options =>
    {
         options.JsonSerializerOptions.PropertyNamingPolicy = null;
         options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });

// ============================================
// 7. CONFIGURATION DE SWAGGER
// ============================================
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
     c.SwaggerDoc("v1", new OpenApiInfo
     {
          Title = "SecuHR API",
          Version = "v1",
          Description = "API de gestion des ressources humaines pour agences de sécurité",
          Contact = new OpenApiContact
          {
               Name = "SecuHR Team",
               Email = "support@securh.com"
          }
     });

     c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
     {
          Description = "JWT Authorization header using the Bearer scheme. Enter 'Bearer' [space] and then your token.",
          Name = "Authorization",
          In = ParameterLocation.Header,
          Type = SecuritySchemeType.ApiKey,
          Scheme = "Bearer"
     });

     c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// ============================================
// 8. PIPELINE DE L'APPLICATION
// ============================================

// Middleware de gestion des erreurs global
app.UseExceptionHandler(errorApp =>
{
     errorApp.Run(async context =>
     {
          context.Response.StatusCode = 500;
          context.Response.ContentType = "application/json";
          var error = new
          {
               Success = false,
               Message = "Une erreur interne est survenue.",
               Timestamp = DateTime.UtcNow
          };
          await context.Response.WriteAsJsonAsync(error);
     });
});

// Swagger (seulement en développement)
if (app.Environment.IsDevelopment())
{
     app.UseSwagger();
     app.UseSwaggerUI(c =>
     {
          c.SwaggerEndpoint("/swagger/v1/swagger.json", "SecuHR API V1");
          c.RoutePrefix = "swagger";
     });
}

// Derrière un reverse proxy (Caddy, nginx), c'est lui qui termine le TLS et
// transmet la requête en HTTP. Sans lire ses en-têtes, l'API se croit en clair
// et UseHttpsRedirection renvoie une redirection que le proxy rejoue en
// boucle. Doit venir avant tout middleware qui regarde le schéma.
var forwardedOptions = new ForwardedHeadersOptions
{
     ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto
};

// Avec plusieurs proxys en chaîne (Render est derrière Cloudflare), le dernier
// maillon de X-Forwarded-For est un proxy : tout le monde partagerait la même
// limite d'essais de connexion. L'hébergeur donne alors l'adresse du visiteur
// dans un en-tête à lui, à nommer dans ClientIpHeader.
if (builder.Configuration["ClientIpHeader"] is { Length: > 0 } clientIpHeader)
     forwardedOptions.ForwardedForHeaderName = clientIpHeader;

// Par défaut, seuls les en-têtes venant de 127.0.0.1 sont pris en compte, et
// dans Docker le proxy a une autre adresse : il faut donc vider cette liste.
// On ne le fait que si la configuration déclare un proxy de confiance devant
// l'API (BehindProxy), sinon n'importe quel appelant pourrait se faire passer
// pour lui et mentir sur l'adresse d'origine de la requête.
if (builder.Configuration.GetValue<bool>("BehindProxy"))
{
     forwardedOptions.KnownNetworks.Clear();
     forwardedOptions.KnownProxies.Clear();
}

app.UseForwardedHeaders(forwardedOptions);

app.UseHttpsRedirection();

app.UseCors("AllowAll");

app.UseRateLimiter();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Sonde de vie, sans authentification et sans toucher à la base : Docker et le
// reverse proxy ont besoin d'une adresse qui répond 200 quand l'API tourne.
// Swagger n'existe qu'en développement et ne peut pas servir à ça.
app.MapGet("/health", () => Results.Ok(new { Status = "ok" })).AllowAnonymous();

// ============================================
// 9. DÉMARRAGE DE L'APPLICATION
// ============================================
// Sur une base neuve, rien ne permettrait de se connecter : l'inscription
// demande une invitation, et seul un administrateur connecté peut en émettre.
await SecuHR.API.PremierCompte.CreerSiBaseVideAsync(
    app.Services, app.Configuration, app.Logger);

app.Run();