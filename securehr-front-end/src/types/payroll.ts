export interface Payroll {
  pyr_code: string // Format: aaaa.mm.ii (e.g., 2026.04.01)
  pyr_date: string // ISO date format
  pyr_name: string // Name given by agency
  pyr_startdate: string // Period start date
  pyr_endate: string // Period end date
  pyr_status: "En cours" | "Finalisée" // Status
  // Which employees the run pays: only those whose salary carries the same
  // frequency, so a fortnightly run never also pays a monthly employee.
  pyr_frequency?: "Mensuel" | "Quinzaine"
  pyr_tgsalary: number // Total gross salaries
  other_tearnings: number // Total overtime + benefits
  pyr_twithdraw: number // Total deductions
  pyr_tnsalary: number // Total net salaries
}

export interface EmployeePayroll {
  pry_code: string // Payroll reference code
  emp_code: string // Employee code
  empyr_name: string // Payroll name
  emp_id: string // Employee ID
  empyr_gsalary: number // Gross salary
  empyr_othearnings: number // Overtime + benefits total
  empyr_backlog: number // Employee backlog/arrears
  empyr_allwithdraws: number // Total deductions
  empyr_nsalary: number // Net salary
  empyr_tovertime?: number // Total overtime
  empyr_tbenefit?: number // Total benefits
  empyr_tdeductible?: number // Total deductibles
  empyr_tsloan?: number // Total loans
  empyr_tsanc?: number // Total sanctions
  lines?: PayrollLine[] // What the totals are made of
}

export interface PayrollLine {
  kind: "HeureSup" | "Bénéfice" | "Déductible" | "Prêt" | "Sanction"
  reference: string // Loan code, benefit code...
  label: string
  quantity: number | null
  amount: number
}

export interface PayrollFilter {
  field: "pyr_name" | "pyr_date" | "period" | "pyr_tgsalary" | "pyr_twithdraw" | "pyr_tnsalary"
  operator: "égal à" | "contient" | "plus grand que" | "plus petit que" | "entre"
  value1: string | number
  value2?: string | number
}

export interface EmployeePayrollFilter {
  field: "emp_code" | "empyr_name" | "empyr_gsalary" | "empyr_othearnings" | "pyr_twithdraw" | "empyr_backlog" | "empyr_nsalary"
  operator: "égal à" | "contient" | "plus grand que" | "plus petit que" | "entre"
  value1: string | number
  value2?: string | number
}

export interface WorktimeRecord {
  ekt_id: string
  start_date: string
  end_date: string
  // e.g., "1 mars 2026 - 7 mars 2026"
  display: string
}

export interface Activation {
  type: "Aucun" | "Présence" | "Paie"
  selection?: string // Worktime or Payroll name
}
