namespace SecurHR.Core.Security
{
     /// <summary>
     /// Role names and role groups of the conceptual framework, section IX
     /// "Gestion des droits d'accès" (p. 231-248). Controllers reference these
     /// constants from [Authorize(Roles = ...)] so the mapping lives in one place.
     ///
     /// Two deliberate rulings, agreed with the client:
     ///  1. Role names follow the canonical list of p. 231 (hr_adm, logistic_adm,
     ///     logistic_clerk, dispatch_adm), not the rights tables, which spell them
     ///     hr_admin / logistics_admin / logistics_clerk in most rows.
     ///  2. super_admin is granted everything, as the opening text of the section
     ///     states ("Il a aussi tous les droits d'accès au niveau de l'application"),
     ///     even where a rights table leaves it out — the payroll and inventory
     ///     tables do, which contradicts that text.
     /// </summary>
     public static class AccessRoles
     {
          public const string SuperAdmin = "super_admin";
          public const string Admin = "admin";
          public const string HrAdm = "hr_adm";
          public const string HrClerk = "hr_clerk";
          public const string OpsAdmin = "ops_admin";
          public const string OpsClerk = "ops_clerk";
          public const string DispatchAdm = "dispatch_adm";
          public const string DispatchClerk = "dispatch_clerk";
          public const string LogisticAdm = "logistic_adm";
          public const string LogisticClerk = "logistic_clerk";
          public const string Lecteur = "lecteur";

          /// <summary>Every role that can sign in.</summary>
          public const string Any =
               "super_admin,admin,hr_adm,hr_clerk,ops_admin,ops_clerk," +
               "dispatch_adm,dispatch_clerk,logistic_adm,logistic_clerk,lecteur";

          // --- Branche (§IX "Menu Branche") -------------------------------------
          // The table reserves every button to super_admin. Reads stay open to all
          // signed-in roles because the sidebar loads the branch list on every page.
          public const string BranchRead = Any;
          public const string BranchWrite = SuperAdmin;

          // --- Paramètres: Utilisateur, Système (§IX "Menu Paramètres" #1-4) -----
          public const string AdminOnly = "super_admin,admin";
          public const string SuperAdminOnly = SuperAdmin;

          // --- Paramètres: Département, Fonction, Horaire, HeureSup, Bénéfice,
          //     Prêt, Congé, Déductible (§IX #5-27, #31-33) ----------------------
          public const string SettingsRead = "super_admin,admin,hr_adm,hr_clerk,lecteur";
          public const string SettingsWrite = "super_admin,admin,hr_adm";

          // --- Paramètres: Sanction (§IX #28-30), which adds the ops roles -------
          public const string SanctionRead = "super_admin,admin,hr_adm,hr_clerk,ops_admin,ops_clerk,lecteur";
          public const string SanctionWrite = "super_admin,admin,hr_adm,ops_admin";

          // --- Postes de Travail et Adresse (§IX "Menu Postes de Travail") -------
          public const string StationRead = "super_admin,admin,ops_admin,ops_clerk,hr_adm,hr_clerk,lecteur";
          public const string StationWrite = "super_admin,admin,ops_admin,hr_adm";
          public const string AddressWrite = "super_admin,admin,ops_admin,ops_clerk,hr_adm,hr_clerk";

          // --- RH: Aspirant (§IX "Ressources Humaines -> Aspirant") --------------
          public const string ApplicantRead = "super_admin,admin,hr_adm,hr_clerk,ops_admin,ops_clerk,lecteur";
          public const string ApplicantWrite = "super_admin,admin,hr_adm,hr_clerk,ops_admin,ops_clerk";

          // --- RH: Employé, Référent externe, Médecins, Bénéfices et Compensation,
          //     Affectation, Sanction employé, Horaire employé -------------------
          public const string HrRead = "super_admin,admin,hr_adm,hr_clerk,lecteur";
          public const string HrWrite = "super_admin,admin,hr_adm,hr_clerk";
          /// <summary>The "Efface" button of the employee tabs (§IX #7-12).</summary>
          public const string HrDelete = "super_admin,admin,hr_adm";

          // --- Paie (§IX "Menu Paie") -------------------------------------------
          public const string PayrollRead = "super_admin,admin,hr_adm,hr_clerk,lecteur";
          public const string PayrollWrite = "super_admin,admin,hr_adm,hr_clerk";
          /// <summary>"Poste", "Réinitialise" and the activation screen.</summary>
          public const string PayrollPost = "super_admin,hr_adm";

          // --- Inventaire (§IX "Menu Inventaire") -------------------------------
          public const string InventoryRead = "super_admin,admin,logistic_adm,logistic_clerk,ops_admin,ops_clerk,lecteur";
          public const string InventoryWrite = "super_admin,logistic_adm,logistic_clerk,ops_admin";
          public const string InventoryReassign = "super_admin,admin,logistic_adm,ops_admin";

          // --- Documentation (§IX "Menu Documentation") -------------------------
          public const string DocumentationRead = Any;
          public const string DocumentationImport = "super_admin,admin,hr_adm,ops_admin,dispatch_adm,logistic_adm";

          // --- Communication ----------------------------------------------------
          // Not covered by section IX; agreed with the client to mirror the HR group.
          public const string CommunicationRead = "super_admin,admin,hr_adm,hr_clerk";
          public const string CommunicationWrite = "super_admin,admin,hr_adm,hr_clerk";
     }
}
