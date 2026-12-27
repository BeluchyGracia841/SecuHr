// Access rights of the conceptual framework, section IX "Gestion des droits
// d'accès" (p. 231-248). The role groups below mirror, one for one, the
// constants of AccessRoles.cs on the backend: the API is what actually enforces
// them, and this file decides what the interface offers so a user is never
// shown a button whose call would come back 403.
//
// Two rulings agreed with the client:
//  1. Role names follow the canonical list of p. 231 (hr_adm, logistic_adm,
//     logistic_clerk, dispatch_adm), not the rights tables, which spell them
//     hr_admin / logistics_admin / logistics_clerk in most rows.
//  2. super_admin is granted everything, as the opening text of the section
//     states, even where a rights table leaves it out.

export const USER_ROLES = [
  "super_admin",
  "admin",
  "hr_adm",
  "hr_clerk",
  "ops_admin",
  "ops_clerk",
  "dispatch_adm",
  "dispatch_clerk",
  "logistic_adm",
  "logistic_clerk",
  "lecteur",
] as const

export type UserRole = (typeof USER_ROLES)[number]

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "Super administrateur",
  admin: "Administrateur",
  hr_adm: "RH - Administrateur",
  hr_clerk: "RH - Gestionnaire",
  ops_admin: "Ops - Administrateur",
  ops_clerk: "Ops - Gestionnaire",
  dispatch_adm: "Dispatch - Administrateur",
  dispatch_clerk: "Dispatch - Gestionnaire",
  logistic_adm: "Logistique - Administrateur",
  logistic_clerk: "Logistique - Gestionnaire",
  lecteur: "Lecteur",
}

export const USER_ROLE_OPTIONS = USER_ROLES.map((value) => ({
  value,
  label: ROLE_LABELS[value],
}))

export const isUserRole = (value: unknown): value is UserRole =>
  typeof value === "string" && (USER_ROLES as readonly string[]).includes(value)

// --- Role groups, mirroring AccessRoles.cs ---------------------------------

const R = {
  any: USER_ROLES,

  branchRead: USER_ROLES,
  branchWrite: ["super_admin"],

  adminOnly: ["super_admin", "admin"],
  superAdminOnly: ["super_admin"],

  settingsRead: ["super_admin", "admin", "hr_adm", "hr_clerk", "lecteur"],
  settingsWrite: ["super_admin", "admin", "hr_adm"],

  sanctionRead: ["super_admin", "admin", "hr_adm", "hr_clerk", "ops_admin", "ops_clerk", "lecteur"],
  sanctionWrite: ["super_admin", "admin", "hr_adm", "ops_admin"],

  stationRead: ["super_admin", "admin", "ops_admin", "ops_clerk", "hr_adm", "hr_clerk", "lecteur"],
  stationWrite: ["super_admin", "admin", "ops_admin", "hr_adm"],
  addressWrite: ["super_admin", "admin", "ops_admin", "ops_clerk", "hr_adm", "hr_clerk"],

  applicantRead: ["super_admin", "admin", "hr_adm", "hr_clerk", "ops_admin", "ops_clerk", "lecteur"],
  applicantWrite: ["super_admin", "admin", "hr_adm", "hr_clerk", "ops_admin", "ops_clerk"],

  hrRead: ["super_admin", "admin", "hr_adm", "hr_clerk", "lecteur"],
  hrWrite: ["super_admin", "admin", "hr_adm", "hr_clerk"],
  hrDelete: ["super_admin", "admin", "hr_adm"],

  payrollRead: ["super_admin", "admin", "hr_adm", "hr_clerk", "lecteur"],
  payrollWrite: ["super_admin", "admin", "hr_adm", "hr_clerk"],
  payrollPost: ["super_admin", "hr_adm"],

  inventoryRead: ["super_admin", "admin", "logistic_adm", "logistic_clerk", "ops_admin", "ops_clerk", "lecteur"],
  inventoryWrite: ["super_admin", "logistic_adm", "logistic_clerk", "ops_admin"],
  inventoryReassign: ["super_admin", "admin", "logistic_adm", "ops_admin"],

  documentationRead: USER_ROLES,
  documentationImport: ["super_admin", "admin", "hr_adm", "ops_admin", "dispatch_adm", "logistic_adm"],

  communication: ["super_admin", "admin", "hr_adm", "hr_clerk"],
} satisfies Record<string, readonly UserRole[]>

/** Every permission the interface can ask about. */
export type Permission = keyof typeof R

/**
 * Whether `role` may do `permission`. super_admin always may: the section's
 * opening text grants it every right, even where a rights table omits it.
 */
export const can = (role: UserRole | undefined, permission: Permission): boolean => {
  if (!role) return false
  if (role === "super_admin") return true
  return (R[permission] as readonly UserRole[]).includes(role)
}

// --- Screens ----------------------------------------------------------------

/** What each section of the interface asks, to read it and to change it. */
const SCREENS: [prefix: string, read: Permission, write: Permission][] = [
  ["/hr/applicants", "applicantRead", "applicantWrite"],
  ["/hr/payroll/activation", "payrollPost", "payrollPost"],
  ["/hr/payroll", "payrollRead", "payrollWrite"],
  ["/hr", "hrRead", "hrWrite"],
  ["/inventory", "inventoryRead", "inventoryWrite"],
  ["/settings/sanctions", "sanctionRead", "sanctionWrite"],
  ["/settings/workstations", "stationRead", "stationWrite"],
  ["/settings/users", "adminOnly", "adminOnly"],
  ["/settings/invite", "adminOnly", "adminOnly"],
  ["/settings/system-settings", "adminOnly", "adminOnly"],
  ["/settings", "settingsRead", "settingsWrite"],
  ["/siege-social", "settingsRead", "settingsRead"],
  ["/logs", "adminOnly", "adminOnly"],
  ["/branch", "branchWrite", "branchWrite"],
  ["/communication", "communication", "communication"],
  ["/documentation", "documentationRead", "documentationRead"],
]

/** Whether `role` may open the screen at `path`; the first matching section decides. */
export const canOpen = (role: UserRole | undefined, path: string): boolean => {
  const screen = SCREENS.find(([prefix]) => path.startsWith(prefix))
  if (!screen) return role !== undefined
  const writes = /\/(new|modify|edit)(\/|$)/.test(path)
  return can(role, writes ? screen[2] : screen[1])
}
