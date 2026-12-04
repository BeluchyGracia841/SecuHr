// Personal Information
export interface EmployeeFormData {
  emp_code: string
  emp_firstname: string
  emp_lastname: string
  emp_phone1: string
  emp_phone2?: string
  emp_email?: string
  emp_bloodg: string
  emp_mstatus: string
  emp_id: string
  emp_id_type: string
  emp_sex: string
  emp_hiring_date: string
  emp_birth_date: string
  emp_status: string
}

// Emergency Contact
export interface EmergencyContact {
  contact_fname: string
  contact_lname: string
  contact_number: string
  contact_link: string
}

// Health Status
export interface HealthStatus {
  allergy: boolean
  allergy_list: string
  med_purpose: string
}

// Doctor Info
export interface DoctorInfo {
  doc_name: string
  doc_phone: string
  doc_address: string
}

// Dependent
export interface Dependent {
  dep_code: number
  dep_fname: string
  dep_lname: string
  dep_sex: string
  dep_birthdate: string
  dep_link: string
  dep_phone?: string
  dep_email?: string
}

// Qualification
export interface Qualification {
  q_code: number
  emp_study: string
  study_sdate: string
  study_edate: string
  study_duration: string
  study_grade: string
}

// Experience
export interface Experience {
  exp_code: number
  exp_sdate: string
  exp_edate: string
  exp_title: string
  employer_name: string
  employer_area: string
  employer_country: string
}

// Salary
export interface Salary {
  emp_sal_code: number
  emp_sal_sdate: string
  emp_sal_type: string
  /** "Mensuel" ou "Quinzaine" : à quelle cadence le montant est versé. */
  emp_sal_frequency?: string
  emp_sal_amount: number
}

// Loan
export interface Loan {
  emp_ln_code: number
  ln_type: string
  emp_ln_date: string
  emp_ln_grant: number
  emp_ln_interest: number
  emp_ln_debt: number
  emp_ln_term: number
  emp_ln_levy: number
  emp_ln_status: string
}

// Benefit
export interface Benefit {
  bnf_code: number
  bnf_name: string
  emp_bnf_date: string
  emp_bnf_val: number
  emp_bnf_pay: boolean
  emp_bnf_comment?: string
}

// Onboarding
export interface Onboarding {
  emp_onb_date: string
  emp_onb_comment?: string
}

// Promotion
export interface Promotion {
  emp_prom_code: number
  funct_name: string
  emp_prom_sdate: string
  emp_prom_comment?: string
}

// Offboarding
export interface Offboarding {
  emp_off_date: string
  emp_off_reason: string
  emp_off_comment?: string
}

// Address
export interface Address {
  add_street1: string
  add_street2?: string
  add_city: string
  add_state: string
  add_country: string
  add_zip: string
}

// Leave Request
export interface LeaveRequest {
  emp_lv_code: number
  leave_code: string
  leave_name: string
  emp_lv_sdate: string
  emp_lv_edate: string
  emp_lv_duration: number
  status: string
}

// Leave Balance
export interface LeaveBalance {
  emp_lv_alloc: number
  emp_effec_lv: string
  emp_lv_cons: number
  emp_lv_bal: number
  emp_leave_status: string
}

// Assignment
export interface Assignment {
  ass_code: number
  station_code: string
  station_name: string
  ass_date: string
  ass_status: string
  ass_comment?: string
}

// Sanction
export interface EmployeeSanction {
  emp_sanc_code: number
  sanc_code: string
  sanc_name: string
  emp_sanc_date: string
  sanc_comment?: string
}

// Schedule
export interface EmployeeSchedule {
  emp_sched: number
  sched_name: string
  sched_date: string
  sched_remark?: string
}

// Deductible
export interface Deductible {
  deduct_code: number
  deduct_name: string
  emp_dct_edate: string
  emp_dct_status: string
  emp_dct_amnt: number
}

export interface FormErrors {
  [key: string]: string
}
