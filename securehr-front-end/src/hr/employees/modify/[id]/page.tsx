import { useState, useEffect, useCallback } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Trash2, Edit, Loader2, AlertCircle } from "lucide-react"

import {
  getEmployeeFull,
  updateEmployee,
  addContactUrgence,
  saveHealthStatus,
  addDependent,
  addQualification,
  addExperience,
  onboardEmployee,
  promoteEmployee,
  offboardEmployee,
  type EmployeeFull,
} from "@/service/employe-service"
import { createDoctor, updateDoctor } from "@/service/medecin-service"
import { getAddressById, updateAddress, type Address as BackendAddress } from "@/service/address-service"
import {
  createEmployeeSalary,
  updateEmployeeSalary,
  deleteEmployeeSalary,
} from "@/service/employee-salary-service"
import {
  getAssignmentsForEmployee,
  createEmployeeAssignment,
  updateEmployeeAssignment,
  deleteEmployeeAssignment,
} from "@/service/employee-assignment-service"
import {
  getLoansForEmployee,
  createEmployeeLoan,
  updateEmployeeLoan,
  deleteEmployeeLoan,
} from "@/service/employee-loan-service"
import {
  getSanctionsForEmployee,
  createEmployeeSanction,
  updateEmployeeSanction,
  deleteEmployeeSanction,
} from "@/service/employee-sanction-service"
import {
  getLeavesForEmployee,
  getLeaveBalanceForEmployee,
  createEmployeeLeave,
  updateEmployeeLeave,
  deleteEmployeeLeave,
} from "@/service/employee-leave-service"
import {
  getSchedulesForEmployee,
  assignScheduleToEmployee,
  updateEmployeeSchedule,
} from "@/service/employee-schedule-service"
import { getWorkStations, type WorkStation } from "@/service/workstation-service"
import { getLoans as getLoanTypes, type Loan as LoanType } from "@/service/loan-service"
import { getSanctions as getSanctionTypes, type Sanction as SanctionType } from "@/service/sanction-service"
import { getLeaves as getLeaveTypes, type Leave as LeaveType } from "@/service/leave-service"
import { getScheduleTypes, type ScheduleType } from "@/service/schedule-service"
import { getFunctions, type FunctionItem } from "@/service/function-service"

// Personal Information
interface EmployeeFormData {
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
interface EmergencyContact {
  contact_fname: string
  contact_lname: string
  contact_number: string
  contact_link: string
}

// Health Status
interface HealthStatus {
  allergy: boolean
  allergy_list: string
  med_purpose: string
}

// Doctor Info
interface DoctorInfo {
  doc_name: string
  doc_phone: string
  doc_address: string
}

// Dependent
interface Dependent {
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
interface Qualification {
  q_code: number
  emp_study: string
  study_sdate: string
  study_edate: string
  study_duration: string
  study_grade: string
}

// Experience
interface Experience {
  exp_code: number
  exp_sdate: string
  exp_edate: string
  exp_title: string
  employer_name: string
  employer_area: string
  employer_country: string
}

// Salary
interface Salary {
  emp_sal_code: number
  emp_sal_sdate: string
  emp_sal_type: string
  /** "Mensuel" ou "Quinzaine" : à quelle cadence le montant est versé. */
  emp_sal_frequency?: string
  emp_sal_amount: number
}

// Loan
interface Loan {
  emp_ln_code: number
  sl_code: number
  ln_type: string
  emp_ln_date: string
  emp_ln_grant: number
  emp_ln_interest: number
  emp_ln_debt: number
  emp_ln_term: number
  emp_ln_levy: number
  emp_ln_status: string
}

// Onboarding
interface Onboarding {
  emp_onb_date: string
  emp_sal_code: number
  emp_onb_comment?: string
}

// Promotion
interface Promotion {
  emp_prom_code: number
  funct_code: number
  funct_name: string
  emp_sal_code: number
  emp_prom_sdate: string
  emp_prom_comment?: string
}

// Offboarding
interface Offboarding {
  emp_off_date: string
  emp_off_reason: string
  emp_off_comment?: string
}

// Address
interface AddressForm {
  add_street1: string
  add_street2?: string
  add_city: string
  add_state: string
  add_country: string
}

// Leave Request
interface LeaveRequest {
  emp_lv_code: number
  leave_code: string
  leave_name: string
  emp_lv_sdate: string
  emp_lv_edate: string
  emp_lv_duration: number
  status: string
}

// Leave Balance
interface LeaveBalance {
  emp_lv_alloc: number
  emp_effec_lv: string
  emp_lv_cons: number
  emp_lv_bal: number
  emp_leave_status: string
}

// Assignment
interface Assignment {
  ass_code: number
  station_code: string
  station_name: string
  ass_date: string
  ass_status: string
  ass_comment?: string
}

// Sanction
interface EmployeeSanction {
  emp_sanc_code: number
  sanc_code: string
  sanc_name: string
  emp_sanc_date: string
  sanc_comment?: string
}

// Schedule
interface EmployeeSchedule {
  emp_sched: number
  sched_name: string
  sched_date: string
  sched_remark?: string
}

interface FormErrors {
  [key: string]: string
}

const toDateInput = (iso?: string | null) => (iso ? iso.slice(0, 10) : "")
const toMonthInput = (iso?: string | null) => (iso ? iso.slice(0, 7) : "")

function getErrorMessage(err: unknown, fallback: string): string {
  const anyErr = err as { response?: { data?: { message?: string } } }
  return anyErr?.response?.data?.message || fallback
}

export default function ModifyEmployeePage() {
  const { t } = useTranslation(["hrEmployees", "common"])
  const params = useParams<{ id: string }>()
  const navigate = useNavigate()
  const empCode = params.id || ""

  const [isEditing, setIsEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Personal Information State
  const [formData, setFormData] = useState<EmployeeFormData>({
    emp_code: "",
    emp_firstname: "",
    emp_lastname: "",
    emp_phone1: "",
    emp_phone2: "",
    emp_email: "",
    emp_bloodg: "",
    emp_mstatus: "",
    emp_id: "",
    emp_id_type: "",
    emp_sex: "",
    emp_hiring_date: "",
    emp_birth_date: "",
    emp_status: "Actif",
  })

  const [emergencyContact, setEmergencyContact] = useState<EmergencyContact>({
    contact_fname: "",
    contact_lname: "",
    contact_number: "",
    contact_link: "Autre",
  })

  const [healthStatus, setHealthStatus] = useState<HealthStatus>({
    allergy: false,
    allergy_list: "",
    med_purpose: "",
  })

  const [doctorInfo, setDoctorInfo] = useState<DoctorInfo>({
    doc_name: "",
    doc_phone: "",
    doc_address: "",
  })
  const [doctorCode, setDoctorCode] = useState<number | null>(null)

  const [dependents, setDependents] = useState<Dependent[]>([])
  const [qualifications, setQualifications] = useState<Qualification[]>([])
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [salaries, setSalaries] = useState<Salary[]>([])
  const [loans, setLoans] = useState<Loan[]>([])
  const [onboarding, setOnboarding] = useState<Onboarding | null>(null)
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [offboarding, setOffboarding] = useState<Offboarding | null>(null)

  // Address: seulement disponible si l'employé a déjà une adresse liée (AddressCode) - il
  // n'existe aucune route backend pour lier une NOUVELLE adresse à un employé existant.
  const [addressCode, setAddressCode] = useState<number | null>(null)
  const [address, setAddress] = useState<AddressForm>({
    add_street1: "",
    add_street2: "",
    add_city: "",
    add_state: "",
    add_country: "",
  })

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([])
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalance>({
    emp_lv_alloc: 0,
    emp_effec_lv: "Actif",
    emp_lv_cons: 0,
    emp_lv_bal: 0,
    emp_leave_status: "Actif",
  })

  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [sanctions, setSanctions] = useState<EmployeeSanction[]>([])
  const [schedules, setSchedules] = useState<EmployeeSchedule[]>([])

  // Catalogues (listes de référence pour peupler les menus déroulants)
  const [stations, setStations] = useState<WorkStation[]>([])
  const [loanTypes, setLoanTypes] = useState<LoanType[]>([])
  const [sanctionTypes, setSanctionTypes] = useState<SanctionType[]>([])
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([])
  const [scheduleTypes, setScheduleTypes] = useState<ScheduleType[]>([])
  const [functions, setFunctions] = useState<FunctionItem[]>([])

  // Inline Editing States for List Items
  // Dépendants/Qualifications/Expériences/Promotions : ajout uniquement (pas de route de
  // mise à jour côté backend), donc pas besoin de suivre un "code en cours d'édition".
  const [dependentFormData, setDependentFormData] = useState<Partial<Dependent>>({
    dep_fname: "", dep_lname: "", dep_sex: "Homme", dep_birthdate: "", dep_link: "", dep_phone: "", dep_email: "",
  })

  const [qualificationFormData, setQualificationFormData] = useState<Partial<Qualification>>({
    emp_study: "", study_sdate: "", study_edate: "", study_duration: "", study_grade: "",
  })

  const [experienceFormData, setExperienceFormData] = useState<Partial<Experience>>({
    exp_sdate: "", exp_edate: "", exp_title: "", employer_name: "", employer_area: "", employer_country: "",
  })

  const [editingOnboarding, setEditingOnboarding] = useState(false)
  const [onboardingFormData, setOnboardingFormData] = useState<Partial<Onboarding>>({
    emp_onb_date: "", emp_sal_code: undefined, emp_onb_comment: "",
  })

  const [promotionFormData, setPromotionFormData] = useState<Partial<Promotion>>({
    funct_code: undefined, emp_sal_code: undefined, emp_prom_sdate: "", emp_prom_comment: "",
  })

  const [editingAssignmentCode, setEditingAssignmentCode] = useState<number | null>(null)
  const [assignmentFormData, setAssignmentFormData] = useState<Partial<Assignment>>({
    station_code: "", station_name: "", ass_date: "", ass_status: "Actif", ass_comment: "",
  })

  const [editingScheduleCode, setEditingScheduleCode] = useState<number | null>(null)
  const [scheduleFormData, setScheduleFormData] = useState<Partial<EmployeeSchedule>>({
    sched_name: "", sched_date: "", sched_remark: "",
  })

  const [editingSalaryCode, setEditingSalaryCode] = useState<number | null>(null)
  const [salaryFormData, setSalaryFormData] = useState<Partial<Salary>>({
    emp_sal_sdate: "", emp_sal_type: "Mois", emp_sal_frequency: "Mensuel", emp_sal_amount: 0,
  })

  const [editingLoanCode, setEditingLoanCode] = useState<number | null>(null)
  const [loanFormData, setLoanFormData] = useState<Partial<Loan>>({
    sl_code: undefined, ln_type: "", emp_ln_date: "", emp_ln_grant: 0, emp_ln_interest: 0,
    emp_ln_term: 0, emp_ln_status: "Actif",
  })

  const [editingSanctionCode, setEditingSanctionCode] = useState<number | null>(null)
  const [sanctionFormData, setSanctionFormData] = useState<Partial<EmployeeSanction>>({
    sanc_code: "", sanc_name: "", emp_sanc_date: "", sanc_comment: "",
  })

  const [editingLeaveCode, setEditingLeaveCode] = useState<number | null>(null)
  const [leaveFormData, setLeaveFormData] = useState<Partial<LeaveRequest>>({
    leave_code: "", leave_name: "", emp_lv_sdate: "", emp_lv_edate: "", emp_lv_duration: 0, status: "Soumis",
  })

  const [errors, setErrors] = useState<FormErrors>({})

  // --- Chargement des données ---

  const loadEmployee = useCallback(async () => {
    const full: EmployeeFull = await getEmployeeFull(empCode)

    setFormData({
      emp_code: full.empCode,
      emp_firstname: full.empFirstname,
      emp_lastname: full.empLastname,
      emp_phone1: full.empPhone1,
      emp_phone2: full.empPhone2 || "",
      emp_email: full.empEmail || "",
      emp_bloodg: full.empBloodg || "",
      emp_mstatus: full.empMstatus,
      emp_id: full.empId,
      emp_id_type: full.empIdType,
      emp_sex: full.empSex,
      emp_hiring_date: toDateInput(full.empHiringDate),
      emp_birth_date: toDateInput(full.empBirthDate),
      emp_status: full.empStatus,
    })

    if (full.contactUrgence) {
      setEmergencyContact({
        contact_fname: full.contactUrgence.contactFname,
        contact_lname: full.contactUrgence.contactLname,
        contact_number: full.contactUrgence.contactNumber,
        contact_link: full.contactUrgence.contactLink,
      })
    }

    if (full.healthStatus) {
      setHealthStatus({
        allergy: full.healthStatus.allergy,
        allergy_list: full.healthStatus.allergyList || "",
        med_purpose: full.healthStatus.medPurpose || "",
      })
    }

    const firstDoctor = full.doctors?.[0]
    if (firstDoctor) {
      setDoctorCode(firstDoctor.docCode)
      setDoctorInfo({ doc_name: firstDoctor.docName, doc_phone: firstDoctor.docPhone, doc_address: "" })
    } else {
      setDoctorCode(null)
    }

    setAddressCode(full.addressCode ?? null)
    if (full.addressCode) {
      try {
        const addr: BackendAddress = await getAddressById(full.addressCode)
        setAddress({
          add_street1: addr.street1 || "",
          add_street2: addr.street2 || "",
          add_city: addr.city || "",
          add_state: addr.state || "",
          add_country: addr.country || "",
        })
      } catch {
        // L'adresse liée n'a pas pu être chargée ; le formulaire reste vide.
      }
    }

    setDependents((full.dependents || []).map((d) => ({
      dep_code: d.depCode, dep_fname: d.depFname, dep_lname: d.depLname, dep_sex: d.depSex,
      dep_birthdate: toDateInput(d.depBirthdate), dep_link: d.depLink, dep_phone: d.depPhone, dep_email: d.depEmail,
    })))

    setQualifications((full.qualifications || []).map((q) => ({
      q_code: q.qCode, emp_study: q.empStudy, study_sdate: toMonthInput(q.studySdate),
      study_edate: toMonthInput(q.studyEdate), study_duration: q.studyDuration, study_grade: q.studyGrade,
    })))

    setExperiences((full.experiences || []).map((e) => ({
      exp_code: e.expCode, exp_sdate: toMonthInput(e.expSdate), exp_edate: toMonthInput(e.expEdate),
      exp_title: e.expTitle, employer_name: e.employerName, employer_area: e.employerArea, employer_country: e.employerCountry,
    })))

    setSalaries((full.salaries || []).map((s) => ({
      emp_sal_code: s.empSalCode, emp_sal_sdate: toDateInput(s.empSalSdate), emp_sal_type: s.empSalType, emp_sal_frequency: s.empSalFrequency || "Mensuel", emp_sal_amount: s.empSalAmount,
    })))

    const lastOnboarding = (full.onboardings || [])[full.onboardings.length - 1]
    setOnboarding(lastOnboarding ? {
      emp_onb_date: toDateInput(lastOnboarding.empOnbDate), emp_sal_code: lastOnboarding.empSalCode, emp_onb_comment: lastOnboarding.empOnbComment,
    } : null)

    setPromotions((full.promotions || []).map((p) => ({
      emp_prom_code: p.empPromCode, funct_code: p.functCode, funct_name: p.functionName || "",
      emp_sal_code: p.empSalCode, emp_prom_sdate: toDateInput(p.empPromSdate), emp_prom_comment: p.empPromComment,
    })))

    setOffboarding(full.offboarding ? {
      emp_off_date: toDateInput(full.offboarding.empOffDate), emp_off_reason: full.offboarding.empOffReason, emp_off_comment: full.offboarding.empOffComment,
    } : null)

    return full
  }, [empCode])

  const loadAssignments = useCallback(async () => {
    const items = await getAssignmentsForEmployee(empCode)
    setAssignments(items.map((a) => ({
      ass_code: a.assCode, station_code: a.stationCode, station_name: a.stationName || "",
      ass_date: toDateInput(a.assDate), ass_status: a.assStatus, ass_comment: a.assComment,
    })))
  }, [empCode])

  const loadLoans = useCallback(async () => {
    const items = await getLoansForEmployee(empCode)
    setLoans(items.map((l) => ({
      emp_ln_code: l.empLnCode, sl_code: l.slCode, ln_type: l.slName, emp_ln_date: toDateInput(l.empLnDate),
      emp_ln_grant: l.empLnGrant, emp_ln_interest: l.empLnInterest, emp_ln_debt: l.empLnDebt,
      emp_ln_term: l.empLnTerm, emp_ln_levy: l.empLnLevy, emp_ln_status: l.empLnStatus,
    })))
  }, [empCode])

  const loadSanctions = useCallback(async () => {
    const items = await getSanctionsForEmployee(empCode)
    setSanctions(items.map((s) => ({
      emp_sanc_code: s.empSancCode, sanc_code: s.sancCode, sanc_name: s.sancName || "",
      emp_sanc_date: toDateInput(s.empSancDate), sanc_comment: s.sancComment,
    })))
  }, [empCode])

  const loadLeaves = useCallback(async () => {
    const [items, balance] = await Promise.all([
      getLeavesForEmployee(empCode),
      getLeaveBalanceForEmployee(empCode).catch(() => null),
    ])
    setLeaveRequests(items.map((l) => ({
      emp_lv_code: l.empLvCode, leave_code: l.leaveCode, leave_name: l.leaveName || "",
      emp_lv_sdate: toDateInput(l.empLvSdate), emp_lv_edate: toDateInput(l.empLvEdate),
      emp_lv_duration: l.empLvDuration, status: l.status,
    })))
    if (balance) {
      setLeaveBalance({
        emp_lv_alloc: balance.empLvAlloc, emp_effec_lv: balance.empEffecLv,
        emp_lv_cons: balance.empLvCons, emp_lv_bal: balance.empLvBal, emp_leave_status: balance.empLeaveStatus,
      })
    }
  }, [empCode])

  const loadSchedules = useCallback(async () => {
    const items = await getSchedulesForEmployee(empCode, "2000-01-01", "2100-01-01")
    setSchedules(items.map((s) => ({
      emp_sched: s.empSchedCode, sched_name: s.schedName, sched_date: toDateInput(s.schedDate), sched_remark: s.schedRemark,
    })))
  }, [empCode])

  useEffect(() => {
    if (!empCode) {
      setLoadError(t("Aucun code employé fourni."))
      setLoading(false)
      return
    }

    setLoading(true)
    setLoadError(null)

    Promise.all([
      loadEmployee(),
      loadAssignments(),
      loadLoans(),
      loadSanctions(),
      loadLeaves(),
      loadSchedules(),
      getWorkStations().catch(() => [] as WorkStation[]),
      getLoanTypes().catch(() => [] as LoanType[]),
      getSanctionTypes().catch(() => [] as SanctionType[]),
      getLeaveTypes().catch(() => [] as LeaveType[]),
      getScheduleTypes().catch(() => [] as ScheduleType[]),
      getFunctions().catch(() => [] as FunctionItem[]),
    ])
      .then(([, , , , , , stationList, loanTypeList, sanctionTypeList, leaveTypeList, scheduleTypeList, functionList]) => {
        setStations(stationList)
        setLoanTypes(loanTypeList)
        setSanctionTypes(sanctionTypeList)
        setLeaveTypes(leaveTypeList)
        setScheduleTypes(scheduleTypeList)
        setFunctions(functionList)
      })
      .catch((err) => setLoadError(getErrorMessage(err, t("Impossible de charger les données de l'employé."))))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empCode])

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}
    if (!formData.emp_code.trim()) newErrors.emp_code = t("Code requis")
    if (!formData.emp_firstname.trim()) newErrors.emp_firstname = t("Prénom requis")
    if (!formData.emp_lastname.trim()) newErrors.emp_lastname = t("Nom requis")
    if (!formData.emp_phone1.trim()) newErrors.emp_phone1 = t("Téléphone requis")
    if (!formData.emp_bloodg) newErrors.emp_bloodg = t("Groupe sanguin requis")
    if (!formData.emp_mstatus) newErrors.emp_mstatus = t("Statut matrimonial requis")
    if (!formData.emp_id.trim()) newErrors.emp_id = t("ID requis")
    if (!formData.emp_id_type) newErrors.emp_id_type = t("Type ID requis")
    if (!formData.emp_sex) newErrors.emp_sex = t("Sexe requis")
    if (!formData.emp_hiring_date) newErrors.emp_hiring_date = t("Date d'emploi requise")
    if (!formData.emp_birth_date) newErrors.emp_birth_date = t("Date de naissance requise")
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleModifie = () => {
    setIsEditing(true)
    setSaved(false)
  }

  // Sauvegarde combinée pour la section "Informations personnelles" : le mode édition est
  // global à toute la section (personal/contact/adresse/santé), donc le bouton "Sauvegarde"
  // de n'importe lequel de ces sous-onglets persiste l'ensemble de ce qui a pu être modifié.
  const handleSave = async () => {
    if (!validateForm()) return
    setBusy(true)
    try {
      await updateEmployee(formData.emp_code, {
        emp_firstname: formData.emp_firstname,
        emp_lastname: formData.emp_lastname,
        emp_phone1: formData.emp_phone1,
        emp_phone2: formData.emp_phone2,
        emp_email: formData.emp_email,
        emp_bloodg: formData.emp_bloodg,
        emp_mstatus: formData.emp_mstatus,
      })

      if (emergencyContact.contact_fname || emergencyContact.contact_lname) {
        await addContactUrgence(empCode, {
          contactFname: emergencyContact.contact_fname,
          contactLname: emergencyContact.contact_lname,
          contactNumber: emergencyContact.contact_number,
          contactLink: emergencyContact.contact_link,
        })
      }

      await saveHealthStatus(empCode, {
        allergy: healthStatus.allergy,
        allergyList: healthStatus.allergy_list,
        medPurpose: healthStatus.med_purpose,
        docCode: doctorCode ?? undefined,
      })

      if (doctorInfo.doc_name.trim()) {
        if (doctorCode) {
          await updateDoctor(doctorCode, { docName: doctorInfo.doc_name, docPhone: doctorInfo.doc_phone })
        } else {
          await createDoctor({ empCode, docName: doctorInfo.doc_name, docPhone: doctorInfo.doc_phone })
        }
      }

      if (addressCode) {
        await updateAddress(addressCode, {
          street1: address.add_street1,
          street2: address.add_street2,
          city: address.add_city,
          state: address.add_state,
          country: address.add_country,
        })
      }

      await loadEmployee()
      setSaved(true)
      setIsEditing(false)
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de la sauvegarde.")))
    } finally {
      setBusy(false)
    }
  }

  const handleClose = () => {
    navigate("/hr/employees/list")
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }))
  }

  // --- Dépendants (ajout uniquement - aucune route de mise à jour/suppression côté backend) ---

  const handleClearDependentForm = () => {
    setDependentFormData({ dep_fname: "", dep_lname: "", dep_sex: "Homme", dep_birthdate: "", dep_link: "", dep_phone: "", dep_email: "" })
  }

  const handleSaveDependent = async () => {
    if (!dependentFormData.dep_fname || !dependentFormData.dep_lname || !dependentFormData.dep_birthdate || !dependentFormData.dep_link) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      await addDependent(empCode, {
        depFname: dependentFormData.dep_fname, depLname: dependentFormData.dep_lname, depSex: dependentFormData.dep_sex || "Homme",
        depBirthdate: dependentFormData.dep_birthdate, depLink: dependentFormData.dep_link,
        depPhone: dependentFormData.dep_phone, depEmail: dependentFormData.dep_email,
      })
      await loadEmployee()
      handleClearDependentForm()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de l'ajout du dépendant.")))
    } finally {
      setBusy(false)
    }
  }

  // --- Qualifications (ajout uniquement) ---

  const handleClearQualificationForm = () => {
    setQualificationFormData({ emp_study: "", study_sdate: "", study_edate: "", study_duration: "", study_grade: "" })
  }

  const handleSaveQualification = async () => {
    if (!qualificationFormData.emp_study || !qualificationFormData.study_sdate || !qualificationFormData.study_edate || !qualificationFormData.study_duration || !qualificationFormData.study_grade) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      await addQualification(empCode, {
        empStudy: qualificationFormData.emp_study, studySdate: qualificationFormData.study_sdate,
        studyEdate: qualificationFormData.study_edate, studyDuration: qualificationFormData.study_duration,
        studyGrade: qualificationFormData.study_grade,
      })
      await loadEmployee()
      handleClearQualificationForm()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de l'ajout de la qualification.")))
    } finally {
      setBusy(false)
    }
  }

  // --- Expériences (ajout uniquement) ---

  const handleClearExperienceForm = () => {
    setExperienceFormData({ exp_sdate: "", exp_edate: "", exp_title: "", employer_name: "", employer_area: "", employer_country: "" })
  }

  const handleSaveExperience = async () => {
    if (!experienceFormData.exp_sdate || !experienceFormData.exp_edate || !experienceFormData.exp_title || !experienceFormData.employer_name || !experienceFormData.employer_area || !experienceFormData.employer_country) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      await addExperience(empCode, {
        expSdate: experienceFormData.exp_sdate, expEdate: experienceFormData.exp_edate, expTitle: experienceFormData.exp_title,
        employerName: experienceFormData.employer_name, employerArea: experienceFormData.employer_area, employerCountry: experienceFormData.employer_country,
      })
      await loadEmployee()
      handleClearExperienceForm()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de l'ajout de l'expérience.")))
    } finally {
      setBusy(false)
    }
  }

  // --- Intégration (POST upsert côté backend) ---

  const handleDisplayOnboarding = (onb: Onboarding) => {
    setEditingOnboarding(true)
    setOnboardingFormData(onb)
  }

  const handleClearOnboardingForm = () => {
    setEditingOnboarding(false)
    setOnboardingFormData({ emp_onb_date: "", emp_sal_code: undefined, emp_onb_comment: "" })
  }

  const handleSaveOnboarding = async () => {
    if (!onboardingFormData.emp_onb_date || !onboardingFormData.emp_sal_code) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      await onboardEmployee(empCode, {
        empOnbDate: onboardingFormData.emp_onb_date, empSalCode: onboardingFormData.emp_sal_code, empOnbComment: onboardingFormData.emp_onb_comment,
      })
      await loadEmployee()
      handleClearOnboardingForm()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de l'intégration.")))
    } finally {
      setBusy(false)
    }
  }

  // --- Promotions (ajout uniquement) ---

  const handleClearPromotionForm = () => {
    setPromotionFormData({ funct_code: undefined, emp_sal_code: undefined, emp_prom_sdate: "", emp_prom_comment: "" })
  }

  const handleSavePromotion = async () => {
    if (!promotionFormData.funct_code || !promotionFormData.emp_sal_code || !promotionFormData.emp_prom_sdate) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      await promoteEmployee(empCode, {
        functCode: promotionFormData.funct_code, empSalCode: promotionFormData.emp_sal_code,
        empPromSdate: promotionFormData.emp_prom_sdate, empPromComment: promotionFormData.emp_prom_comment,
      })
      await loadEmployee()
      handleClearPromotionForm()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de la promotion.")))
    } finally {
      setBusy(false)
    }
  }

  // --- Affectations (CRUD complet) ---

  const handleDisplayAssignment = (ass: Assignment) => {
    setEditingAssignmentCode(ass.ass_code)
    setAssignmentFormData(ass)
  }

  const handleClearAssignmentForm = () => {
    setEditingAssignmentCode(null)
    setAssignmentFormData({ station_code: "", station_name: "", ass_date: "", ass_status: "Actif", ass_comment: "" })
  }

  const handleSaveAssignment = async () => {
    if (!assignmentFormData.station_code || !assignmentFormData.ass_date) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      if (editingAssignmentCode) {
        await updateEmployeeAssignment(editingAssignmentCode, {
          assDate: assignmentFormData.ass_date, assStatus: assignmentFormData.ass_status, assComment: assignmentFormData.ass_comment,
        })
      } else {
        await createEmployeeAssignment({
          empCode, stationCode: assignmentFormData.station_code, assDate: assignmentFormData.ass_date,
          assStatus: assignmentFormData.ass_status, assComment: assignmentFormData.ass_comment,
        })
      }
      await loadAssignments()
      handleClearAssignmentForm()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de l'enregistrement de l'affectation.")))
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteAssignment = async (code: number) => {
    if (!confirm(t("Voulez-vous vraiment supprimer cette affectation?"))) return
    setBusy(true)
    try {
      await deleteEmployeeAssignment(code)
      await loadAssignments()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de la suppression.")))
    } finally {
      setBusy(false)
    }
  }

  // --- Horaire (ajout et mise à jour ; pas de suppression côté backend) ---

  const handleDisplaySchedule = (sched: EmployeeSchedule) => {
    setEditingScheduleCode(sched.emp_sched)
    setScheduleFormData(sched)
  }

  const handleClearScheduleForm = () => {
    setEditingScheduleCode(null)
    setScheduleFormData({ sched_name: "", sched_date: "", sched_remark: "" })
  }

  const handleSaveSchedule = async () => {
    if (!scheduleFormData.sched_name || !scheduleFormData.sched_date) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      if (editingScheduleCode && editingScheduleCode !== -1) {
        const st = scheduleTypes.find((s) => s.schedName === scheduleFormData.sched_name)
        await updateEmployeeSchedule(editingScheduleCode, {
          schedName: scheduleFormData.sched_name, schedDate: scheduleFormData.sched_date,
          startTime: st?.schedStartTime || "08:00:00", endTime: st?.schedEndTime || "16:00:00",
          schedRemark: scheduleFormData.sched_remark,
        })
      } else {
        await assignScheduleToEmployee({ empCode, schedName: scheduleFormData.sched_name, schedDate: scheduleFormData.sched_date })
        // Le remark n'est pas accepté à la création par le backend : on l'applique par une
        // mise à jour immédiate si l'utilisateur en a saisi un.
        if (scheduleFormData.sched_remark) {
          const refreshed = await getSchedulesForEmployee(empCode, "2000-01-01", "2100-01-01")
          const created = refreshed
            .filter((s) => s.schedName === scheduleFormData.sched_name && s.schedDate.slice(0, 10) === scheduleFormData.sched_date)
            .sort((a, b) => b.empSchedCode - a.empSchedCode)[0]
          if (created) {
            await updateEmployeeSchedule(created.empSchedCode, {
              schedName: created.schedName, schedDate: scheduleFormData.sched_date,
              startTime: created.startTime, endTime: created.endTime, schedRemark: scheduleFormData.sched_remark,
            })
          }
        }
      }
      await loadSchedules()
      handleClearScheduleForm()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de l'enregistrement de l'horaire.")))
    } finally {
      setBusy(false)
    }
  }

  // --- Historique salarial (CRUD complet) ---

  const handleDisplaySalary = (sal: Salary) => {
    setEditingSalaryCode(sal.emp_sal_code)
    setSalaryFormData(sal)
  }

  const handleClearSalaryForm = () => {
    setEditingSalaryCode(null)
    setSalaryFormData({ emp_sal_sdate: "", emp_sal_type: "Mois", emp_sal_frequency: "Mensuel", emp_sal_amount: 0 })
  }

  const handleSaveSalary = async () => {
    if (!salaryFormData.emp_sal_sdate || !salaryFormData.emp_sal_type || !salaryFormData.emp_sal_amount) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      if (editingSalaryCode) {
        await updateEmployeeSalary(editingSalaryCode, {
          empSalSdate: salaryFormData.emp_sal_sdate, empSalType: salaryFormData.emp_sal_type, empSalFrequency: salaryFormData.emp_sal_frequency, empSalAmount: salaryFormData.emp_sal_amount,
        })
      } else {
        await createEmployeeSalary({
          empCode, empSalSdate: salaryFormData.emp_sal_sdate, empSalType: salaryFormData.emp_sal_type, empSalFrequency: salaryFormData.emp_sal_frequency, empSalAmount: salaryFormData.emp_sal_amount,
        })
      }
      await loadEmployee()
      handleClearSalaryForm()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de l'enregistrement du salaire.")))
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteSalary = async (code: number) => {
    if (!confirm(t("Voulez-vous vraiment supprimer ce salaire?"))) return
    setBusy(true)
    try {
      await deleteEmployeeSalary(code)
      await loadEmployee()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de la suppression.")))
    } finally {
      setBusy(false)
    }
  }

  // --- Prêts et avances (CRUD complet) ---

  const handleDisplayLoan = (loan: Loan) => {
    setEditingLoanCode(loan.emp_ln_code)
    setLoanFormData(loan)
  }

  const handleClearLoanForm = () => {
    setEditingLoanCode(null)
    setLoanFormData({ sl_code: undefined, ln_type: "", emp_ln_date: "", emp_ln_grant: 0, emp_ln_interest: 0, emp_ln_term: 0, emp_ln_status: "Actif" })
  }

  const handleSaveLoan = async () => {
    if (editingLoanCode) {
      setBusy(true)
      try {
        await updateEmployeeLoan(editingLoanCode, { empLnStatus: loanFormData.emp_ln_status })
        await loadLoans()
        handleClearLoanForm()
      } catch (err) {
        alert(getErrorMessage(err, t("Erreur lors de la mise à jour du prêt.")))
      } finally {
        setBusy(false)
      }
      return
    }
    if (!loanFormData.sl_code || !loanFormData.emp_ln_date || !loanFormData.emp_ln_grant || !loanFormData.emp_ln_term) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      await createEmployeeLoan({
        empCode, slCode: loanFormData.sl_code, empLnDate: loanFormData.emp_ln_date, empLnGrant: loanFormData.emp_ln_grant,
        empLnInterest: loanFormData.emp_ln_interest || 0, empLnTerm: loanFormData.emp_ln_term,
      })
      await loadLoans()
      handleClearLoanForm()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de la création du prêt.")))
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteLoan = async (code: number) => {
    if (!confirm(t("Voulez-vous vraiment supprimer ce prêt?"))) return
    setBusy(true)
    try {
      await deleteEmployeeLoan(code)
      await loadLoans()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de la suppression.")))
    } finally {
      setBusy(false)
    }
  }

  // --- Sanctions (CRUD complet) ---

  const handleDisplaySanction = (sanc: EmployeeSanction) => {
    setEditingSanctionCode(sanc.emp_sanc_code)
    setSanctionFormData(sanc)
  }

  const handleClearSanctionForm = () => {
    setEditingSanctionCode(null)
    setSanctionFormData({ sanc_code: "", sanc_name: "", emp_sanc_date: "", sanc_comment: "" })
  }

  const handleSaveSanction = async () => {
    if (!sanctionFormData.sanc_code || !sanctionFormData.emp_sanc_date) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      if (editingSanctionCode) {
        await updateEmployeeSanction(editingSanctionCode, { empSancDate: sanctionFormData.emp_sanc_date, sancComment: sanctionFormData.sanc_comment })
      } else {
        await createEmployeeSanction({ empCode, sancCode: sanctionFormData.sanc_code, empSancDate: sanctionFormData.emp_sanc_date, sancComment: sanctionFormData.sanc_comment })
      }
      await loadSanctions()
      handleClearSanctionForm()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de l'enregistrement de la sanction.")))
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteSanction = async (code: number) => {
    if (!confirm(t("Voulez-vous vraiment supprimer cette sanction?"))) return
    setBusy(true)
    try {
      await deleteEmployeeSanction(code)
      await loadSanctions()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de la suppression.")))
    } finally {
      setBusy(false)
    }
  }

  // --- Congés (CRUD complet) ---

  const handleDisplayLeave = (leave: LeaveRequest) => {
    setEditingLeaveCode(leave.emp_lv_code)
    setLeaveFormData(leave)
  }

  const handleClearLeaveForm = () => {
    setEditingLeaveCode(null)
    setLeaveFormData({ leave_code: "", leave_name: "", emp_lv_sdate: "", emp_lv_edate: "", emp_lv_duration: 0, status: "Soumis" })
  }

  const handleSaveLeave = async () => {
    if (!leaveFormData.leave_code || !leaveFormData.emp_lv_sdate || !leaveFormData.emp_lv_edate) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      if (editingLeaveCode) {
        await updateEmployeeLeave(editingLeaveCode, {
          empLvSdate: leaveFormData.emp_lv_sdate, empLvEdate: leaveFormData.emp_lv_edate, status: leaveFormData.status,
        })
      } else {
        await createEmployeeLeave({
          empCode, leaveCode: leaveFormData.leave_code, empLvSdate: leaveFormData.emp_lv_sdate, empLvEdate: leaveFormData.emp_lv_edate,
        })
      }
      await loadLeaves()
      handleClearLeaveForm()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de l'enregistrement du congé.")))
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteLeave = async (code: number) => {
    if (!confirm(t("Voulez-vous vraiment supprimer cette demande de congé?"))) return
    setBusy(true)
    try {
      await deleteEmployeeLeave(code)
      await loadLeaves()
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de la suppression.")))
    } finally {
      setBusy(false)
    }
  }

  // --- Départ / Cessation (ajout uniquement) ---

  const handleSaveOffboarding = async () => {
    if (!offboarding?.emp_off_date || !offboarding?.emp_off_reason) {
      alert(t("Champ vide ou saisie invalide."))
      return
    }
    setBusy(true)
    try {
      await offboardEmployee(empCode, { empOffDate: offboarding.emp_off_date, empOffReason: offboarding.emp_off_reason, empOffComment: offboarding.emp_off_comment })
      await loadEmployee()
      setSaved(true)
    } catch (err) {
      alert(getErrorMessage(err, t("Erreur lors de l'enregistrement du départ.")))
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f5f5] p-8 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <Loader2 className="w-6 h-6 animate-spin" />
          {t("Chargement de l'employé...")}
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#f5f5f5] p-8">
        <div className="max-w-3xl mx-auto">
          <Alert className="bg-red-50 border-red-200">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-700">{loadError}</AlertDescription>
          </Alert>
          <Button className="mt-4" variant="outline" onClick={handleClose}>{t("Retour à la liste")}</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#111827] mb-2">{t("Modification Employé")} - {formData.emp_firstname} {formData.emp_lastname}</h1>
          <p className="text-gray-600">{t("Code")}: {formData.emp_code} | {t("Statut")}: <span className={formData.emp_status === "Actif" ? "text-green-600" : "text-red-600"}>{formData.emp_status}</span></p>
        </div>
        <Card className="p-6 border-gray-300">
          <Tabs className="w-full max-w-6xl mx-auto" defaultValue="personalInformation">
            <TabsList>
              <TabsTrigger value="personalInformation">{t("Informations personnelles")}</TabsTrigger>
              <TabsTrigger value="carreer">{t("Carrière")}</TabsTrigger>
              <TabsTrigger value="work">{t("Travail & Rémunération")}</TabsTrigger>
              <TabsTrigger value="autres">{t("Autres")}</TabsTrigger>
            </TabsList>

            <TabsContent value="personalInformation">
              <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
                <Tabs defaultValue="personal">
                  <TabsList>
                    <TabsTrigger value="personal">{t("Personal Info")}</TabsTrigger>
                    <TabsTrigger value="contact">{t("Urgence")}</TabsTrigger>
                    <TabsTrigger value="address">{t("Adresse")}</TabsTrigger>
                    <TabsTrigger value="health">{t("Santé")}</TabsTrigger>
                    <TabsTrigger value="family">{t("Dépendants")}</TabsTrigger>
                  </TabsList>
                  {/* Personal Information Tab */}
                  <TabsContent value="personal">
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Code Employé")}</label>
                          <Input value={formData.emp_code} disabled className="bg-gray-100 text-gray-600" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Prénom")}</label>
                          <Input
                            value={formData.emp_firstname}
                            onChange={(e) => handleInputChange("emp_firstname", e.target.value)}
                            disabled={!isEditing}
                            className={`${errors.emp_firstname ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                          />
                          {errors.emp_firstname && isEditing && (<p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Nom")}</label>
                          <Input
                            value={formData.emp_lastname}
                            onChange={(e) => handleInputChange("emp_lastname", e.target.value)}
                            disabled={!isEditing}
                            className={`${errors.emp_lastname ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                          />
                          {errors.emp_lastname && isEditing && (<p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>)}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Téléphone 1")}</label>
                          <Input
                            value={formData.emp_phone1}
                            onChange={(e) => handleInputChange("emp_phone1", e.target.value)}
                            disabled={!isEditing}
                            className={`${errors.emp_phone1 ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                          />
                          {errors.emp_phone1 && isEditing && (<p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Téléphone 2")}</label>
                          <Input value={formData.emp_phone2 || ""} onChange={(e) => handleInputChange("emp_phone2", e.target.value)} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Email")}</label>
                          <Input value={formData.emp_email || ""} onChange={(e) => handleInputChange("emp_email", e.target.value)} disabled={!isEditing} type="email" className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Groupe Sanguin")}</label>
                          <Select value={formData.emp_bloodg} onValueChange={(value) => isEditing && handleInputChange("emp_bloodg", value)} disabled={!isEditing}>
                            <SelectTrigger disabled={!isEditing} className={`${errors.emp_bloodg ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (<SelectItem key={bg} value={bg}>{bg}</SelectItem>))}
                            </SelectContent>
                          </Select>
                          {errors.emp_bloodg && isEditing && (<p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>)}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Statut Matrimonial")}</label>
                          <Select value={formData.emp_mstatus} onValueChange={(value) => isEditing && handleInputChange("emp_mstatus", value)} disabled={!isEditing}>
                            <SelectTrigger disabled={!isEditing} className={`${errors.emp_mstatus ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {["Marié(e)", "Célibataire", "Veuf(ve)", "Union Libre", "Divorcé(e)", "Séparé(e)"].map((s) => (<SelectItem key={s} value={s}>{t(s)}</SelectItem>))}
                            </SelectContent>
                          </Select>
                          {errors.emp_mstatus && isEditing && (<p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Numéro d'identité")}</label>
                          <Input value={formData.emp_id} disabled className="bg-gray-100 text-gray-600" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Type d'identité")}</label>
                          <Input value={formData.emp_id_type} disabled className="bg-gray-100 text-gray-600" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Sexe")}</label>
                          <Input value={formData.emp_sex} disabled className="bg-gray-100 text-gray-600" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Date d'embauche")}</label>
                          <Input value={formData.emp_hiring_date} disabled type="date" className="bg-gray-100 text-gray-600" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">{t("Date de naissance")}</label>
                        <Input value={formData.emp_birth_date} disabled type="date" className="bg-gray-100 text-gray-600" />
                      </div>
                      <p className="text-xs text-gray-500">
                        {t("Le code employé, l'identité, le sexe et les dates d'embauche/naissance ne sont pas modifiables (non pris en charge par l'API de mise à jour).")}
                      </p>

                      {saved && (<div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">{t("Employé modifié avec succès!")}</div>)}

                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Emergency Contact Tab */}
                  <TabsContent value="contact">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">{t("Contact d'Urgence")}</h3>
                      <Alert className="bg-yellow-50 border-yellow-200">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-700">
                          {t("Le backend n'expose pas de route de mise à jour pour le contact d'urgence : chaque sauvegarde crée un nouvel enregistrement plutôt que de modifier l'existant.")}
                        </AlertDescription>
                      </Alert>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Prénom")}</label>
                          <Input value={emergencyContact.contact_fname} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setEmergencyContact({ ...emergencyContact, contact_fname: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Nom")}</label>
                          <Input value={emergencyContact.contact_lname} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setEmergencyContact({ ...emergencyContact, contact_lname: e.target.value })} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Téléphone")}</label>
                          <Input value={emergencyContact.contact_number} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setEmergencyContact({ ...emergencyContact, contact_number: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Lien de Parenté")}</label>
                          <Select value={emergencyContact.contact_link} onValueChange={(value) => isEditing && setEmergencyContact({ ...emergencyContact, contact_link: value })} disabled={!isEditing}>
                            <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {["Père", "Mère", "Epoux(se)", "Fils", "Fille", "Oncle", "Tante", "Cousin(e)", "Grand Parent", "Autre"].map(link => (
                                <SelectItem key={link} value={link}>{t(link)}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Address Tab */}
                  <TabsContent value="address">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">{t("Adresse de Résidence")}</h3>
                      {!addressCode ? (
                        <Alert className="bg-yellow-50 border-yellow-200">
                          <AlertCircle className="h-4 w-4 text-yellow-600" />
                          <AlertDescription className="text-yellow-700">
                            {t("Cet employé n'a aucune adresse liée, et le backend n'expose pas de route permettant d'en lier une nouvelle depuis cette page (la création d'employé n'envoie pas d'AddressCode).")}
                          </AlertDescription>
                        </Alert>
                      ) : (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-2">{t("Adresse Ligne 1 *")}</label>
                            <Input value={address.add_street1} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setAddress({ ...address, add_street1: e.target.value })} />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-2">{t("Adresse Ligne 2")}</label>
                            <Input value={address.add_street2 || ""} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setAddress({ ...address, add_street2: e.target.value })} />
                          </div>
                          <div className="grid grid-cols-2 gap-6">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-2">{t("Ville *")}</label>
                              <Input value={address.add_city} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setAddress({ ...address, add_city: e.target.value })} />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-2">{t("État/Province *")}</label>
                              <Input value={address.add_state} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setAddress({ ...address, add_state: e.target.value })} />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-2">{t("Pays *")}</label>
                            <Input value={address.add_country} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setAddress({ ...address, add_country: e.target.value })} />
                          </div>
                        </>
                      )}
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Health Tab */}
                  <TabsContent value="health">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">{t("État de Santé")}</h3>
                      <div className="flex items-center gap-3">
                        <Checkbox checked={healthStatus.allergy} onCheckedChange={(checked) => isEditing && setHealthStatus({ ...healthStatus, allergy: checked as boolean })} disabled={!isEditing} />
                        <label className="text-sm font-medium text-[#111827]">{t("A des allergies")}</label>
                      </div>
                      {healthStatus.allergy && (
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Liste des Allergies")}</label>
                          <Textarea value={healthStatus.allergy_list} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setHealthStatus({ ...healthStatus, allergy_list: e.target.value })} />
                        </div>
                      )}
                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">{t("Sous médication pour (optionnel)")}</label>
                        <div className="grid grid-cols-2 gap-3 mt-2">
                          {["Cholestérol", "Hypertension", "Diabète", "Coeur"].map((med) => (
                            <div key={med} className="flex items-center gap-2">
                              <Checkbox
                                checked={healthStatus.med_purpose.includes(med)}
                                onCheckedChange={(checked) => {
                                  if (!isEditing) return
                                  const purposes = healthStatus.med_purpose.split(", ").filter(p => p)
                                  if (checked) setHealthStatus({ ...healthStatus, med_purpose: [...purposes, med].join(", ") })
                                  else setHealthStatus({ ...healthStatus, med_purpose: purposes.filter(p => p !== med).join(", ") })
                                }}
                                disabled={!isEditing}
                              />
                              <label className="text-sm text-[#111827]">{t(med)}</label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-[#111827] pt-4">{t("Médecin Traitant")}</h3>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Nom du Médecin")}</label>
                          <Input value={doctorInfo.doc_name} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setDoctorInfo({ ...doctorInfo, doc_name: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">{t("Téléphone")}</label>
                          <Input value={doctorInfo.doc_phone} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setDoctorInfo({ ...doctorInfo, doc_phone: e.target.value })} />
                        </div>
                      </div>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Family Tab */}
                  <TabsContent value="family">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">{t("Dépendants")} ({dependents.length})</h3>
                      </div>
                      <Alert className="bg-yellow-50 border-yellow-200">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-700">
                          {t("Le backend ne permet que l'ajout de dépendants : la modification et la suppression ne sont pas disponibles (aucune route correspondante).")}
                        </AlertDescription>
                      </Alert>

                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{t("Ajouter Dépendant")}</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Prénom *")}</label>
                            <Input disabled={!isEditing} value={dependentFormData.dep_fname || ""} onChange={(e) => setDependentFormData({ ...dependentFormData, dep_fname: e.target.value })} placeholder={t("Prénom")} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Nom *")}</label>
                            <Input disabled={!isEditing} value={dependentFormData.dep_lname || ""} onChange={(e) => setDependentFormData({ ...dependentFormData, dep_lname: e.target.value })} placeholder={t("Nom")} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Sexe *")}</label>
                            <Select value={dependentFormData.dep_sex || "Homme"} onValueChange={(value) => isEditing && setDependentFormData({ ...dependentFormData, dep_sex: value })} disabled={!isEditing}>
                              <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Homme">{t("Homme")}</SelectItem>
                                <SelectItem value="Femme">{t("Femme")}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date Naissance *")}</label>
                            <Input disabled={!isEditing} type="date" value={dependentFormData.dep_birthdate || ""} onChange={(e) => setDependentFormData({ ...dependentFormData, dep_birthdate: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Lien de Parenté *")}</label>
                            <Select value={dependentFormData.dep_link || ""} onValueChange={(value) => isEditing && setDependentFormData({ ...dependentFormData, dep_link: value })} disabled={!isEditing}>
                              <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {["Père", "Mère", "Epoux(se)", "Fils", "Fille", "Oncle", "Tante", "Cousin(e)", "Grand Parent", "Autre"].map(link => (<SelectItem key={link} value={link}>{t(link)}</SelectItem>))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Téléphone")}</label>
                            <Input disabled={!isEditing} value={dependentFormData.dep_phone || ""} onChange={(e) => setDependentFormData({ ...dependentFormData, dep_phone: e.target.value })} placeholder={t("Téléphone (optionnel)")} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Email")}</label>
                            <Input disabled={!isEditing} type="email" value={dependentFormData.dep_email || ""} onChange={(e) => setDependentFormData({ ...dependentFormData, dep_email: e.target.value })} placeholder={t("Email (optionnel)")} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || busy} onClick={handleSaveDependent} className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Ajouter")}</Button>
                        </div>
                      </Card>

                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t("Prénom")}</TableHead><TableHead>{t("Nom")}</TableHead><TableHead>{t("Sexe")}</TableHead><TableHead>{t("Date Naissance")}</TableHead><TableHead>{t("Lien")}</TableHead><TableHead>{t("Actions")}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {dependents.map((dep) => (
                            <TableRow key={dep.dep_code}>
                              <TableCell>{dep.dep_fname}</TableCell>
                              <TableCell>{dep.dep_lname}</TableCell>
                              <TableCell>{dep.dep_sex}</TableCell>
                              <TableCell>{dep.dep_birthdate}</TableCell>
                              <TableCell>{dep.dep_link}</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled title={t("Non disponible")}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled title={t("Non disponible")} className="text-red-600"><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </TabsContent>

            <TabsContent value="carreer">
              <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
                <Tabs defaultValue="qualifications">
                  <TabsList>
                    <TabsTrigger value="qualifications">{t("Formation")}</TabsTrigger>
                    <TabsTrigger value="experiences">{t("Expériences")}</TabsTrigger>
                    <TabsTrigger value="onboarding">{t("Intégration")}</TabsTrigger>
                    <TabsTrigger value="promotions">{t("Promotions")}</TabsTrigger>
                  </TabsList>
                  {/* Qualifications Tab */}
                  <TabsContent value="qualifications">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">{t("Qualifications")} ({qualifications.length})</h3>
                      <Alert className="bg-yellow-50 border-yellow-200">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-700">{t("Le backend ne permet que l'ajout de qualifications : la modification et la suppression ne sont pas disponibles.")}</AlertDescription>
                      </Alert>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{t("Ajouter Qualification")}</h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Étude *")}</label>
                            <Input disabled={!isEditing} value={qualificationFormData.emp_study || ""} onChange={(e) => setQualificationFormData({ ...qualificationFormData, emp_study: e.target.value })} placeholder={t("Domaine d'étude")} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date Début *")}</label>
                              <Input disabled={!isEditing} type="month" value={qualificationFormData.study_sdate || ""} onChange={(e) => setQualificationFormData({ ...qualificationFormData, study_sdate: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date Fin *")}</label>
                              <Input disabled={!isEditing} type="month" value={qualificationFormData.study_edate || ""} onChange={(e) => setQualificationFormData({ ...qualificationFormData, study_edate: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Durée *")}</label>
                              <Select value={qualificationFormData.study_duration || ""} onValueChange={(value) => isEditing && setQualificationFormData({ ...qualificationFormData, study_duration: value })} disabled={!isEditing}>
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {["Moins d'un an", "1-2 ans", "2-3 ans", "3-5 ans", "Plus de 5 ans"].map((d) => (<SelectItem key={d} value={d}>{t(d)}</SelectItem>))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Diplôme *")}</label>
                              <Select value={qualificationFormData.study_grade || ""} onValueChange={(value) => isEditing && setQualificationFormData({ ...qualificationFormData, study_grade: value })} disabled={!isEditing}>
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {["Certificat", "Diplôme", "Licence", "Master", "Doctorat"].map((g) => (<SelectItem key={g} value={g}>{t(g)}</SelectItem>))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || busy} onClick={handleSaveQualification} className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Ajouter")}</Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow><TableHead>{t("Étude")}</TableHead><TableHead>{t("Début")}</TableHead><TableHead>{t("Fin")}</TableHead><TableHead>{t("Durée")}</TableHead><TableHead>{t("Diplôme")}</TableHead><TableHead>{t("Actions")}</TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                          {qualifications.map((qual) => (
                            <TableRow key={qual.q_code}>
                              <TableCell>{qual.emp_study}</TableCell>
                              <TableCell>{qual.study_sdate}</TableCell>
                              <TableCell>{qual.study_edate}</TableCell>
                              <TableCell>{qual.study_duration}</TableCell>
                              <TableCell>{qual.study_grade}</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled title={t("Non disponible")}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled title={t("Non disponible")} className="text-red-600"><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Experiences Tab */}
                  <TabsContent value="experiences">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">{t("Expériences")} ({experiences.length})</h3>
                      <Alert className="bg-yellow-50 border-yellow-200">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-700">{t("Le backend ne permet que l'ajout d'expériences : la modification et la suppression ne sont pas disponibles.")}</AlertDescription>
                      </Alert>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{t("Ajouter Expérience")}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date Début *")}</label>
                              <Input disabled={!isEditing} type="month" value={experienceFormData.exp_sdate || ""} onChange={(e) => setExperienceFormData({ ...experienceFormData, exp_sdate: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date Fin *")}</label>
                              <Input disabled={!isEditing} type="month" value={experienceFormData.exp_edate || ""} onChange={(e) => setExperienceFormData({ ...experienceFormData, exp_edate: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Poste / Titre *")}</label>
                            <Input disabled={!isEditing} value={experienceFormData.exp_title || ""} onChange={(e) => setExperienceFormData({ ...experienceFormData, exp_title: e.target.value })} placeholder={t("Titre du poste")} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Employeur *")}</label>
                            <Input disabled={!isEditing} value={experienceFormData.employer_name || ""} onChange={(e) => setExperienceFormData({ ...experienceFormData, employer_name: e.target.value })} placeholder={t("Nom de l'employeur")} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Région / Ville *")}</label>
                              <Input disabled={!isEditing} value={experienceFormData.employer_area || ""} onChange={(e) => setExperienceFormData({ ...experienceFormData, employer_area: e.target.value })} placeholder={t("Région")} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Pays *")}</label>
                              <Input disabled={!isEditing} value={experienceFormData.employer_country || ""} onChange={(e) => setExperienceFormData({ ...experienceFormData, employer_country: e.target.value })} placeholder={t("Pays")} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || busy} onClick={handleSaveExperience} className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Ajouter")}</Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow><TableHead>{t("Début")}</TableHead><TableHead>{t("Fin")}</TableHead><TableHead>{t("Poste")}</TableHead><TableHead>{t("Employeur")}</TableHead><TableHead>{t("Région")}</TableHead><TableHead>{t("Pays")}</TableHead><TableHead>{t("Actions")}</TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                          {experiences.map((exp) => (
                            <TableRow key={exp.exp_code}>
                              <TableCell>{exp.exp_sdate}</TableCell>
                              <TableCell>{exp.exp_edate}</TableCell>
                              <TableCell>{exp.exp_title}</TableCell>
                              <TableCell>{exp.employer_name}</TableCell>
                              <TableCell>{exp.employer_area}</TableCell>
                              <TableCell>{exp.employer_country}</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled title={t("Non disponible")}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled title={t("Non disponible")} className="text-red-600"><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Onboarding Tab */}
                  <TabsContent value="onboarding">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">{t("Intégration")}</h3>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingOnboarding ? t("Modifier Intégration") : t("Enregistrer Intégration")}</h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date d'Intégration *")}</label>
                            <Input type="date" disabled={!isEditing || formData.emp_status === "Actif"} value={onboardingFormData.emp_onb_date || ""} onChange={(e) => setOnboardingFormData({ ...onboardingFormData, emp_onb_date: e.target.value })} className={`${!isEditing || formData.emp_status === "Actif" ? "bg-gray-100 text-gray-600" : ""}`} />
                            <p className="text-xs text-gray-500 mt-1">{t("Disponible uniquement si le statut est \"Inactif\"")}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Salaire associé *")}</label>
                            <Select value={onboardingFormData.emp_sal_code ? String(onboardingFormData.emp_sal_code) : ""} onValueChange={(value) => isEditing && setOnboardingFormData({ ...onboardingFormData, emp_sal_code: parseInt(value) })} disabled={!isEditing || formData.emp_status === "Actif"}>
                              <SelectTrigger disabled={!isEditing || formData.emp_status === "Actif"} className={`${!isEditing || formData.emp_status === "Actif" ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue placeholder={t("Sélectionner un salaire...")} /></SelectTrigger>
                              <SelectContent>
                                {salaries.map((s) => (<SelectItem key={s.emp_sal_code} value={String(s.emp_sal_code)}>{s.emp_sal_sdate} - {s.emp_sal_amount.toLocaleString()} ({s.emp_sal_type})</SelectItem>))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Commentaire")}</label>
                            <Textarea disabled={!isEditing || formData.emp_status === "Actif"} value={onboardingFormData.emp_onb_comment || ""} onChange={(e) => setOnboardingFormData({ ...onboardingFormData, emp_onb_comment: e.target.value })} className={`${!isEditing || formData.emp_status === "Actif" ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || formData.emp_status === "Actif" || busy} onClick={handleSaveOnboarding} className={`${!isEditing || formData.emp_status === "Actif" ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Sauvegarde")}</Button>
                        </div>
                      </Card>

                      {onboarding && (
                        <Card className="p-4 border-green-200">
                          <h4 className="font-semibold text-[#111827] mb-3">{t("Entrée en Fonction Enregistrée")}</h4>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><span className="text-gray-600">{t("Date")}:</span> <strong>{onboarding.emp_onb_date}</strong></div>
                            <div><span className="text-gray-600">{t("Statut")}:</span> <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">{t("Actif")}</span></div>
                            {onboarding.emp_onb_comment && <div className="col-span-2"><span className="text-gray-600">{t("Commentaire")}:</span> {onboarding.emp_onb_comment}</div>}
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayOnboarding(onboarding)}><Edit className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="sm" disabled title={t("Suppression non disponible (pas de route backend)")} className="text-red-600"><Trash2 className="w-4 h-4" /></Button>
                          </div>
                        </Card>
                      )}

                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Promotions Tab */}
                  <TabsContent value="promotions">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">{t("Promotions")} ({promotions.length})</h3>
                      <Alert className="bg-yellow-50 border-yellow-200">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-700">{t("Le backend ne permet que l'ajout de promotions : la modification et la suppression ne sont pas disponibles.")}</AlertDescription>
                      </Alert>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{t("Ajouter Promotion")}</h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Fonction *")}</label>
                            <Select value={promotionFormData.funct_code ? String(promotionFormData.funct_code) : ""} onValueChange={(value) => isEditing && setPromotionFormData({ ...promotionFormData, funct_code: parseInt(value) })} disabled={!isEditing || formData.emp_status !== "Actif"}>
                              <SelectTrigger disabled={!isEditing || formData.emp_status !== "Actif"} className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue placeholder={t("Sélectionner une fonction...")} /></SelectTrigger>
                              <SelectContent>
                                {functions.map((f) => (<SelectItem key={f.funcCode} value={String(f.funcCode)}>{f.funcName}</SelectItem>))}
                              </SelectContent>
                            </Select>
                            <p className="text-xs text-gray-500 mt-1">{t("Disponible uniquement si le statut est \"Actif\"")}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Salaire associé *")}</label>
                            <Select value={promotionFormData.emp_sal_code ? String(promotionFormData.emp_sal_code) : ""} onValueChange={(value) => isEditing && setPromotionFormData({ ...promotionFormData, emp_sal_code: parseInt(value) })} disabled={!isEditing || formData.emp_status !== "Actif"}>
                              <SelectTrigger disabled={!isEditing || formData.emp_status !== "Actif"} className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue placeholder={t("Sélectionner un salaire...")} /></SelectTrigger>
                              <SelectContent>
                                {salaries.map((s) => (<SelectItem key={s.emp_sal_code} value={String(s.emp_sal_code)}>{s.emp_sal_sdate} - {s.emp_sal_amount.toLocaleString()} ({s.emp_sal_type})</SelectItem>))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date Début *")}</label>
                            <Input type="date" disabled={!isEditing || formData.emp_status !== "Actif"} value={promotionFormData.emp_prom_sdate || ""} onChange={(e) => setPromotionFormData({ ...promotionFormData, emp_prom_sdate: e.target.value })} className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Commentaire")}</label>
                            <Textarea disabled={!isEditing || formData.emp_status !== "Actif"} value={promotionFormData.emp_prom_comment || ""} onChange={(e) => setPromotionFormData({ ...promotionFormData, emp_prom_comment: e.target.value })} className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || formData.emp_status !== "Actif" || busy} onClick={handleSavePromotion} className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Ajouter")}</Button>
                        </div>
                      </Card>

                      <Table>
                        <TableHeader>
                          <TableRow><TableHead>{t("Fonction")}</TableHead><TableHead>{t("Date Début")}</TableHead><TableHead>{t("Commentaire")}</TableHead><TableHead>{t("Actions")}</TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                          {promotions.map((prom) => (
                            <TableRow key={prom.emp_prom_code}>
                              <TableCell>{prom.funct_name}</TableCell>
                              <TableCell>{prom.emp_prom_sdate}</TableCell>
                              <TableCell>{prom.emp_prom_comment}</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled title={t("Non disponible")}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled title={t("Non disponible")} className="text-red-600"><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </TabsContent>

            <TabsContent value="work">
              <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
                <Tabs defaultValue="assignments">
                  <TabsList>
                    <TabsTrigger value="assignments">{t("Affectations")}</TabsTrigger>
                    <TabsTrigger value="schedule">{t("Horaire")}</TabsTrigger>
                    <TabsTrigger value="salary">{t("Historique Salarial")} </TabsTrigger>
                    <TabsTrigger value="loans">{t("Prêts et Avances")}</TabsTrigger>
                    <TabsTrigger value="benefits">{t("Bénéfices et Avantages")}</TabsTrigger>
                    <TabsTrigger value="deductions">{t("Déductions")}</TabsTrigger>
                  </TabsList>

                  {/* Assignments Tab */}
                  <TabsContent value="assignments">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">{t("Affectations")} ({assignments.length})</h3>
                      </div>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingAssignmentCode ? t("Modifier Affectation") : t("Ajouter Affectation")}</h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Poste *")}</label>
                            <Select value={assignmentFormData.station_code || ""} onValueChange={(value) => isEditing && setAssignmentFormData({ ...assignmentFormData, station_code: value, station_name: stations.find((s) => s.scode === value)?.sname || "" })} disabled={!isEditing || !!editingAssignmentCode}>
                              <SelectTrigger disabled={!isEditing || !!editingAssignmentCode} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue placeholder={t("Sélectionner un poste...")} /></SelectTrigger>
                              <SelectContent>
                                {stations.map((s) => (<SelectItem key={s.scode} value={s.scode}>{s.sname} ({s.scode})</SelectItem>))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date Affectation *")}</label>
                              <Input disabled={!isEditing} type="date" value={assignmentFormData.ass_date || ""} onChange={(e) => setAssignmentFormData({ ...assignmentFormData, ass_date: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Statut *")}</label>
                              <Select value={assignmentFormData.ass_status || "Actif"} onValueChange={(value) => isEditing && setAssignmentFormData({ ...assignmentFormData, ass_status: value })} disabled={!isEditing}>
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Actif">{t("Actif")}</SelectItem>
                                  <SelectItem value="Inactif">{t("Inactif")}</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Commentaire")}</label>
                            <Textarea disabled={!isEditing} value={assignmentFormData.ass_comment || ""} onChange={(e) => setAssignmentFormData({ ...assignmentFormData, ass_comment: e.target.value })} placeholder={t("Commentaire (optionnel)")} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">{t("Le backend refuse une nouvelle affectation si l'employé en a déjà une active.")}</p>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || busy} onClick={handleSaveAssignment} className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Sauvegarde")}</Button>
                          <Button disabled={!isEditing || !editingAssignmentCode} onClick={handleClearAssignmentForm} variant="outline" className={`${!isEditing || !editingAssignmentCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}>{t("Efface")}</Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow><TableHead>{t("Code Poste")}</TableHead><TableHead>{t("Nom du Poste")}</TableHead><TableHead>{t("Date Affectation")}</TableHead><TableHead>{t("Statut")}</TableHead><TableHead>{t("Commentaire")}</TableHead><TableHead>{t("Actions")}</TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                          {assignments.map((ass) => (
                            <TableRow key={ass.ass_code}>
                              <TableCell>{ass.station_code}</TableCell>
                              <TableCell>{ass.station_name}</TableCell>
                              <TableCell>{ass.ass_date}</TableCell>
                              <TableCell><span className={`px-2 py-1 rounded text-xs ${ass.ass_status === "Actif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{t(ass.ass_status)}</span></TableCell>
                              <TableCell>{ass.ass_comment}</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayAssignment(ass)}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteAssignment(ass.ass_code)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Schedule Tab */}
                  <TabsContent value="schedule">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">{t("Horaire de Travail")} ({schedules.length})</h3>
                        <Button aria-label={t("Ajouter horaire")} disabled={!isEditing} onClick={() => setEditingScheduleCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />{t("Ajouter")}</Button>
                      </div>
                      <Alert className="bg-yellow-50 border-yellow-200">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-700">{t("La suppression d'un horaire n'est pas disponible (aucune route backend correspondante).")}</AlertDescription>
                      </Alert>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingScheduleCode && editingScheduleCode !== -1 ? t("Modifier Planning") : t("Ajouter Planning")}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Type Horaire *")}</label>
                              <Select value={scheduleFormData.sched_name || ""} onValueChange={(value) => isEditing && setScheduleFormData({ ...scheduleFormData, sched_name: value })} disabled={!isEditing}>
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue placeholder={t("Sélectionner...")} /></SelectTrigger>
                                <SelectContent>
                                  {scheduleTypes.map((st) => (<SelectItem key={st.schedName} value={st.schedName}>{st.schedName}</SelectItem>))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date *")}</label>
                              <Input disabled={!isEditing} type="date" value={scheduleFormData.sched_date || ""} onChange={(e) => setScheduleFormData({ ...scheduleFormData, sched_date: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Remarque")}</label>
                            <Select value={scheduleFormData.sched_remark || "NONE"} onValueChange={(value) => isEditing && setScheduleFormData({ ...scheduleFormData, sched_remark: value === "NONE" ? "" : value })} disabled={!isEditing}>
                              <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue placeholder={t("Sélectionner une remarque")} /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="NONE">{t("Aucune")}</SelectItem>
                                <SelectItem value="AMO">{t("Absence Motivée")}</SelectItem>
                                <SelectItem value="DSO">{t("Double Service")}</SelectItem>
                                <SelectItem value="Off">{t("Off d'Office")}</SelectItem>
                                <SelectItem value="TJO">{t("Travail Jour Off")}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || busy} onClick={handleSaveSchedule} className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Sauvegarde")}</Button>
                          <Button disabled={!isEditing || !editingScheduleCode || editingScheduleCode === -1} onClick={handleClearScheduleForm} variant="outline" className={`${!isEditing || !editingScheduleCode || editingScheduleCode === -1 ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}>{t("Efface")}</Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow><TableHead>{t("Type Horaire")}</TableHead><TableHead>{t("Date")}</TableHead><TableHead>{t("Remarque")}</TableHead><TableHead>{t("Actions")}</TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                          {schedules.map((sched) => (
                            <TableRow key={sched.emp_sched}>
                              <TableCell>{sched.sched_name}</TableCell>
                              <TableCell>{sched.sched_date ? new Date(sched.sched_date).toLocaleDateString() : "-"}</TableCell>
                              <TableCell>
                                {sched.sched_remark && (
                                  <span className={`px-2 py-1 rounded text-xs ${sched.sched_remark === "Off" ? "bg-gray-100 text-gray-700" : sched.sched_remark === "TJO" ? "bg-amber-100 text-amber-700" : sched.sched_remark === "AMO" ? "bg-yellow-100 text-yellow-700" : sched.sched_remark === "DSO" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-700"}`}>
                                    {sched.sched_remark === "AMO" ? t("Absence Motivée") : sched.sched_remark === "DSO" ? t("Double Service") : sched.sched_remark === "Off" ? t("Off d'Office") : sched.sched_remark === "TJO" ? t("Travail Jour Off") : sched.sched_remark}
                                  </span>
                                )}
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button aria-label={t("Modifier horaire {{code}}", { code: sched.emp_sched })} variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplaySchedule(sched)}><Edit className="w-4 h-4" /></Button>
                                  <Button aria-label={t("Supprimer horaire {{code}}", { code: sched.emp_sched })} variant="ghost" size="sm" disabled title={t("Non disponible")} className="text-red-600"><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Salary Tab */}
                  <TabsContent value="salary">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">{t("Historique Salarial")} ({salaries.length})</h3>
                        <Button disabled={!isEditing} onClick={() => setEditingSalaryCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />{t("Ajouter")}</Button>
                      </div>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingSalaryCode ? t("Modifier Salaire") : t("Ajouter Salaire")}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date Octroi *")}</label>
                              <Input disabled={!isEditing} type="date" value={salaryFormData.emp_sal_sdate || ""} onChange={(e) => setSalaryFormData({ ...salaryFormData, emp_sal_sdate: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Type *")}</label>
                              <Select value={salaryFormData.emp_sal_type || "Mois"} onValueChange={(value) => isEditing && setSalaryFormData({ ...salaryFormData, emp_sal_type: value })} disabled={!isEditing}>
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Mois">{t("Mois")}</SelectItem>
                                  <SelectItem value="Heure">{t("Heure")}</SelectItem>
                                  <SelectItem value="Jour">{t("Jour")}</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Montant *")}</label>
                              <Input disabled={!isEditing} type="number" value={salaryFormData.emp_sal_amount || ""} onChange={(e) => setSalaryFormData({ ...salaryFormData, emp_sal_amount: parseFloat(e.target.value) || 0 })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Paiement *")}</label>
                              <Select value={salaryFormData.emp_sal_frequency || "Mensuel"} onValueChange={(value) => isEditing && setSalaryFormData({ ...salaryFormData, emp_sal_frequency: value })} disabled={!isEditing}>
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Mensuel">{t("Mensuel")}</SelectItem>
                                  <SelectItem value="Quinzaine">{t("Quinzaine")}</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          {salaryFormData.emp_sal_type === "Mois" && salaryFormData.emp_sal_frequency === "Quinzaine" && (
                            <p className="text-xs text-gray-600">
                              {t("Salaire mensuel payé à la quinzaine : chaque paie versera la moitié du montant.")}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || busy} onClick={handleSaveSalary} className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Sauvegarde")}</Button>
                          <Button disabled={!isEditing || !editingSalaryCode} onClick={handleClearSalaryForm} variant="outline" className={`${!isEditing || !editingSalaryCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}>{t("Efface")}</Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow><TableHead>{t("Date Octroi")}</TableHead><TableHead>{t("Type")}</TableHead><TableHead>{t("Paiement")}</TableHead><TableHead>{t("Montant")}</TableHead><TableHead>{t("Actions")}</TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                          {salaries.map((sal) => (
                            <TableRow key={sal.emp_sal_code}>
                              <TableCell>{sal.emp_sal_sdate}</TableCell>
                              <TableCell>{sal.emp_sal_type}</TableCell>
                              <TableCell>{t(sal.emp_sal_frequency || "Mensuel")}</TableCell>
                              <TableCell>{sal.emp_sal_amount.toLocaleString()} HTG</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplaySalary(sal)}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteSalary(sal.emp_sal_code)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Loans Tab */}
                  <TabsContent value="loans">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">{t("Prêts et Avances")} ({loans.length})</h3>
                        <Button disabled={!isEditing} onClick={() => setEditingLoanCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />{t("Ajouter")}</Button>
                      </div>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingLoanCode ? t("Modifier Prêt") : t("Ajouter Prêt")}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Type *")}</label>
                              <Select value={loanFormData.sl_code ? String(loanFormData.sl_code) : ""} onValueChange={(value) => isEditing && setLoanFormData({ ...loanFormData, sl_code: parseInt(value) })} disabled={!isEditing || !!editingLoanCode}>
                                <SelectTrigger disabled={!isEditing || !!editingLoanCode} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue placeholder={t("Sélectionner...")} /></SelectTrigger>
                                <SelectContent>
                                  {loanTypes.map((lt) => (<SelectItem key={lt.slCode} value={String(lt.slCode)}>{lt.slName}</SelectItem>))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date *")}</label>
                              <Input disabled={!isEditing || !!editingLoanCode} type="date" value={loanFormData.emp_ln_date || ""} onChange={(e) => setLoanFormData({ ...loanFormData, emp_ln_date: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Montant *")}</label>
                              <Input disabled={!isEditing || !!editingLoanCode} type="number" value={loanFormData.emp_ln_grant || ""} onChange={(e) => setLoanFormData({ ...loanFormData, emp_ln_grant: parseFloat(e.target.value) || 0 })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Intérêt")}</label>
                              <Input disabled={!isEditing || !!editingLoanCode} type="number" value={loanFormData.emp_ln_interest || ""} onChange={(e) => setLoanFormData({ ...loanFormData, emp_ln_interest: parseFloat(e.target.value) || 0 })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Termes")}</label>
                              <Input disabled={!isEditing || !!editingLoanCode} type="number" value={loanFormData.emp_ln_term || ""} onChange={(e) => setLoanFormData({ ...loanFormData, emp_ln_term: parseInt(e.target.value) || 0 })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Statut")}</label>
                              <Select value={loanFormData.emp_ln_status || "Actif"} onValueChange={(value) => isEditing && setLoanFormData({ ...loanFormData, emp_ln_status: value })} disabled={!isEditing}>
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Actif">{t("Actif")}</SelectItem>
                                  <SelectItem value="Fermé">{t("Fermé")}</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">{t("La dette totale et le prélèvement par période sont calculés automatiquement par le serveur. Après création, seul le statut peut être modifié.")}</p>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || busy} onClick={handleSaveLoan} className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Sauvegarde")}</Button>
                          <Button disabled={!isEditing || !editingLoanCode} onClick={handleClearLoanForm} variant="outline" className={`${!isEditing || !editingLoanCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}>{t("Efface")}</Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow><TableHead>{t("Type")}</TableHead><TableHead>{t("Date")}</TableHead><TableHead>{t("Montant")}</TableHead><TableHead>{t("Intérêt")}</TableHead><TableHead>{t("Dette")}</TableHead><TableHead>{t("Termes")}</TableHead><TableHead>{t("Prélèvement")}</TableHead><TableHead>{t("Statut")}</TableHead><TableHead>{t("Actions")}</TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                          {loans.map((loan) => (
                            <TableRow key={loan.emp_ln_code}>
                              <TableCell>{loan.ln_type}</TableCell>
                              <TableCell>{loan.emp_ln_date}</TableCell>
                              <TableCell>{loan.emp_ln_grant.toLocaleString()}</TableCell>
                              <TableCell>{loan.emp_ln_interest.toLocaleString()}</TableCell>
                              <TableCell>{loan.emp_ln_debt.toLocaleString()}</TableCell>
                              <TableCell>{loan.emp_ln_term}</TableCell>
                              <TableCell>{loan.emp_ln_levy.toLocaleString()}</TableCell>
                              <TableCell><span className={`px-2 py-1 rounded text-xs ${loan.emp_ln_status === "Actif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{t(loan.emp_ln_status)}</span></TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayLoan(loan)}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteLoan(loan.emp_ln_code)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleSave} disabled={!isEditing || busy} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Sauvegarde")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Benefits Tab - non disponible côté backend */}
                  <TabsContent value="benefits">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">{t("Bénéfices et Avantages")}</h3>
                      <Alert className="bg-yellow-50 border-yellow-200">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-700">
                          {t("Cette fonctionnalité nécessite un endpoint backend qui n'existe pas encore. Le backend ne gère qu'un catalogue de types de bénéfices (BenefitController), pas l'attribution d'un bénéfice à un employé spécifique.")}
                        </AlertDescription>
                      </Alert>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleClose} variant="outline" className="text-[#111827] border-gray-300 bg-transparent">{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Deductions Tab - non disponible côté backend */}
                  <TabsContent value="deductions">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">{t("Déductions et Taxes")}</h3>
                      <Alert className="bg-yellow-50 border-yellow-200">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-700">
                          {t("Cette fonctionnalité nécessite un endpoint backend qui n'existe pas encore. Le backend ne gère qu'un catalogue de types de déductibles (DeductibleController), pas l'attribution d'un déductible à un employé spécifique.")}
                        </AlertDescription>
                      </Alert>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleClose} variant="outline" className="text-[#111827] border-gray-300 bg-transparent">{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </TabsContent>

            <TabsContent value="autres">
              <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
                <Tabs defaultValue="offboarding">
                  <TabsList>
                    <TabsTrigger value="offboarding">{t("Départ")}</TabsTrigger>
                    <TabsTrigger value="sanctions">{t("Sanctions")}</TabsTrigger>
                    <TabsTrigger value="leave">{t("Congés")}</TabsTrigger>
                  </TabsList>

                  {/* Offboarding Tab */}
                  <TabsContent value="offboarding">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">{t("Départ / Cessation")}</h3>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{t("Enregistrer Fin de Service")}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date de Cessation *")}</label>
                              <Input
                                type="date"
                                disabled={!isEditing || formData.emp_status !== "Actif"}
                                value={offboarding?.emp_off_date || ""}
                                onChange={(e) => setOffboarding(offboarding ? { ...offboarding, emp_off_date: e.target.value } : { emp_off_date: e.target.value, emp_off_reason: "", emp_off_comment: "" })}
                                className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                              <p className="text-xs text-gray-500 mt-1">{t("Disponible uniquement si le statut est \"Actif\"")}</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Raison *")}</label>
                              <Select
                                value={offboarding?.emp_off_reason || ""}
                                onValueChange={(value) => isEditing && formData.emp_status === "Actif" && setOffboarding(offboarding ? { ...offboarding, emp_off_reason: value } : { emp_off_date: "", emp_off_reason: value, emp_off_comment: "" })}
                                disabled={!isEditing || formData.emp_status !== "Actif"}
                              >
                                <SelectTrigger disabled={!isEditing || formData.emp_status !== "Actif"} className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue placeholder={t("Sélectionner...")} /></SelectTrigger>
                                <SelectContent>
                                  {["Abandon", "Démission", "Décès", "Invalidité", "Révocation"].map(reason => (<SelectItem key={reason} value={reason}>{t(reason)}</SelectItem>))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Commentaire")}</label>
                            <Textarea
                              disabled={!isEditing || formData.emp_status !== "Actif"}
                              value={offboarding?.emp_off_comment || ""}
                              onChange={(e) => setOffboarding(offboarding ? { ...offboarding, emp_off_comment: e.target.value } : { emp_off_date: "", emp_off_reason: "", emp_off_comment: e.target.value })}
                              className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || formData.emp_status !== "Actif" || busy} onClick={handleSaveOffboarding} className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Sauvegarde")}</Button>
                        </div>
                      </Card>

                      {offboarding && (
                        <Card className="p-4 border-red-200">
                          <h4 className="font-semibold text-[#111827] mb-3">{t("Fin de Service Enregistrée")}</h4>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><span className="text-gray-600">{t("Date")}:</span> <strong>{offboarding.emp_off_date}</strong></div>
                            <div><span className="text-gray-600">{t("Raison")}:</span> <strong>{offboarding.emp_off_reason}</strong></div>
                            {offboarding.emp_off_comment && <div className="col-span-2"><span className="text-gray-600">{t("Commentaire")}:</span> {offboarding.emp_off_comment}</div>}
                            <div className="col-span-2"><span className="text-gray-600">{t("Statut de l'Employé")}:</span> <span className={`px-2 py-1 rounded text-xs ${formData.emp_status === "Actif" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{t(formData.emp_status)}</span></div>
                          </div>
                        </Card>
                      )}

                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Sanctions Tab */}
                  <TabsContent value="sanctions">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">{t("Sanctions")} ({sanctions.length})</h3>
                        <Button disabled={!isEditing} onClick={() => setEditingSanctionCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />{t("Ajouter")}</Button>
                      </div>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingSanctionCode ? t("Modifier Sanction") : t("Ajouter Sanction")}</h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Type Sanction *")}</label>
                            <Select value={sanctionFormData.sanc_code || ""} onValueChange={(value) => isEditing && setSanctionFormData({ ...sanctionFormData, sanc_code: value, sanc_name: sanctionTypes.find((s) => s.sancCode === value)?.sancName || "" })} disabled={!isEditing || !!editingSanctionCode}>
                              <SelectTrigger disabled={!isEditing || !!editingSanctionCode} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue placeholder={t("Sélectionner...")} /></SelectTrigger>
                              <SelectContent>
                                {sanctionTypes.map((s) => (<SelectItem key={s.sancCode} value={s.sancCode}>{s.sancName}</SelectItem>))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date *")}</label>
                              <Input disabled={!isEditing} type="date" value={sanctionFormData.emp_sanc_date || ""} onChange={(e) => setSanctionFormData({ ...sanctionFormData, emp_sanc_date: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Commentaire")}</label>
                            <Textarea disabled={!isEditing} value={sanctionFormData.sanc_comment || ""} onChange={(e) => setSanctionFormData({ ...sanctionFormData, sanc_comment: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || busy} onClick={handleSaveSanction} className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Sauvegarde")}</Button>
                          <Button disabled={!isEditing || !editingSanctionCode} onClick={handleClearSanctionForm} variant="outline" className={`${!isEditing || !editingSanctionCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}>{t("Efface")}</Button>
                        </div>
                      </Card>
                      {sanctions.length === 0 ? (
                        <div className="text-center py-8 text-gray-500"><p>{t("Aucune sanction enregistrée pour cet employé.")}</p></div>
                      ) : (
                        <Table>
                          <TableHeader>
                            <TableRow><TableHead>{t("Code")}</TableHead><TableHead>{t("Type Sanction")}</TableHead><TableHead>{t("Date")}</TableHead><TableHead>{t("Commentaire")}</TableHead><TableHead>{t("Actions")}</TableHead></TableRow>
                          </TableHeader>
                          <TableBody>
                            {sanctions.map((sanc) => (
                              <TableRow key={sanc.emp_sanc_code}>
                                <TableCell>{sanc.sanc_code}</TableCell>
                                <TableCell>{sanc.sanc_name}</TableCell>
                                <TableCell>{sanc.emp_sanc_date}</TableCell>
                                <TableCell>{sanc.sanc_comment}</TableCell>
                                <TableCell>
                                  <div className="flex gap-2">
                                    <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplaySanction(sanc)}><Edit className="w-4 h-4" /></Button>
                                    <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteSanction(sanc.emp_sanc_code)}><Trash2 className="w-4 h-4" /></Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Leave Tab */}
                  <TabsContent value="leave">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">{t("Gestion des Congés")}</h3>
                        <Button disabled={!isEditing} onClick={() => setEditingLeaveCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />{t("Nouvelle Demande")}</Button>
                      </div>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-3">{t("Balance des Congés")}</h4>
                        <div className="grid grid-cols-5 gap-4 text-sm">
                          <div><span className="text-gray-600">{t("Alloués")}:</span> <strong>{leaveBalance.emp_lv_alloc}</strong> {t("jours")}</div>
                          <div><span className="text-gray-600">{t("Consommés")}:</span> <strong>{leaveBalance.emp_lv_cons}</strong> {t("jours")}</div>
                          <div><span className="text-gray-600">{t("Balance")}:</span> <strong className="text-green-600">{leaveBalance.emp_lv_bal}</strong> {t("jours")}</div>
                          <div><span className="text-gray-600">{t("Période")}:</span> <span className={`px-2 py-1 rounded text-xs ${leaveBalance.emp_effec_lv === "Actif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{t(leaveBalance.emp_effec_lv)}</span></div>
                          <div><span className="text-gray-600">{t("Statut")}:</span> <span className={`px-2 py-1 rounded text-xs ${leaveBalance.emp_leave_status === "Actif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{t(leaveBalance.emp_leave_status)}</span></div>
                        </div>
                      </Card>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingLeaveCode ? t("Modifier Demande de Congé") : t("Nouvelle Demande de Congé")}</h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Type Congé *")}</label>
                            <Select value={leaveFormData.leave_code || ""} onValueChange={(value) => isEditing && setLeaveFormData({ ...leaveFormData, leave_code: value, leave_name: leaveTypes.find((l) => l.lvCode === value)?.lvName || "" })} disabled={!isEditing || !!editingLeaveCode}>
                              <SelectTrigger disabled={!isEditing || !!editingLeaveCode} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue placeholder={t("Sélectionner...")} /></SelectTrigger>
                              <SelectContent>
                                {leaveTypes.map((l) => (<SelectItem key={l.lvCode} value={l.lvCode}>{l.lvName}</SelectItem>))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date Début *")}</label>
                              <Input disabled={!isEditing} type="date" value={leaveFormData.emp_lv_sdate || ""} onChange={(e) => setLeaveFormData({ ...leaveFormData, emp_lv_sdate: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date Fin *")}</label>
                              <Input disabled={!isEditing} type="date" value={leaveFormData.emp_lv_edate || ""} onChange={(e) => setLeaveFormData({ ...leaveFormData, emp_lv_edate: e.target.value })} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">{t("Statut")}</label>
                            <Select value={leaveFormData.status || "Soumis"} onValueChange={(value) => isEditing && setLeaveFormData({ ...leaveFormData, status: value })} disabled={!isEditing}>
                              <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Soumis">{t("Soumis")}</SelectItem>
                                <SelectItem value="Approuvé">{t("Approuvé")}</SelectItem>
                                <SelectItem value="Rejeté">{t("Rejeté")}</SelectItem>
                                <SelectItem value="Pris">{t("Pris")}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <p className="text-xs text-gray-500">{t("La durée (en jours) est calculée automatiquement par le serveur à partir des dates.")}</p>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button disabled={!isEditing || busy} onClick={handleSaveLeave} className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}>{t("Sauvegarde")}</Button>
                          <Button disabled={!isEditing || !editingLeaveCode} onClick={handleClearLeaveForm} variant="outline" className={`${!isEditing || !editingLeaveCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}>{t("Efface")}</Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow><TableHead>{t("Type")}</TableHead><TableHead>{t("Date Début")}</TableHead><TableHead>{t("Date Fin")}</TableHead><TableHead>{t("Durée")}</TableHead><TableHead>{t("Statut")}</TableHead><TableHead>{t("Actions")}</TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                          {leaveRequests.map((leave) => (
                            <TableRow key={leave.emp_lv_code}>
                              <TableCell>{leave.leave_name}</TableCell>
                              <TableCell>{leave.emp_lv_sdate}</TableCell>
                              <TableCell>{leave.emp_lv_edate}</TableCell>
                              <TableCell>{leave.emp_lv_duration} {t("jours")}</TableCell>
                              <TableCell><span className={`px-2 py-1 rounded text-xs ${leave.status === "Approuvé" ? "bg-green-100 text-green-700" : leave.status === "Rejeté" ? "bg-red-100 text-red-700" : leave.status === "Pris" ? "bg-amber-100 text-amber-700" : "bg-yellow-100 text-yellow-700"}`}>{t(leave.status)}</span></TableCell>
                              <TableCell><div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayLeave(leave)}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteLeave(leave.emp_lv_code)}><Trash2 className="w-4 h-4" /></Button>
                                </div></TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>{t("Modifie")}</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>{t("Ferme")}</Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  )
}
