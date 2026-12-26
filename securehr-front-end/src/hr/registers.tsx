import type { Field, ResourceConfig } from "@/components/resource-page"
import {
  benefitOptions, deductibleOptions, employeeOptions, fixedOptions, leaveOptions, loanOptions, sanctionOptions, stationOptions,
} from "@/lib/form-options"

// The registers of the conceptual framework that cover every employee of the
// branch, where the employee's own page only shows theirs.

const employee: Field = { name: "empCode", label: "Employé", type: "select", required: true, options: employeeOptions, createOnly: true }
const who = [{ key: "empCode", label: "Code" }, { key: "employeeName", label: "Employé" }]

export const salaries: ResourceConfig = {
  title: "Salaires", description: "Salaires de tous les employés", url: "/EmployeeSalary",
  rowKey: (r) => String(r.empSalCode),
  columns: [...who, { key: "empSalSdate", label: "Date d'effet", type: "date" }, { key: "empSalType", label: "Type" },
    { key: "empSalAmount", label: "Montant", type: "money" }, { key: "empSalFrequency", label: "Fréquence" }],
  form: {
    permission: "hrWrite", editUrl: (r) => `/EmployeeSalary/${r.empSalCode}`,
    fields: [employee, { name: "empSalSdate", label: "Date d'effet", type: "date", required: true },
      { name: "empSalType", label: "Type", type: "select", required: true, options: fixedOptions("Heure", "Jour", "Mois") },
      { name: "empSalAmount", label: "Montant", type: "number", required: true },
      { name: "empSalFrequency", label: "Fréquence", type: "select", required: true, defaultValue: "Mensuel", options: fixedOptions("Mensuel", "Quinzaine") }],
  },
}

export const loans: ResourceConfig = {
  title: "Prêts des employés", description: "Prêts et avances accordés, avec leur solde", url: "/EmployeeLoan",
  rowKey: (r) => String(r.empLnCode),
  filter: { param: "filter", options: [{ value: "Actif", label: "Actif" }, { value: "Inactif", label: "Inactif" }] },
  columns: [...who, { key: "slName", label: "Type" }, { key: "empLnDate", label: "Date", type: "date" },
    { key: "empLnGrant", label: "Montant accordé", type: "money" }, { key: "empLnDebt", label: "Dette", type: "money" },
    { key: "empLnTerm", label: "Versements" }, { key: "actualBalance", label: "Solde", type: "money" },
    { key: "empLnStatus", label: "Statut" }],
  form: {
    permission: "hrWrite", fixed: { empLnTlevy: 0 },
    fields: [employee, { name: "slCode", label: "Type", type: "select", required: true, options: loanOptions },
      { name: "empLnDate", label: "Date", type: "date", required: true },
      { name: "empLnGrant", label: "Montant accordé", type: "number", required: true },
      { name: "empLnInterest", label: "Intérêt", type: "number", required: true, defaultValue: "0" },
      { name: "empLnTerm", label: "Versements", type: "number", required: true, defaultValue: "1" }],
  },
}

export const leaves: ResourceConfig = {
  title: "Congés des employés", description: "Demandes de congé à approuver et congés accordés", url: "/EmployeeLeave",
  rowKey: (r) => String(r.empLvCode),
  filter: { param: "filter", options: ["Soumis", "Approuvé", "Rejeté"].map((v) => ({ value: v, label: v })) },
  columns: [...who, { key: "leaveName", label: "Congé" }, { key: "empLvSdate", label: "Début", type: "date" },
    { key: "empLvEdate", label: "Fin", type: "date" }, { key: "empLvDuration", label: "Jours" }, { key: "status", label: "Statut" }],
  form: {
    permission: "hrWrite", fixed: { status: "Soumis" },
    fields: [employee, { name: "leaveCode", label: "Congé", type: "select", required: true, options: leaveOptions },
      { name: "empLvSdate", label: "Début", type: "date", required: true }, { name: "empLvEdate", label: "Fin", type: "date", required: true }],
  },
  actions: [
    { label: "Approuver", permission: "hrWrite", url: (r) => `/EmployeeLeave/${r.empLvCode}/approve`, show: (r) => r.status === "Soumis" },
    { label: "Rejeter", permission: "hrWrite", url: (r) => `/EmployeeLeave/${r.empLvCode}/reject`, show: (r) => r.status === "Soumis", danger: true },
  ],
}

export const assignments: ResourceConfig = {
  title: "Affectations", description: "Postes de travail de tous les employés", url: "/EmployeeAssignment",
  rowKey: (r) => String(r.assCode),
  filter: { param: "filter", options: [{ value: "Actif", label: "Actif" }, { value: "Inactif", label: "Inactif" }] },
  columns: [...who, { key: "stationName", label: "Poste" }, { key: "assDate", label: "Date", type: "date" },
    { key: "assStatus", label: "Statut" }, { key: "assComment", label: "Commentaire" }],
  form: {
    permission: "hrWrite", editUrl: (r) => `/EmployeeAssignment/${r.assCode}`,
    fields: [employee, { name: "stationCode", label: "Poste", type: "select", required: true, options: stationOptions },
      { name: "assDate", label: "Date", type: "date", required: true },
      { name: "assStatus", label: "Statut", type: "select", required: true, defaultValue: "Actif", options: fixedOptions("Actif", "Inactif") },
      { name: "assComment", label: "Commentaire" }],
  },
}

export const sanctions: ResourceConfig = {
  title: "Sanctions des employés", description: "Sanctions appliquées, retenues sur la paie de leur période", url: "/EmployeeSanction",
  rowKey: (r) => String(r.empSancCode),
  columns: [...who, { key: "sancName", label: "Sanction" }, { key: "empSancDate", label: "Date", type: "date" },
    { key: "empSancValue", label: "Montant", type: "money" }, { key: "sancComment", label: "Commentaire" }],
  form: {
    permission: "hrWrite", fixed: { empSancValue: 0 },
    fields: [employee, { name: "sancCode", label: "Sanction", type: "select", required: true, options: sanctionOptions },
      { name: "empSancDate", label: "Date", type: "date", required: true }, { name: "sancComment", label: "Commentaire" }],
  },
}

export const benefits: ResourceConfig = {
  title: "Bénéfices des employés", description: "Bénéfices et avantages attribués", url: "/Employee/benefits",
  rowKey: (r) => `${r.empCode}-${r.benefitCode}`,
  columns: [...who, { key: "benefitName", label: "Bénéfice" }, { key: "empBnfDate", label: "Date d'effet", type: "date" },
    { key: "empBnfVal", label: "Montant", type: "money" }, { key: "empBnfPay", label: "Payé avec la paie", type: "boolean" },
    { key: "empBnfComment", label: "Commentaire" }],
  form: {
    permission: "hrWrite", editUrl: () => "/Employee/benefits", editMethod: "post",
    fields: [employee, { name: "benefitCode", label: "Bénéfice", type: "select", required: true, options: benefitOptions, createOnly: true },
      { name: "empBnfDate", label: "Date d'effet", type: "date", required: true },
      { name: "empBnfVal", label: "Montant", type: "number", required: true },
      { name: "empBnfPay", label: "Payé avec la paie", type: "checkbox", defaultValue: true },
      { name: "empBnfComment", label: "Commentaire" }],
  },
  actions: [{ label: "Effacer", method: "delete", permission: "hrDelete", danger: true, confirm: "Effacer cet élément ?",
    url: (r) => `/Employee/benefits/${r.empCode}/${r.benefitCode}` }],
}

export const deductibles: ResourceConfig = {
  title: "Déductibles des employés",
  description: "Chaque déductible s'applique à tous les employés. Un statut Inactif en dispense l'employé.",
  url: "/Employee/deductibles",
  rowKey: (r) => `${r.empCode}-${r.deductCode}`,
  columns: [...who, { key: "deductName", label: "Déductible" }, { key: "empDctEdate", label: "Date d'effet", type: "date" },
    { key: "empDctAmnt", label: "Montant", type: "money" }, { key: "empDctStatus", label: "Statut" }],
  form: {
    permission: "hrWrite", editUrl: () => "/Employee/deductibles", editMethod: "post",
    fields: [employee, { name: "deductCode", label: "Déductible", type: "select", required: true, options: deductibleOptions, createOnly: true },
      { name: "empDctEdate", label: "Date d'effet", type: "date", required: true },
      { name: "empDctStatus", label: "Statut", type: "select", required: true, defaultValue: "Actif", options: fixedOptions("Actif", "Inactif") }],
  },
  actions: [{ label: "Effacer", method: "delete", permission: "hrDelete", danger: true, confirm: "Effacer cet élément ?",
    url: (r) => `/Employee/deductibles/${r.empCode}/${r.deductCode}` }],
}

/** The same register, narrowed to one employee, for a tab of their page. */
export const forEmployee = (config: ResourceConfig, empCode: string): ResourceConfig => ({
  ...config,
  embedded: true,
  params: { ...config.params, empCode },
  columns: config.columns.filter((c) => !who.some((w) => w.key === c.key)),
  form: config.form && {
    ...config.form,
    fixed: { ...config.form.fixed, empCode },
    fields: config.form.fields.filter((f) => f.name !== "empCode"),
  },
})
