import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2, Edit } from "lucide-react"

// Tab styling
const navTabStyle = "relative rounded-none bg-transparent px-3 py-2 text-sm text-gray-600 hover:text-[#111827] border-b-2 border-transparent data-[state=active]:border-[#111827] data-[state=active]:text-[#111827] data-[state=active]:font-medium"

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
  emp_sal_amount: number
}

// Loan
interface Loan {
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
interface Benefit {
  bnf_code: number
  bnf_name: string
  emp_bnf_date: string
  emp_bnf_val: number
  emp_bnf_pay: boolean
  emp_bnf_comment?: string
}

// Onboarding
interface Onboarding {
  emp_onb_date: string
  emp_onb_comment?: string
}

// Promotion
interface Promotion {
  emp_prom_code: number
  funct_name: string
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
interface Address {
  add_street1: string
  add_street2?: string
  add_city: string
  add_state: string
  add_country: string
  add_zip: string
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

// Deductible
interface Deductible {
  deduct_code: number
  deduct_name: string
  emp_dct_edate: string
  emp_dct_status: string
  emp_dct_amnt: number
}

interface FormErrors {
  [key: string]: string
}


export default function ModifyEmployeePage() {

  const params = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState("personal")
  const [isEditing, setIsEditing] = useState(false)
  const [saved, setSaved] = useState(false)

  // Personal Information State
  const [formData, setFormData] = useState<EmployeeFormData>({
    emp_code: "EMP001",
    emp_firstname: "Jean",
    emp_lastname: "Dupont",
    emp_phone1: "+33612345678",
    emp_phone2: "+33698765432",
    emp_email: "jean.dupont@example.com",
    emp_bloodg: "O+",
    emp_mstatus: "Marié(e)",
    emp_id: "123456789ABC",
    emp_id_type: "Passeport",
    emp_sex: "Homme",
    emp_hiring_date: "2020-01-15",
    emp_birth_date: "1985-05-20",
    emp_status: "Actif",
  })

  // Emergency Contact State
  const [emergencyContact, setEmergencyContact] = useState<EmergencyContact>({
    contact_fname: "Marie",
    contact_lname: "Dupont",
    contact_number: "+33612345679",
    contact_link: "Epoux(se)",
  })

  // Health Status State
  const [healthStatus, setHealthStatus] = useState<HealthStatus>({
    allergy: true,
    allergy_list: "Pénicilline, Arachides",
    med_purpose: "Hypertension",
  })

  // Doctor Info State
  const [doctorInfo, setDoctorInfo] = useState<DoctorInfo>({
    doc_name: "Dr. Pierre Martin",
    doc_phone: "+33145678900",
    doc_address: "15 Rue de la Santé, Paris",
  })

  // Dependents State
  const [dependents, setDependents] = useState<Dependent[]>([
    { dep_code: 1, dep_fname: "Lucas", dep_lname: "Dupont", dep_sex: "Homme", dep_birthdate: "2010-03-15", dep_link: "Fils", dep_phone: "", dep_email: "" },
    { dep_code: 2, dep_fname: "Emma", dep_lname: "Dupont", dep_sex: "Femme", dep_birthdate: "2012-07-22", dep_link: "Fille", dep_phone: "", dep_email: "" },
  ])

  // Qualifications State
  const [qualifications, setQualifications] = useState<Qualification[]>([
    { q_code: 1, emp_study: "Gestion", study_sdate: "2005-09", study_edate: "2008-06", study_duration: "3 -5 ans", study_grade: "Licence" },
    { q_code: 2, emp_study: "Gardiennage", study_sdate: "2009-01", study_edate: "2009-06", study_duration: "Moins d'un an", study_grade: "Certificat" },
  ])

  // Experiences State
  const [experiences, setExperiences] = useState<Experience[]>([
    { exp_code: 1, exp_sdate: "2010-01", exp_edate: "2015-12", exp_title: "Agent de Sécurité", employer_name: "SecuriPlus", employer_area: "Paris", employer_country: "France" },
    { exp_code: 2, exp_sdate: "2016-01", exp_edate: "2019-12", exp_title: "Chef d'Équipe", employer_name: "ProtecGuard", employer_area: "Lyon", employer_country: "France" },
  ])

  // Salary State
  const [salaries, setSalaries] = useState<Salary[]>([
    { emp_sal_code: 1, emp_sal_sdate: "2020-01-15", emp_sal_type: "Mois", emp_sal_amount: 2500 },
    { emp_sal_code: 2, emp_sal_sdate: "2022-01-01", emp_sal_type: "Mois", emp_sal_amount: 2800 },
  ])

  // Loans State
  const [loans, setLoans] = useState<Loan[]>([
    { emp_ln_code: 1, ln_type: "Prêt Institution", emp_ln_date: "2021-06-01", emp_ln_grant: 5000, emp_ln_interest: 250, emp_ln_debt: 5250, emp_ln_term: 12, emp_ln_levy: 437.50, emp_ln_status: "Fermé" },
    { emp_ln_code: 2, ln_type: "Avance Salaire", emp_ln_date: "2023-03-15", emp_ln_grant: 1000, emp_ln_interest: 0, emp_ln_debt: 1000, emp_ln_term: 2, emp_ln_levy: 500, emp_ln_status: "Actif" },
  ])

  // Benefits State
  const [benefits, setBenefits] = useState<Benefit[]>([
    { bnf_code: 1, bnf_name: "Assurance Santé", emp_bnf_date: "2020-01-15", emp_bnf_val: 150, emp_bnf_pay: true, emp_bnf_comment: "Couverture familiale" },
    { bnf_code: 2, bnf_name: "Transport", emp_bnf_date: "2020-01-15", emp_bnf_val: 75, emp_bnf_pay: true, emp_bnf_comment: "" },
  ])

  // Onboarding State
  const [onboarding, setOnboarding] = useState<Onboarding | null>({
    emp_onb_date: "2020-01-15",
    emp_onb_comment: "Intégration réussie après formation initiale",
  })

  // Promotions State
  const [promotions, setPromotions] = useState<Promotion[]>([
    { emp_prom_code: 1, funct_name: "Agent de Sécurité", emp_prom_sdate: "2020-01-15", emp_prom_comment: "Poste initial" },
    { emp_prom_code: 2, funct_name: "Chef d'Équipe", emp_prom_sdate: "2022-06-01", emp_prom_comment: "Promotion suite à excellente performance" },
  ])

  // Offboarding State
  const [offboarding, setOffboarding] = useState<Offboarding | null>(null)

  // Address State
  const [address, setAddress] = useState<Address>({
    add_street1: "45 Avenue des Champs",
    add_street2: "Apt 12B",
    add_city: "Paris",
    add_state: "Île-de-France",
    add_country: "France",
    add_zip: "75008",
  })

  // Leave Requests State
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([
    { emp_lv_code: 1, leave_code: "CONG", leave_name: "Congé Annuel", emp_lv_sdate: "2023-08-01", emp_lv_edate: "2023-08-15", emp_lv_duration: 15, status: "Pris" },
    { emp_lv_code: 2, leave_code: "MLDE", leave_name: "Congé Maladie", emp_lv_sdate: "2024-01-10", emp_lv_edate: "2024-01-12", emp_lv_duration: 3, status: "Approuvé" },
  ])

  // Leave Balance State
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalance>({
    emp_lv_alloc: 25,
    emp_effec_lv: "Actif",
    emp_lv_cons: 18,
    emp_lv_bal: 7,
    emp_leave_status: "Actif",
  })

  // Assignments State
  const [assignments, setAssignments] = useState<Assignment[]>([
    { ass_code: 1, station_code: "ST001", station_name: "Bureau Central Paris", ass_date: "2020-01-15", ass_status: "Inactif", ass_comment: "Poste initial" },
    { ass_code: 2, station_code: "ST003", station_name: "Site Industriel Lyon", ass_date: "2022-06-01", ass_status: "Actif", ass_comment: "Transfert suite à promotion" },
  ])

  // Sanctions State
  const [sanctions, setSanctions] = useState<EmployeeSanction[]>([
    { emp_sanc_code: 1, sanc_code: "AVER", sanc_name: "Avertissement", emp_sanc_date: "2021-03-15", sanc_comment: "Retard répété" },
  ])

  // Schedule State
  const [schedules, setSchedules] = useState<EmployeeSchedule[]>([
    { emp_sched: 1, sched_name: "Jour Standard", sched_date: "2024-01-15", sched_remark: "TJO" },
    { emp_sched: 2, sched_name: "Jour Standard", sched_date: "2024-01-16", sched_remark: "" },
    { emp_sched: 3, sched_name: "Nuit Standard", sched_date: "2024-01-17", sched_remark: "" },
    { emp_sched: 4, sched_name: "Jour Standard", sched_date: "2024-01-18", sched_remark: "Off" },
  ])

  // Deductibles State
  const [deductibles, setDeductibles] = useState<Deductible[]>([
    { deduct_code: 1, deduct_name: "Impôt sur le Revenu", emp_dct_edate: "2020-01-15", emp_dct_status: "Actif", emp_dct_amnt: 350 },
    { deduct_code: 2, deduct_name: "Assurance Sociale", emp_dct_edate: "2020-01-15", emp_dct_status: "Actif", emp_dct_amnt: 125 },
    { deduct_code: 3, deduct_name: "Fonds de Pension", emp_dct_edate: "2020-01-15", emp_dct_status: "Actif", emp_dct_amnt: 200 },
  ])

  // Inline Editing States for List Items
  const [editingDependentCode, setEditingDependentCode] = useState<number | null>(null)
  const [dependentFormData, setDependentFormData] = useState<Partial<Dependent>>({
    dep_fname: "",
    dep_lname: "",
    dep_sex: "Homme",
    dep_birthdate: "",
    dep_link: "",
    dep_phone: "",
    dep_email: "",
  })

  const [editingQualificationCode, setEditingQualificationCode] = useState<number | null>(null)
  const [qualificationFormData, setQualificationFormData] = useState<Partial<Qualification>>({
    emp_study: "",
    study_sdate: "",
    study_edate: "",
    study_duration: "",
    study_grade: "",
  })

  const [editingExperienceCode, setEditingExperienceCode] = useState<number | null>(null)
  const [experienceFormData, setExperienceFormData] = useState<Partial<Experience>>({
    exp_sdate: "",
    exp_edate: "",
    exp_title: "",
    employer_name: "",
    employer_area: "",
    employer_country: "",
  })

  const [editingOnboardingCode, setEditingOnboardingCode] = useState<number | null>(null)
  const [onboardingFormData, setOnboardingFormData] = useState<Partial<Onboarding>>({
    emp_onb_date: "",
    emp_onb_comment: "",
  })

  const [editingPromotionCode, setEditingPromotionCode] = useState<number | null>(null)
  const [promotionFormData, setPromotionFormData] = useState<Partial<Promotion>>({
    funct_name: "",
    emp_prom_sdate: "",
    emp_prom_comment: "",
  })

  const [editingAssignmentCode, setEditingAssignmentCode] = useState<number | null>(null)
  const [assignmentFormData, setAssignmentFormData] = useState<Partial<Assignment>>({
    station_code: "",
    station_name: "",
    ass_date: "",
    ass_status: "Actif",
    ass_comment: "",
  })

  const [editingScheduleCode, setEditingScheduleCode] = useState<number | null>(null)
  const [scheduleFormData, setScheduleFormData] = useState<Partial<EmployeeSchedule>>({
    sched_name: "Jour Standard",
    sched_date: "",
    sched_remark: "",
  })

  const [editingSalaryCode, setEditingSalaryCode] = useState<number | null>(null)
  const [salaryFormData, setSalaryFormData] = useState<Partial<Salary>>({
    emp_sal_sdate: "",
    emp_sal_type: "Mois",
    emp_sal_amount: 0,
  })

  const [editingLoanCode, setEditingLoanCode] = useState<number | null>(null)
  const [loanFormData, setLoanFormData] = useState<Partial<Loan>>({
    ln_type: "",
    emp_ln_date: "",
    emp_ln_grant: 0,
    emp_ln_interest: 0,
    emp_ln_debt: 0,
    emp_ln_term: 0,
    emp_ln_levy: 0,
    emp_ln_status: "Actif",
  })

  const [editingBenefitCode, setEditingBenefitCode] = useState<number | null>(null)
  const [benefitFormData, setBenefitFormData] = useState<Partial<Benefit>>({
    bnf_name: "",
    emp_bnf_date: "",
    emp_bnf_val: 0,
    emp_bnf_pay: true,
    emp_bnf_comment: "",
  })

  const [editingDeductibleCode, setEditingDeductibleCode] = useState<number | null>(null)
  const [deductibleFormData, setDeductibleFormData] = useState<Partial<Deductible>>({
    deduct_name: "",
    emp_dct_edate: "",
    emp_dct_status: "Actif",
    emp_dct_amnt: 0,
  })

  const [editingSanctionCode, setEditingSanctionCode] = useState<number | null>(null)
  const [sanctionFormData, setSanctionFormData] = useState<Partial<EmployeeSanction>>({
    sanc_code: "",
    sanc_name: "",
    emp_sanc_date: "",
    sanc_comment: "",
  })

  const [editingLeaveCode, setEditingLeaveCode] = useState<number | null>(null)
  const [leaveFormData, setLeaveFormData] = useState<Partial<LeaveRequest>>({
    leave_code: "",
    leave_name: "",
    emp_lv_sdate: "",
    emp_lv_edate: "",
    emp_lv_duration: 0,
    status: "En Attente",
  })

  const [errors, setErrors] = useState<FormErrors>({})

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.emp_code.trim()) newErrors.emp_code = "Code requis"
    if (!formData.emp_firstname.trim()) newErrors.emp_firstname = "Prénom requis"
    if (!formData.emp_lastname.trim()) newErrors.emp_lastname = "Nom requis"
    if (!formData.emp_phone1.trim()) newErrors.emp_phone1 = "Téléphone requis"
    if (!formData.emp_bloodg) newErrors.emp_bloodg = "Groupe sanguin requis"
    if (!formData.emp_mstatus) newErrors.emp_mstatus = "Statut matrimonial requis"
    if (!formData.emp_id.trim()) newErrors.emp_id = "ID requis"
    if (!formData.emp_id_type) newErrors.emp_id_type = "Type ID requis"
    if (!formData.emp_sex) newErrors.emp_sex = "Sexe requis"
    if (!formData.emp_hiring_date) newErrors.emp_hiring_date = "Date d'emploi requise"
    if (!formData.emp_birth_date) newErrors.emp_birth_date = "Date de naissance requise"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleModifie = () => {
    setIsEditing(true)
    setSaved(false)
  }

  const handleSave = () => {
    if (validateForm()) {
      setSaved(true)
      setIsEditing(false)
      console.log("[v0] Saving employee:", formData)
    }
  }

  const handleClose = () => {
    navigate("/hr/employees/list")
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }))
    }
  }

  // Delete handlers for list items
  const handleDeleteDependent = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer ce dépendant?")) {
      setDependents(dependents.filter(d => d.dep_code !== code))
    }
  }

  const handleDeleteQualification = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer cette qualification?")) {
      setQualifications(qualifications.filter(q => q.q_code !== code))
    }
  }

  const handleDeleteExperience = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer cette expérience?")) {
      setExperiences(experiences.filter(e => e.exp_code !== code))
    }
  }

  const handleDeleteLoan = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer ce prêt?")) {
      setLoans(loans.filter(l => l.emp_ln_code !== code))
    }
  }

  const handleDeleteBenefit = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer ce bénéfice?")) {
      setBenefits(benefits.filter(b => b.bnf_code !== code))
    }
  }

  // Dependent handlers
  const handleDisplayDependent = (dep: Dependent) => {
    setEditingDependentCode(dep.dep_code)
    setDependentFormData(dep)
  }

  const handleClearDependentForm = () => {
    setEditingDependentCode(null)
    setDependentFormData({
      dep_fname: "",
      dep_lname: "",
      dep_sex: "Homme",
      dep_birthdate: "",
      dep_link: "",
      dep_phone: "",
      dep_email: "",
    })
  }

  const handleSaveDependent = () => {
    if (!dependentFormData.dep_fname || !dependentFormData.dep_lname || !dependentFormData.dep_birthdate || !dependentFormData.dep_link) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingDependentCode !== null) {
      setDependents(dependents.map(d => d.dep_code === editingDependentCode ? { ...d, ...dependentFormData } : d))
    } else {
      const newCode = Math.max(...dependents.map(d => d.dep_code), 0) + 1
      setDependents([...dependents, { ...dependentFormData, dep_code: newCode } as Dependent])
    }
    handleClearDependentForm()
  }

  // Qualification handlers
  const handleDisplayQualification = (qual: Qualification) => {
    setEditingQualificationCode(qual.q_code)
    setQualificationFormData(qual)
  }

  const handleClearQualificationForm = () => {
    setEditingQualificationCode(null)
    setQualificationFormData({
      emp_study: "",
      study_sdate: "",
      study_edate: "",
      study_duration: "",
      study_grade: "",
    })
  }

  const handleSaveQualification = () => {
    if (!qualificationFormData.emp_study || !qualificationFormData.study_sdate || !qualificationFormData.study_edate || !qualificationFormData.study_duration || !qualificationFormData.study_grade) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingQualificationCode !== null) {
      setQualifications(qualifications.map(q => q.q_code === editingQualificationCode ? { ...q, ...qualificationFormData } : q))
    } else {
      const newCode = Math.max(...qualifications.map(q => q.q_code), 0) + 1
      setQualifications([...qualifications, { ...qualificationFormData, q_code: newCode } as Qualification])
    }
    handleClearQualificationForm()
  }

  // Experience handlers
  const handleDisplayExperience = (exp: Experience) => {
    setEditingExperienceCode(exp.exp_code)
    setExperienceFormData(exp)
  }

  const handleClearExperienceForm = () => {
    setEditingExperienceCode(null)
    setExperienceFormData({
      exp_sdate: "",
      exp_edate: "",
      exp_title: "",
      employer_name: "",
      employer_area: "",
      employer_country: "",
    })
  }

  const handleSaveExperience = () => {
    if (!experienceFormData.exp_sdate || !experienceFormData.exp_edate || !experienceFormData.exp_title || !experienceFormData.employer_name || !experienceFormData.employer_area || !experienceFormData.employer_country) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingExperienceCode !== null) {
      setExperiences(experiences.map(e => e.exp_code === editingExperienceCode ? { ...e, ...experienceFormData } : e))
    } else {
      const newCode = Math.max(...experiences.map(e => e.exp_code), 0) + 1
      setExperiences([...experiences, { ...experienceFormData, exp_code: newCode } as Experience])
    }
    handleClearExperienceForm()
  }

  // Onboarding handlers
  const handleDisplayOnboarding = (onb: Onboarding) => {
    setEditingOnboardingCode(1)
    setOnboardingFormData(onb)
  }

  const handleClearOnboardingForm = () => {
    setEditingOnboardingCode(null)
    setOnboardingFormData({
      emp_onb_date: "",
      emp_onb_comment: "",
    })
  }

  const handleSaveOnboarding = () => {
    if (!onboardingFormData.emp_onb_date) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    setOnboarding({ ...onboardingFormData } as Onboarding)
    if (formData.emp_status === "Inactif") {
      setFormData({ ...formData, emp_status: "Actif" })
    }
    handleClearOnboardingForm()
  }

  // Promotion handlers
  const handleDisplayPromotion = (prom: Promotion) => {
    setEditingPromotionCode(prom.emp_prom_code)
    setPromotionFormData(prom)
  }

  const handleClearPromotionForm = () => {
    setEditingPromotionCode(null)
    setPromotionFormData({
      funct_name: "",
      emp_prom_sdate: "",
      emp_prom_comment: "",
    })
  }

  const handleSavePromotion = () => {
    if (!promotionFormData.funct_name || !promotionFormData.emp_prom_sdate) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingPromotionCode !== null) {
      setPromotions(promotions.map(p => p.emp_prom_code === editingPromotionCode ? { ...p, ...promotionFormData } : p))
    } else {
      const newCode = Math.max(...promotions.map(p => p.emp_prom_code), 0) + 1
      setPromotions([...promotions, { ...promotionFormData, emp_prom_code: newCode } as Promotion])
    }
    handleClearPromotionForm()
  }

  const handleDeletePromotion = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer cette promotion?")) {
      setPromotions(promotions.filter(p => p.emp_prom_code !== code))
    }
  }

  const handleDeleteOnboarding = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer cette intégration?")) {
      // For onboarding, typically only one record per employee
      setOnboarding(null)
    }
  }

  // Assignment handlers
  const handleDisplayAssignment = (ass: Assignment) => {
    setEditingAssignmentCode(ass.ass_code)
    setAssignmentFormData(ass)
  }

  const handleClearAssignmentForm = () => {
    setEditingAssignmentCode(null)
    setAssignmentFormData({
      station_code: "",
      station_name: "",
      ass_date: "",
      ass_status: "Actif",
      ass_comment: "",
    })
  }

  const handleSaveAssignment = () => {
    if (!assignmentFormData.station_code || !assignmentFormData.station_name || !assignmentFormData.ass_date || !assignmentFormData.ass_status) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingAssignmentCode !== null) {
      setAssignments(assignments.map(a => a.ass_code === editingAssignmentCode ? { ...a, ...assignmentFormData } : a))
    } else {
      const newCode = Math.max(...assignments.map(a => a.ass_code), 0) + 1
      setAssignments([...assignments, { ...assignmentFormData, ass_code: newCode } as Assignment])
    }
    handleClearAssignmentForm()
  }

  const handleDeleteAssignment = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer cette affectation?")) {
      setAssignments(assignments.filter(a => a.ass_code !== code))
    }
  }

  // Schedule handlers
  const handleDisplaySchedule = (sched: EmployeeSchedule) => {
    setEditingScheduleCode(sched.emp_sched)
    setScheduleFormData(sched)
  }

  const handleClearScheduleForm = () => {
    setEditingScheduleCode(null)
    setScheduleFormData({
      sched_name: "Jour Standard",
      sched_date: "",
      sched_remark: "",
    })
  }

  const handleSaveSchedule = () => {
    if (!scheduleFormData.sched_name || !scheduleFormData.sched_date) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingScheduleCode && editingScheduleCode !== -1) {
      setSchedules(schedules.map(s => s.emp_sched === editingScheduleCode ? { ...s, ...scheduleFormData } : s))
    } else {
      const codes = schedules.map(s => s.emp_sched)
      const newCode = codes.length > 0 ? Math.max(...codes) + 1 : 1
      setSchedules([...schedules, { ...scheduleFormData, emp_sched: newCode } as EmployeeSchedule])
    }
    handleClearScheduleForm()
  }

  const handleDeleteSchedule = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer ce planning?")) {
      setSchedules(schedules.filter(s => s.emp_sched !== code))
    }
  }

  // Salary handlers
  const handleDisplaySalary = (sal: Salary) => {
    setEditingSalaryCode(sal.emp_sal_code)
    setSalaryFormData(sal)
  }

  const handleClearSalaryForm = () => {
    setEditingSalaryCode(null)
    setSalaryFormData({
      emp_sal_sdate: "",
      emp_sal_type: "Mois",
      emp_sal_amount: 0,
    })
  }

  const handleSaveSalary = () => {
    if (!salaryFormData.emp_sal_sdate || !salaryFormData.emp_sal_type || !salaryFormData.emp_sal_amount) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingSalaryCode !== null) {
      setSalaries(salaries.map(s => s.emp_sal_code === editingSalaryCode ? { ...s, ...salaryFormData } : s))
    } else {
      const newCode = Math.max(...salaries.map(s => s.emp_sal_code), 0) + 1
      setSalaries([...salaries, { ...salaryFormData, emp_sal_code: newCode } as Salary])
    }
    handleClearSalaryForm()
  }

  const handleDeleteSalary = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer ce salaire?")) {
      setSalaries(salaries.filter(s => s.emp_sal_code !== code))
    }
  }

  // Loan handlers
  const handleDisplayLoan = (loan: Loan) => {
    setEditingLoanCode(loan.emp_ln_code)
    setLoanFormData(loan)
  }

  const handleClearLoanForm = () => {
    setEditingLoanCode(null)
    setLoanFormData({
      ln_type: "",
      emp_ln_date: "",
      emp_ln_grant: 0,
      emp_ln_interest: 0,
      emp_ln_debt: 0,
      emp_ln_term: 0,
      emp_ln_levy: 0,
      emp_ln_status: "Actif",
    })
  }

  const handleSaveLoan = () => {
    if (!loanFormData.ln_type || !loanFormData.emp_ln_date || !loanFormData.emp_ln_grant) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingLoanCode !== null) {
      setLoans(loans.map(l => l.emp_ln_code === editingLoanCode ? { ...l, ...loanFormData } : l))
    } else {
      const newCode = Math.max(...loans.map(l => l.emp_ln_code), 0) + 1
      setLoans([...loans, { ...loanFormData, emp_ln_code: newCode } as Loan])
    }
    handleClearLoanForm()
  }

  // Benefit handlers
  const handleDisplayBenefit = (bnf: Benefit) => {
    setEditingBenefitCode(bnf.bnf_code)
    setBenefitFormData(bnf)
  }

  const handleClearBenefitForm = () => {
    setEditingBenefitCode(null)
    setBenefitFormData({
      bnf_name: "",
      emp_bnf_date: "",
      emp_bnf_val: 0,
      emp_bnf_pay: true,
      emp_bnf_comment: "",
    })
  }

  const handleSaveBenefit = () => {
    if (!benefitFormData.bnf_name || !benefitFormData.emp_bnf_date || !benefitFormData.emp_bnf_val) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingBenefitCode !== null) {
      setBenefits(benefits.map(b => b.bnf_code === editingBenefitCode ? { ...b, ...benefitFormData } : b))
    } else {
      const newCode = Math.max(...benefits.map(b => b.bnf_code), 0) + 1
      setBenefits([...benefits, { ...benefitFormData, bnf_code: newCode } as Benefit])
    }
    handleClearBenefitForm()
  }

  // Deductible handlers
  const handleDisplayDeductible = (ded: Deductible) => {
    setEditingDeductibleCode(ded.deduct_code)
    setDeductibleFormData(ded)
  }

  const handleClearDeductibleForm = () => {
    setEditingDeductibleCode(null)
    setDeductibleFormData({
      deduct_name: "",
      emp_dct_edate: "",
      emp_dct_status: "Actif",
      emp_dct_amnt: 0,
    })
  }

  const handleSaveDeductible = () => {
    if (!deductibleFormData.deduct_name || !deductibleFormData.emp_dct_edate || !deductibleFormData.emp_dct_amnt) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingDeductibleCode !== null) {
      setDeductibles(deductibles.map(d => d.deduct_code === editingDeductibleCode ? { ...d, ...deductibleFormData } : d))
    } else {
      const newCode = Math.max(...deductibles.map(d => d.deduct_code), 0) + 1
      setDeductibles([...deductibles, { ...deductibleFormData, deduct_code: newCode } as Deductible])
    }
    handleClearDeductibleForm()
  }

  const handleDeleteDeductible = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer cette déduction?")) {
      setDeductibles(deductibles.filter(d => d.deduct_code !== code))
    }
  }

  // Sanction handlers
  const handleDisplaySanction = (sanc: EmployeeSanction) => {
    setEditingSanctionCode(sanc.emp_sanc_code)
    setSanctionFormData(sanc)
  }

  const handleClearSanctionForm = () => {
    setEditingSanctionCode(null)
    setSanctionFormData({
      sanc_code: "",
      sanc_name: "",
      emp_sanc_date: "",
      sanc_comment: "",
    })
  }

  const handleSaveSanction = () => {
    if (!sanctionFormData.sanc_code || !sanctionFormData.sanc_name || !sanctionFormData.emp_sanc_date) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingSanctionCode !== null) {
      setSanctions(sanctions.map(s => s.emp_sanc_code === editingSanctionCode ? { ...s, ...sanctionFormData } : s))
    } else {
      const newCode = Math.max(...sanctions.map(s => s.emp_sanc_code), 0) + 1
      setSanctions([...sanctions, { ...sanctionFormData, emp_sanc_code: newCode } as EmployeeSanction])
    }
    handleClearSanctionForm()
  }

  const handleDeleteSanction = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer cette sanction?")) {
      setSanctions(sanctions.filter(s => s.emp_sanc_code !== code))
    }
  }

  // Leave handlers
  const handleDisplayLeave = (leave: LeaveRequest) => {
    setEditingLeaveCode(leave.emp_lv_code)
    setLeaveFormData(leave)
  }

  const handleClearLeaveForm = () => {
    setEditingLeaveCode(null)
    setLeaveFormData({
      leave_code: "",
      leave_name: "",
      emp_lv_sdate: "",
      emp_lv_edate: "",
      emp_lv_duration: 0,
      status: "En Attente",
    })
  }

  const handleSaveLeave = () => {
    if (!leaveFormData.leave_code || !leaveFormData.leave_name || !leaveFormData.emp_lv_sdate || !leaveFormData.emp_lv_edate || !leaveFormData.emp_lv_duration) {
      alert("Champ vide ou saisie invalide.")
      return
    }
    if (editingLeaveCode !== null) {
      setLeaveRequests(leaveRequests.map(l => l.emp_lv_code === editingLeaveCode ? { ...l, ...leaveFormData } : l))
    } else {
      const newCode = Math.max(...leaveRequests.map(l => l.emp_lv_code), 0) + 1
      setLeaveRequests([...leaveRequests, { ...leaveFormData, emp_lv_code: newCode } as LeaveRequest])
    }
    handleClearLeaveForm()
  }

  const handleDeleteLeave = (code: number) => {
    if (confirm("Voulez-vous vraiment supprimer cette demande de congé?")) {
      setLeaveRequests(leaveRequests.filter(l => l.emp_lv_code !== code))
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#111827] mb-2">Modification Employé - {formData.emp_firstname} {formData.emp_lastname}</h1>
          <p className="text-gray-600">Code: {formData.emp_code} | Statut: <span className={formData.emp_status === "Actif" ? "text-green-600" : "text-red-600"}>{formData.emp_status}</span></p>
        </div>
        <Card className="p-6 border-gray-300">
          <Tabs className="w-full max-w-6xl mx-auto" defaultValue="personalInformation">
            <TabsList>
              <TabsTrigger value="personalInformation">Informations personnelles</TabsTrigger>
              <TabsTrigger value="carreer">Carrière</TabsTrigger>
              <TabsTrigger value="work">Travail & Rémunération</TabsTrigger>
              <TabsTrigger value="autres">Autres</TabsTrigger>
            </TabsList>
            
            <TabsContent value="personalInformation">
              <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
                {/* <h3 className="mb-4 font-semibold text-lg">Info Personnel</h3> */}
                <Tabs defaultValue="personal">
                  <TabsList>
                    <TabsTrigger value="personal">Personal Info</TabsTrigger>
                    <TabsTrigger value="contact">Urgence</TabsTrigger>
                    <TabsTrigger value="address">Adresse</TabsTrigger>
                    <TabsTrigger value="health">Santé</TabsTrigger>
                    <TabsTrigger value="family">Dépendants</TabsTrigger>
                  </TabsList>
                  {/* Personal Information Tab */}
                  <TabsContent value="personal">
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Code Employé</label>
                          <Input
                            value={formData.emp_code}
                            onChange={(e) => handleInputChange("emp_code", e.target.value)}
                            disabled={!isEditing}
                            className={`${errors.emp_code ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                          />
                          {errors.emp_code && isEditing && (
                            <p className="text-red-500 text-sm mt-1">Champ vide ou saisie invalide.</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Prénom</label>
                          <Input
                            value={formData.emp_firstname}
                            onChange={(e) => handleInputChange("emp_firstname", e.target.value)}
                            disabled={!isEditing}
                            className={`${errors.emp_firstname ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                          />
                          {errors.emp_firstname && isEditing && (
                            <p className="text-red-500 text-sm mt-1">Champ vide ou saisie invalide.</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Nom</label>
                          <Input
                            value={formData.emp_lastname}
                            onChange={(e) => handleInputChange("emp_lastname", e.target.value)}
                            disabled={!isEditing}
                            className={`${errors.emp_lastname ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                          />
                          {errors.emp_lastname && isEditing && (
                            <p className="text-red-500 text-sm mt-1">Champ vide ou saisie invalide.</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Téléphone 1</label>
                          <Input
                            value={formData.emp_phone1}
                            onChange={(e) => handleInputChange("emp_phone1", e.target.value)}
                            disabled={!isEditing}
                            className={`${errors.emp_phone1 ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                          />
                          {errors.emp_phone1 && isEditing && (
                            <p className="text-red-500 text-sm mt-1">Champ vide ou saisie invalide.</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Téléphone 2</label>
                          <Input
                            value={formData.emp_phone2 || ""}
                            onChange={(e) => handleInputChange("emp_phone2", e.target.value)}
                            disabled={!isEditing}
                            className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Email</label>
                          <Input
                            value={formData.emp_email || ""}
                            onChange={(e) => handleInputChange("emp_email", e.target.value)}
                            disabled={!isEditing}
                            type="email"
                            className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Groupe Sanguin</label>
                          <Select
                            value={formData.emp_bloodg}
                            onValueChange={(value) => isEditing && handleInputChange("emp_bloodg", value)}
                            disabled={!isEditing}
                          >
                            <SelectTrigger
                              disabled={!isEditing}
                              className={`${errors.emp_bloodg ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="O+">O+</SelectItem>
                              <SelectItem value="O-">O-</SelectItem>
                              <SelectItem value="A+">A+</SelectItem>
                              <SelectItem value="A-">A-</SelectItem>
                              <SelectItem value="B+">B+</SelectItem>
                              <SelectItem value="B-">B-</SelectItem>
                              <SelectItem value="AB+">AB+</SelectItem>
                              <SelectItem value="AB-">AB-</SelectItem>
                            </SelectContent>
                          </Select>
                          {errors.emp_bloodg && isEditing && (
                            <p className="text-red-500 text-sm mt-1">Champ vide ou saisie invalide.</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Statut Matrimonial</label>
                          <Select
                            value={formData.emp_mstatus}
                            onValueChange={(value) => isEditing && handleInputChange("emp_mstatus", value)}
                            disabled={!isEditing}
                          >
                            <SelectTrigger
                              disabled={!isEditing}
                              className={`${errors.emp_mstatus ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Marié(e)">Marié(e)</SelectItem>
                              <SelectItem value="Célibataire">Célibataire</SelectItem>
                              <SelectItem value="Veuf(ve)">Veuf(ve)</SelectItem>
                              <SelectItem value="Union Libre">Union Libre</SelectItem>
                              <SelectItem value="Divorcé(e)">Divorcé(e)</SelectItem>
                              <SelectItem value="Séparé(e)">Séparé(e)</SelectItem>
                            </SelectContent>
                          </Select>
                          {errors.emp_mstatus && isEditing && (
                            <p className="text-red-500 text-sm mt-1">Champ vide ou saisie invalide.</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Numéro d'identité</label>
                          <Input
                            value={formData.emp_id}
                            onChange={(e) => handleInputChange("emp_id", e.target.value)}
                            disabled={!isEditing}
                            className={`${errors.emp_id ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                          />
                          {errors.emp_id && isEditing && (
                            <p className="text-red-500 text-sm mt-1">Champ vide ou saisie invalide.</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Type d'identité</label>
                          <Select
                            value={formData.emp_id_type}
                            onValueChange={(value) => isEditing && handleInputChange("emp_id_type", value)}
                            disabled={!isEditing}
                          >
                            <SelectTrigger
                              disabled={!isEditing}
                              className={`${errors.emp_id_type ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Passeport">Passeport</SelectItem>
                              <SelectItem value="Permis de Conduire">Permis de Conduire</SelectItem>
                              <SelectItem value="Numéro Social">Numéro Social</SelectItem>
                              <SelectItem value="Numéro Fiscal">Numéro Fiscal</SelectItem>
                            </SelectContent>
                          </Select>
                          {errors.emp_id_type && isEditing && (
                            <p className="text-red-500 text-sm mt-1">Champ vide ou saisie invalide.</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Sexe</label>
                          <Select
                            value={formData.emp_sex}
                            onValueChange={(value) => isEditing && handleInputChange("emp_sex", value)}
                            disabled={!isEditing}
                          >
                            <SelectTrigger
                              disabled={!isEditing}
                              className={`${errors.emp_sex ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Homme">Homme</SelectItem>
                              <SelectItem value="Femme">Femme</SelectItem>
                            </SelectContent>
                          </Select>
                          {errors.emp_sex && isEditing && (
                            <p className="text-red-500 text-sm mt-1">Champ vide ou saisie invalide.</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Date d'embauche</label>
                          <Input
                            value={formData.emp_hiring_date}
                            onChange={(e) => handleInputChange("emp_hiring_date", e.target.value)}
                            disabled={!isEditing}
                            type="date"
                            className={`${errors.emp_hiring_date ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                          />
                          {errors.emp_hiring_date && isEditing && (
                            <p className="text-red-500 text-sm mt-1">Champ vide ou saisie invalide.</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">Date de naissance</label>
                        <Input
                          value={formData.emp_birth_date}
                          onChange={(e) => handleInputChange("emp_birth_date", e.target.value)}
                          disabled={!isEditing}
                          type="date"
                          className={`${errors.emp_birth_date ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                        />
                        {errors.emp_birth_date && isEditing && (
                          <p className="text-red-500 text-sm mt-1">Champ vide ou saisie invalide.</p>
                        )}
                      </div>

                      {saved && (
                        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                          Employé modifié avec succès!
                        </div>
                      )}

                      <div className="flex gap-4 justify-end pt-6">
                        <Button
                          onClick={handleModifie}
                          disabled={isEditing}
                          className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
                        >
                          Modifie
                        </Button>
                        <Button
                          onClick={handleSave}
                          disabled={!isEditing}
                          className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
                        >
                          Sauvegarde
                        </Button>
                        <Button
                          onClick={handleClose}
                          disabled={isEditing}
                          variant="outline"
                          className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}
                        >
                          Ferme
                        </Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Emergency Contact Tab */}
                  <TabsContent value="contact">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">Contact d'Urgence</h3>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Prénom</label>
                          <Input value={emergencyContact.contact_fname} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setEmergencyContact({ ...emergencyContact, contact_fname: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Nom</label>
                          <Input value={emergencyContact.contact_lname} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setEmergencyContact({ ...emergencyContact, contact_lname: e.target.value })} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Téléphone</label>
                          <Input value={emergencyContact.contact_number} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setEmergencyContact({ ...emergencyContact, contact_number: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Lien de Parenté</label>
                          <Select value={emergencyContact.contact_link} onValueChange={(value) => isEditing && setEmergencyContact({ ...emergencyContact, contact_link: value })} disabled={!isEditing}>
                            <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {["Père", "Mère", "Epoux(se)", "Fils", "Fille", "Oncle", "Tante", "Cousin(e)", "Grand Parent", "Autre"].map(link => (
                                <SelectItem key={link} value={link}>{link}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Address Tab */}
                  <TabsContent value="address">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">Adresse de Résidence</h3>
                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">Adresse Ligne 1 *</label>
                        <Input value={address.add_street1} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setAddress({ ...address, add_street1: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">Adresse Ligne 2</label>
                        <Input value={address.add_street2 || ""} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setAddress({ ...address, add_street2: e.target.value })} />
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Ville *</label>
                          <Input value={address.add_city} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setAddress({ ...address, add_city: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">État/Province *</label>
                          <Input value={address.add_state} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setAddress({ ...address, add_state: e.target.value })} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Pays *</label>
                          <Input value={address.add_country} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setAddress({ ...address, add_country: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Code Postal *</label>
                          <Input value={address.add_zip} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setAddress({ ...address, add_zip: e.target.value })} />
                        </div>
                      </div>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Health Tab */}
                  <TabsContent value="health">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">État de Santé</h3>
                      <div className="flex items-center gap-3">
                        <Checkbox checked={healthStatus.allergy} onCheckedChange={(checked) => isEditing && setHealthStatus({ ...healthStatus, allergy: checked as boolean })} disabled={!isEditing} />
                        <label className="text-sm font-medium text-[#111827]">A des allergies</label>
                      </div>
                      {healthStatus.allergy && (
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Liste des Allergies</label>
                          <Textarea value={healthStatus.allergy_list} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setHealthStatus({ ...healthStatus, allergy_list: e.target.value })} />
                        </div>
                      )}
                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">Sous médication pour (optionnel)</label>
                        <div className="grid grid-cols-2 gap-3 mt-2">
                          {["Cholestérol", "Hypertension", "Diabète", "Coeur"].map((med) => (
                            <div key={med} className="flex items-center gap-2">
                              <Checkbox
                                checked={healthStatus.med_purpose.includes(med)}
                                onCheckedChange={(checked) => {
                                  if (!isEditing) return
                                  const purposes = healthStatus.med_purpose.split(", ").filter(p => p)
                                  if (checked) {
                                    setHealthStatus({ ...healthStatus, med_purpose: [...purposes, med].join(", ") })
                                  } else {
                                    setHealthStatus({ ...healthStatus, med_purpose: purposes.filter(p => p !== med).join(", ") })
                                  }
                                }}
                                disabled={!isEditing}
                              />
                              <label className="text-sm text-[#111827]">{med}</label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-[#111827] pt-4">Médecin Traitant</h3>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Nom du Médecin</label>
                          <Input value={doctorInfo.doc_name} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setDoctorInfo({ ...doctorInfo, doc_name: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#111827] mb-2">Téléphone</label>
                          <Input value={doctorInfo.doc_phone} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setDoctorInfo({ ...doctorInfo, doc_phone: e.target.value })} />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">Adresse</label>
                        <Input value={doctorInfo.doc_address} disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`} onChange={(e) => setDoctorInfo({ ...doctorInfo, doc_address: e.target.value })} />
                      </div>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Family Tab */}
                  <TabsContent value="family">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Dépendants ({dependents.length})</h3>
                      </div>

                      {/* Form Section for Add/Edit */}
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingDependentCode ? "Modifier Dépendant" : "Ajouter Dépendant"}</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Prénom *</label>
                            <Input
                              disabled={!isEditing}
                              value={dependentFormData.dep_fname || ""}
                              onChange={(e) => setDependentFormData({ ...dependentFormData, dep_fname: e.target.value })}
                              placeholder="Prénom"
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Nom *</label>
                            <Input
                              disabled={!isEditing}
                              value={dependentFormData.dep_lname || ""}
                              onChange={(e) => setDependentFormData({ ...dependentFormData, dep_lname: e.target.value })}
                              placeholder="Nom"
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Sexe *</label>
                            <Select
                              value={dependentFormData.dep_sex || "Homme"}
                              onValueChange={(value) => isEditing && setDependentFormData({ ...dependentFormData, dep_sex: value })}
                              disabled={!isEditing}
                            >
                              <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Homme">Homme</SelectItem>
                                <SelectItem value="Femme">Femme</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Date Naissance *</label>
                            <Input
                              disabled={!isEditing}
                              type="date"
                              value={dependentFormData.dep_birthdate || ""}
                              onChange={(e) => setDependentFormData({ ...dependentFormData, dep_birthdate: e.target.value })}
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Lien de Parenté *</label>
                            <Select
                              value={dependentFormData.dep_link || ""}
                              onValueChange={(value) => isEditing && setDependentFormData({ ...dependentFormData, dep_link: value })}
                              disabled={!isEditing}
                            >
                              <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {["Père", "Mère", "Epoux(se)", "Fils", "Fille", "Oncle", "Tante", "Cousin(e)", "Grand Parent", "Autre"].map(link => (
                                  <SelectItem key={link} value={link}>{link}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Téléphone</label>
                            <Input
                              disabled={!isEditing}
                              value={dependentFormData.dep_phone || ""}
                              onChange={(e) => setDependentFormData({ ...dependentFormData, dep_phone: e.target.value })}
                              placeholder="Téléphone (optionnel)"
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Email</label>
                            <Input
                              disabled={!isEditing}
                              type="email"
                              value={dependentFormData.dep_email || ""}
                              onChange={(e) => setDependentFormData({ ...dependentFormData, dep_email: e.target.value })}
                              placeholder="Email (optionnel)"
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing}
                            onClick={handleSaveDependent}
                            className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingDependentCode}
                            onClick={handleClearDependentForm}
                            variant="outline"
                            className={`${!isEditing || !editingDependentCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>

                      {/* Table Section */}
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Prénom</TableHead>
                            <TableHead>Nom</TableHead>
                            <TableHead>Sexe</TableHead>
                            <TableHead>Date Naissance</TableHead>
                            <TableHead>Lien</TableHead>
                            <TableHead>Actions</TableHead>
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
                                  <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayDependent(dep)}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteDependent(dep.dep_code)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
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
                    <TabsTrigger value="qualifications">Formation</TabsTrigger>
                    <TabsTrigger value="experiences">Expériences</TabsTrigger>
                    <TabsTrigger value="onboarding">Intégration</TabsTrigger>
                    <TabsTrigger value="promotions">Promotions</TabsTrigger>
                  </TabsList>
                  {/* Qualifications Tab */}
                  <TabsContent value="qualifications">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Qualifications ({qualifications.length})</h3>
                      </div>

                      {/* Form Section for Add/Edit */}
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingQualificationCode ? "Modifier Qualification" : "Ajouter Qualification"}</h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Étude *</label>
                            <Input
                              disabled={!isEditing}
                              value={qualificationFormData.emp_study || ""}
                              onChange={(e) => setQualificationFormData({ ...qualificationFormData, emp_study: e.target.value })}
                              placeholder="Domaine d'étude"
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date Début *</label>
                              <Input
                                disabled={!isEditing}
                                type="month"
                                value={qualificationFormData.study_sdate || ""}
                                onChange={(e) => setQualificationFormData({ ...qualificationFormData, study_sdate: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date Fin *</label>
                              <Input
                                disabled={!isEditing}
                                type="month"
                                value={qualificationFormData.study_edate || ""}
                                onChange={(e) => setQualificationFormData({ ...qualificationFormData, study_edate: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Durée *</label>
                              <Select
                                value={qualificationFormData.study_duration || ""}
                                onValueChange={(value) => isEditing && setQualificationFormData({ ...qualificationFormData, study_duration: value })}
                                disabled={!isEditing}
                              >
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Moins d'un an">Moins d'un an</SelectItem>
                                  <SelectItem value="1-2 ans">1-2 ans</SelectItem>
                                  <SelectItem value="2-3 ans">2-3 ans</SelectItem>
                                  <SelectItem value="3-5 ans">3-5 ans</SelectItem>
                                  <SelectItem value="Plus de 5 ans">Plus de 5 ans</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Diplôme *</label>
                              <Select
                                value={qualificationFormData.study_grade || ""}
                                onValueChange={(value) => isEditing && setQualificationFormData({ ...qualificationFormData, study_grade: value })}
                                disabled={!isEditing}
                              >
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Certificat">Certificat</SelectItem>
                                  <SelectItem value="Diplôme">Diplôme</SelectItem>
                                  <SelectItem value="Licence">Licence</SelectItem>
                                  <SelectItem value="Master">Master</SelectItem>
                                  <SelectItem value="Doctorat">Doctorat</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing}
                            onClick={handleSaveQualification}
                            className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingQualificationCode}
                            onClick={handleClearQualificationForm}
                            variant="outline"
                            className={`${!isEditing || !editingQualificationCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>

                      {/* Table Section */}
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Étude</TableHead>
                            <TableHead>Début</TableHead>
                            <TableHead>Fin</TableHead>
                            <TableHead>Durée</TableHead>
                            <TableHead>Diplôme</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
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
                                  <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayQualification(qual)}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteQualification(qual.q_code)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Experiences Tab */}
                  <TabsContent value="experiences">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Expériences ({experiences.length})</h3>
                      </div>

                      {/* Form Section for Add/Edit */}
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingExperienceCode ? "Modifier Expérience" : "Ajouter Expérience"}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date Début *</label>
                              <Input
                                disabled={!isEditing}
                                type="month"
                                value={experienceFormData.exp_sdate || ""}
                                onChange={(e) => setExperienceFormData({ ...experienceFormData, exp_sdate: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date Fin *</label>
                              <Input
                                disabled={!isEditing}
                                type="month"
                                value={experienceFormData.exp_edate || ""}
                                onChange={(e) => setExperienceFormData({ ...experienceFormData, exp_edate: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Poste / Titre *</label>
                            <Input
                              disabled={!isEditing}
                              value={experienceFormData.exp_title || ""}
                              onChange={(e) => setExperienceFormData({ ...experienceFormData, exp_title: e.target.value })}
                              placeholder="Titre du poste"
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Employeur *</label>
                            <Input
                              disabled={!isEditing}
                              value={experienceFormData.employer_name || ""}
                              onChange={(e) => setExperienceFormData({ ...experienceFormData, employer_name: e.target.value })}
                              placeholder="Nom de l'employeur"
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Région / Ville *</label>
                              <Input
                                disabled={!isEditing}
                                value={experienceFormData.employer_area || ""}
                                onChange={(e) => setExperienceFormData({ ...experienceFormData, employer_area: e.target.value })}
                                placeholder="Région"
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Pays *</label>
                              <Input
                                disabled={!isEditing}
                                value={experienceFormData.employer_country || ""}
                                onChange={(e) => setExperienceFormData({ ...experienceFormData, employer_country: e.target.value })}
                                placeholder="Pays"
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing}
                            onClick={handleSaveExperience}
                            className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingExperienceCode}
                            onClick={handleClearExperienceForm}
                            variant="outline"
                            className={`${!isEditing || !editingExperienceCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>

                      {/* Table Section */}
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Début</TableHead>
                            <TableHead>Fin</TableHead>
                            <TableHead>Poste</TableHead>
                            <TableHead>Employeur</TableHead>
                            <TableHead>Région</TableHead>
                            <TableHead>Pays</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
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
                                  <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayExperience(exp)}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteExperience(exp.exp_code)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Onboarding Tab */}
                  <TabsContent value="onboarding">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">Intégration</h3>

                      {/* Form Section for Add/Edit */}
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">Enregistrer/Modifier Intégration</h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Date d'Intégration *</label>
                            <Input
                              type="date"
                              disabled={!isEditing || formData.emp_status === "Actif"}
                              value={onboardingFormData.emp_onb_date || ""}
                              onChange={(e) => setOnboardingFormData({ ...onboardingFormData, emp_onb_date: e.target.value })}
                              className={`${!isEditing || formData.emp_status === "Actif" ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                            <p className="text-xs text-gray-500 mt-1">Disponible uniquement si le statut est "Inactif"</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Commentaire</label>
                            <Textarea
                              disabled={!isEditing || formData.emp_status === "Actif"}
                              value={onboardingFormData.emp_onb_comment || ""}
                              onChange={(e) => setOnboardingFormData({ ...onboardingFormData, emp_onb_comment: e.target.value })}
                              className={`${!isEditing || formData.emp_status === "Actif" ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing || formData.emp_status === "Actif"}
                            onClick={handleSaveOnboarding}
                            className={`${!isEditing || formData.emp_status === "Actif" ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                        </div>
                      </Card>

                      {/* Conditional Buttons */}
                      <div className="flex gap-2">
                        <Button
                          disabled={!isEditing || formData.emp_status !== "Actif"}
                          className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
                        >
                          Salaire
                        </Button>
                        <Button
                          disabled={!isEditing || formData.emp_status !== "Actif"}
                          className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
                        >
                          Documentation
                        </Button>
                      </div>

                      {/* Current Onboarding Record */}
                      {onboarding && (
                        <Card className="p-4 border-green-200">
                          <h4 className="font-semibold text-[#111827] mb-3">Entrée en Fonction Enregistrée</h4>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><span className="text-gray-600">Date:</span> <strong>{onboarding.emp_onb_date}</strong></div>
                            <div><span className="text-gray-600">Statut:</span> <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">Actif</span></div>
                            {onboarding.emp_onb_comment && <div className="col-span-2"><span className="text-gray-600">Commentaire:</span> {onboarding.emp_onb_comment}</div>}
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayOnboarding(onboarding)}><Edit className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteOnboarding(1)}><Trash2 className="w-4 h-4" /></Button>
                          </div>
                        </Card>
                      )}

                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>


                  {/* Promotions Tab */}
                  <TabsContent value="promotions">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Promotions ({promotions.length})</h3>
                      </div>

                      {/* Form Section for Add/Edit */}
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingPromotionCode ? "Modifier Promotion" : "Ajouter Promotion"}</h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Fonction *</label>
                            <Input
                              disabled={!isEditing || formData.emp_status !== "Actif"}
                              value={promotionFormData.funct_name || ""}
                              onChange={(e) => setPromotionFormData({ ...promotionFormData, funct_name: e.target.value })}
                              placeholder="Titre de la fonction"
                              className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                            <p className="text-xs text-gray-500 mt-1">Disponible uniquement si le statut est "Actif"</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Date Début *</label>
                            <Input
                              type="date"
                              disabled={!isEditing || formData.emp_status !== "Actif"}
                              value={promotionFormData.emp_prom_sdate || ""}
                              onChange={(e) => setPromotionFormData({ ...promotionFormData, emp_prom_sdate: e.target.value })}
                              className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Commentaire</label>
                            <Textarea
                              disabled={!isEditing || formData.emp_status !== "Actif"}
                              value={promotionFormData.emp_prom_comment || ""}
                              onChange={(e) => setPromotionFormData({ ...promotionFormData, emp_prom_comment: e.target.value })}
                              className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing || formData.emp_status !== "Actif"}
                            onClick={handleSavePromotion}
                            className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingPromotionCode}
                            onClick={handleClearPromotionForm}
                            variant="outline"
                            className={`${!isEditing || !editingPromotionCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>

                      {/* Conditional Buttons */}
                      <div className="flex gap-2">
                        <Button
                          disabled={!isEditing || formData.emp_status !== "Actif" || promotions.length === 0}
                          className={`${!isEditing || formData.emp_status !== "Actif" || promotions.length === 0 ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
                        >
                          Salaire
                        </Button>
                        <Button
                          disabled={!isEditing || formData.emp_status !== "Actif" || promotions.length === 0}
                          className={`${!isEditing || formData.emp_status !== "Actif" || promotions.length === 0 ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
                        >
                          Documentation
                        </Button>
                      </div>

                      {/* Table Section */}
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Fonction</TableHead>
                            <TableHead>Date Début</TableHead>
                            <TableHead>Commentaire</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {promotions.map((prom) => (
                            <TableRow key={prom.emp_prom_code}>
                              <TableCell>{prom.funct_name}</TableCell>
                              <TableCell>{prom.emp_prom_sdate}</TableCell>
                              <TableCell>{prom.emp_prom_comment}</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayPromotion(prom)}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeletePromotion(prom.emp_prom_code)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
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
                    <TabsTrigger value="assignments">Affectations</TabsTrigger>
                    <TabsTrigger value="schedule">Horaire</TabsTrigger>
                    <TabsTrigger value="salary">Historique Salarial </TabsTrigger>
                    <TabsTrigger value="loans">Prêts et Avances</TabsTrigger>
                    <TabsTrigger value="benefits">Bénéfices et Avantages</TabsTrigger>
                    <TabsTrigger value="deductions">Déductions</TabsTrigger>
                  </TabsList>

                  {/* Assignments Tab */}
                  <TabsContent value="assignments">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Affectations ({assignments.length})</h3>
                      </div>

                      {/* Form Section for Add/Edit */}
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingAssignmentCode ? "Modifier Affectation" : "Ajouter Affectation"}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Code Poste *</label>
                              <Input
                                disabled={!isEditing}
                                value={assignmentFormData.station_code || ""}
                                onChange={(e) => setAssignmentFormData({ ...assignmentFormData, station_code: e.target.value })}
                                placeholder="Code du poste"
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Nom du Poste *</label>
                              <Input
                                disabled={!isEditing}
                                value={assignmentFormData.station_name || ""}
                                onChange={(e) => setAssignmentFormData({ ...assignmentFormData, station_name: e.target.value })}
                                placeholder="Nom du poste"
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date Affectation *</label>
                              <Input
                                disabled={!isEditing}
                                type="date"
                                value={assignmentFormData.ass_date || ""}
                                onChange={(e) => setAssignmentFormData({ ...assignmentFormData, ass_date: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Statut *</label>
                              <Select
                                value={assignmentFormData.ass_status || "Actif"}
                                onValueChange={(value) => isEditing && setAssignmentFormData({ ...assignmentFormData, ass_status: value })}
                                disabled={!isEditing}
                              >
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Actif">Actif</SelectItem>
                                  <SelectItem value="Inactif">Inactif</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Commentaire</label>
                            <Textarea
                              disabled={!isEditing}
                              value={assignmentFormData.ass_comment || ""}
                              onChange={(e) => setAssignmentFormData({ ...assignmentFormData, ass_comment: e.target.value })}
                              placeholder="Commentaire (optionnel)"
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing}
                            onClick={handleSaveAssignment}
                            className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingAssignmentCode}
                            onClick={handleClearAssignmentForm}
                            variant="outline"
                            className={`${!isEditing || !editingAssignmentCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>

                      {/* Table Section */}
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Code Poste</TableHead>
                            <TableHead>Nom du Poste</TableHead>
                            <TableHead>Date Affectation</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead>Commentaire</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {assignments.map((ass) => (
                            <TableRow key={ass.ass_code}>
                              <TableCell>{ass.station_code}</TableCell>
                              <TableCell>{ass.station_name}</TableCell>
                              <TableCell>{ass.ass_date}</TableCell>
                              <TableCell><span className={`px-2 py-1 rounded text-xs ${ass.ass_status === "Actif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{ass.ass_status}</span></TableCell>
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
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Schedule Tab */}
                  <TabsContent value="schedule">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Horaire de Travail ({schedules.length})</h3>
                        <Button aria-label="Ajouter horaire" disabled={!isEditing} onClick={() => setEditingScheduleCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />Ajouter</Button>
                      </div>

                      {/* Form Section for Add/Edit */}
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingScheduleCode && editingScheduleCode !== -1 ? "Modifier Planning" : "Ajouter Planning"}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Type Horaire *</label>
                              <Select
                                value={scheduleFormData.sched_name || "Jour Standard"}
                                onValueChange={(value) => isEditing && setScheduleFormData({ ...scheduleFormData, sched_name: value })}
                                disabled={!isEditing}
                              >
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Jour Standard">Jour Standard</SelectItem>
                                  <SelectItem value="Nuit Standard">Nuit Standard</SelectItem>
                                  <SelectItem value="Jour Flexible">Jour Flexible</SelectItem>
                                  <SelectItem value="Nuit Flexible">Nuit Flexible</SelectItem>
                                  <SelectItem value="Télétravail">Télétravail</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date *</label>
                              <Input
                                disabled={!isEditing}
                                type="date"
                                value={scheduleFormData.sched_date || ""}
                                onChange={(e) => setScheduleFormData({ ...scheduleFormData, sched_date: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Remarque</label>
                            <Select
                              value={scheduleFormData.sched_remark || "NONE"}
                              onValueChange={(value) => isEditing && setScheduleFormData({ ...scheduleFormData, sched_remark: value === "NONE" ? "" : value })}
                              disabled={!isEditing}
                            >
                              <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                <SelectValue placeholder="Sélectionner une remarque" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="NONE">Aucune</SelectItem>
                                <SelectItem value="AMO">Absence Motivée</SelectItem>
                                <SelectItem value="DSO">Double Service</SelectItem>
                                <SelectItem value="Off">Off d'Office</SelectItem>
                                <SelectItem value="TJO">Travail Jour Off</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing}
                            onClick={handleSaveSchedule}
                            className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingScheduleCode || editingScheduleCode === -1}
                            onClick={handleClearScheduleForm}
                            variant="outline"
                            className={`${!isEditing || !editingScheduleCode || editingScheduleCode === -1 ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>

                      {/* Table Section */}
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Type Horaire</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Remarque</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {schedules.map((sched) => (
                            <TableRow key={sched.emp_sched}>
                              <TableCell>{sched.sched_name}</TableCell>
                              <TableCell>{sched.sched_date ? new Date(sched.sched_date).toLocaleDateString() : "-"}</TableCell>
                              <TableCell>
                                {sched.sched_remark && (
                                  <span className={`px-2 py-1 rounded text-xs ${sched.sched_remark === "Off" ? "bg-gray-100 text-gray-700" : sched.sched_remark === "TJO" ? "bg-amber-100 text-amber-700" : sched.sched_remark === "AMO" ? "bg-yellow-100 text-yellow-700" : sched.sched_remark === "DSO" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-700"}`}>
                                    {sched.sched_remark === "AMO" ? "Absence Motivée" : sched.sched_remark === "DSO" ? "Double Service" : sched.sched_remark === "Off" ? "Off d'Office" : sched.sched_remark === "TJO" ? "Travail Jour Off" : sched.sched_remark}
                                  </span>
                                )}
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button aria-label={`Modifier horaire ${sched.emp_sched}`} variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplaySchedule(sched)}><Edit className="w-4 h-4" /></Button>
                                  <Button aria-label={`Supprimer horaire ${sched.emp_sched}`} variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteSchedule(sched.emp_sched)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Salary Tab */}
                  <TabsContent value="salary">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Historique Salarial ({salaries.length})</h3>
                        <Button disabled={!isEditing} onClick={() => setEditingSalaryCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />Ajouter</Button>
                      </div>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingSalaryCode ? "Modifier Salaire" : "Ajouter Salaire"}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date Octroi *</label>
                              <Input
                                disabled={!isEditing}
                                type="date"
                                value={salaryFormData.emp_sal_sdate || ""}
                                onChange={(e) => setSalaryFormData({ ...salaryFormData, emp_sal_sdate: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Type *</label>
                              <Select
                                value={salaryFormData.emp_sal_type || "Mois"}
                                onValueChange={(value) => isEditing && setSalaryFormData({ ...salaryFormData, emp_sal_type: value })}
                                disabled={!isEditing}
                              >
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Mois">Mois</SelectItem>
                                  <SelectItem value="Heure">Heure</SelectItem>
                                  <SelectItem value="Jour">Jour</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Montant *</label>
                            <Input
                              disabled={!isEditing}
                              type="number"
                              value={salaryFormData.emp_sal_amount || ""}
                              onChange={(e) => setSalaryFormData({ ...salaryFormData, emp_sal_amount: parseFloat(e.target.value) || 0 })}
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing}
                            onClick={handleSaveSalary}
                            className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingSalaryCode}
                            onClick={handleClearSalaryForm}
                            variant="outline"
                            className={`${!isEditing || !editingSalaryCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date Octroi</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Montant</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {salaries.map((sal) => (
                            <TableRow key={sal.emp_sal_code}>
                              <TableCell>{sal.emp_sal_sdate}</TableCell>
                              <TableCell>{sal.emp_sal_type}</TableCell>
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
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Loans Tab */}
                  <TabsContent value="loans">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Prêts et Avances ({loans.length})</h3>
                        <Button disabled={!isEditing} onClick={() => setEditingLoanCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />Ajouter</Button>
                      </div>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingLoanCode ? "Modifier Prêt" : "Ajouter Prêt"}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Type *</label>
                              <Select
                                value={loanFormData.ln_type || ""}
                                onValueChange={(value) => isEditing && setLoanFormData({ ...loanFormData, ln_type: value })}
                                disabled={!isEditing}
                              >
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                  <SelectValue placeholder="Sélectionner..." />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Prêt Institution">Prêt Institution</SelectItem>
                                  <SelectItem value="Avance Salaire">Avance Salaire</SelectItem>
                                  <SelectItem value="Prêt Personnel">Prêt Personnel</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date *</label>
                              <Input
                                disabled={!isEditing}
                                type="date"
                                value={loanFormData.emp_ln_date || ""}
                                onChange={(e) => setLoanFormData({ ...loanFormData, emp_ln_date: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Montant *</label>
                              <Input
                                disabled={!isEditing}
                                type="number"
                                value={loanFormData.emp_ln_grant || ""}
                                onChange={(e) => setLoanFormData({ ...loanFormData, emp_ln_grant: parseFloat(e.target.value) || 0 })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Intérêt</label>
                              <Input
                                disabled={!isEditing}
                                type="number"
                                value={loanFormData.emp_ln_interest || ""}
                                onChange={(e) => setLoanFormData({ ...loanFormData, emp_ln_interest: parseFloat(e.target.value) || 0 })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Dette</label>
                              <Input
                                disabled={!isEditing}
                                type="number"
                                value={loanFormData.emp_ln_debt || ""}
                                onChange={(e) => setLoanFormData({ ...loanFormData, emp_ln_debt: parseFloat(e.target.value) || 0 })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Termes</label>
                              <Input
                                disabled={!isEditing}
                                type="number"
                                value={loanFormData.emp_ln_term || ""}
                                onChange={(e) => setLoanFormData({ ...loanFormData, emp_ln_term: parseInt(e.target.value) || 0 })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Prélèvement</label>
                              <Input
                                disabled={!isEditing}
                                type="number"
                                value={loanFormData.emp_ln_levy || ""}
                                onChange={(e) => setLoanFormData({ ...loanFormData, emp_ln_levy: parseFloat(e.target.value) || 0 })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Statut</label>
                              <Select
                                value={loanFormData.emp_ln_status || "Actif"}
                                onValueChange={(value) => isEditing && setLoanFormData({ ...loanFormData, emp_ln_status: value })}
                                disabled={!isEditing}
                              >
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Actif">Actif</SelectItem>
                                  <SelectItem value="Fermé">Fermé</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing}
                            onClick={handleSaveLoan}
                            className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingLoanCode}
                            onClick={handleClearLoanForm}
                            variant="outline"
                            className={`${!isEditing || !editingLoanCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Type</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Montant</TableHead>
                            <TableHead>Intérêt</TableHead>
                            <TableHead>Dette</TableHead>
                            <TableHead>Termes</TableHead>
                            <TableHead>Prélèvement</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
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
                              <TableCell><span className={`px-2 py-1 rounded text-xs ${loan.emp_ln_status === "Actif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{loan.emp_ln_status}</span></TableCell>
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
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Benefits Tab */}
                  <TabsContent value="benefits">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Bénéfices et Avantages ({benefits.length})</h3>
                        <Button disabled={!isEditing} onClick={() => setEditingBenefitCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />Ajouter</Button>
                      </div>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingBenefitCode ? "Modifier Bénéfice" : "Ajouter Bénéfice"}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Nom du Bénéfice *</label>
                              <Input
                                disabled={!isEditing}
                                value={benefitFormData.bnf_name || ""}
                                onChange={(e) => setBenefitFormData({ ...benefitFormData, bnf_name: e.target.value })}
                                placeholder="Ex: Assurance Santé"
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date Octroi *</label>
                              <Input
                                disabled={!isEditing}
                                type="date"
                                value={benefitFormData.emp_bnf_date || ""}
                                onChange={(e) => setBenefitFormData({ ...benefitFormData, emp_bnf_date: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Valeur *</label>
                              <Input
                                disabled={!isEditing}
                                type="number"
                                value={benefitFormData.emp_bnf_val || ""}
                                onChange={(e) => setBenefitFormData({ ...benefitFormData, emp_bnf_val: parseFloat(e.target.value) || 0 })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div className="flex items-center gap-3">
                              <Checkbox
                                checked={benefitFormData.emp_bnf_pay || false}
                                onCheckedChange={(checked) => isEditing && setBenefitFormData({ ...benefitFormData, emp_bnf_pay: checked as boolean })}
                                disabled={!isEditing}
                              />
                              <label className="text-sm font-medium text-[#111827]">Sur Paie</label>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Commentaire</label>
                            <Textarea
                              disabled={!isEditing}
                              value={benefitFormData.emp_bnf_comment || ""}
                              onChange={(e) => setBenefitFormData({ ...benefitFormData, emp_bnf_comment: e.target.value })}
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing}
                            onClick={handleSaveBenefit}
                            className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingBenefitCode}
                            onClick={handleClearBenefitForm}
                            variant="outline"
                            className={`${!isEditing || !editingBenefitCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Bénéfice</TableHead>
                            <TableHead>Date Octroi</TableHead>
                            <TableHead>Valeur</TableHead>
                            <TableHead>Sur Paie</TableHead>
                            <TableHead>Commentaire</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {benefits.map((bnf) => (
                            <TableRow key={bnf.bnf_code}>
                              <TableCell>{bnf.bnf_name}</TableCell>
                              <TableCell>{bnf.emp_bnf_date}</TableCell>
                              <TableCell>{bnf.emp_bnf_val.toLocaleString()} HTG</TableCell>
                              <TableCell>{bnf.emp_bnf_pay ? "Oui" : "Non"}</TableCell>
                              <TableCell>{bnf.emp_bnf_comment}</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayBenefit(bnf)}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteBenefit(bnf.bnf_code)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Deductions Tab */}
                  <TabsContent value="deductions">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Déductions et Taxes ({deductibles.length})</h3>
                        <Button disabled={!isEditing} onClick={() => setEditingDeductibleCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />Ajouter</Button>
                      </div>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingDeductibleCode ? "Modifier Déduction" : "Ajouter Déduction"}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Type Déduction *</label>
                              <Input
                                disabled={!isEditing}
                                value={deductibleFormData.deduct_name || ""}
                                onChange={(e) => setDeductibleFormData({ ...deductibleFormData, deduct_name: e.target.value })}
                                placeholder="Ex: Impôt sur le Revenu"
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date Effective *</label>
                              <Input
                                disabled={!isEditing}
                                type="date"
                                value={deductibleFormData.emp_dct_edate || ""}
                                onChange={(e) => setDeductibleFormData({ ...deductibleFormData, emp_dct_edate: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Montant *</label>
                              <Input
                                disabled={!isEditing}
                                type="number"
                                value={deductibleFormData.emp_dct_amnt || ""}
                                onChange={(e) => setDeductibleFormData({ ...deductibleFormData, emp_dct_amnt: parseFloat(e.target.value) || 0 })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Statut</label>
                              <Select
                                value={deductibleFormData.emp_dct_status || "Actif"}
                                onValueChange={(value) => isEditing && setDeductibleFormData({ ...deductibleFormData, emp_dct_status: value })}
                                disabled={!isEditing}
                              >
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Actif">Actif</SelectItem>
                                  <SelectItem value="Inactif">Inactif</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing}
                            onClick={handleSaveDeductible}
                            className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingDeductibleCode}
                            onClick={handleClearDeductibleForm}
                            variant="outline"
                            className={`${!isEditing || !editingDeductibleCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Type Déduction</TableHead>
                            <TableHead>Date Effective</TableHead>
                            <TableHead>Montant</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {deductibles.map((ded) => (
                            <TableRow key={ded.deduct_code}>
                              <TableCell>{ded.deduct_name}</TableCell>
                              <TableCell>{ded.emp_dct_edate}</TableCell>
                              <TableCell>{ded.emp_dct_amnt.toLocaleString()} HTG</TableCell>
                              <TableCell><span className={`px-2 py-1 rounded text-xs ${ded.emp_dct_status === "Actif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{ded.emp_dct_status}</span></TableCell>
                              <TableCell><div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayDeductible(ded)}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteDeductible(ded.deduct_code)}><Trash2 className="w-4 h-4" /></Button>
                                </div></TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </TabsContent>

            <TabsContent value="autres">
              <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
                {/* <h3 className="mb-4 font-semibold text-lg">Travail & Rémunération</h3> */}
                <Tabs defaultValue="offboarding">
                  <TabsList>
                    <TabsTrigger value="offboarding">Congés</TabsTrigger>
                    <TabsTrigger value="sanctions">Sanctions</TabsTrigger>
                    <TabsTrigger value="leave">Départ</TabsTrigger>
                  </TabsList>

                  {/* Offboarding Tab */}
                  <TabsContent value="offboarding">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-[#111827]">Départ / Cessation</h3>

                      {/* Form Section for Add/Edit */}
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">Enregistrer/Modifier Fin de Service</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date de Cessation *</label>
                              <Input
                                type="date"
                                disabled={!isEditing || formData.emp_status !== "Actif"}
                                value={offboarding?.emp_off_date || ""}
                                onChange={(e) => setOffboarding(offboarding ? { ...offboarding, emp_off_date: e.target.value } : { emp_off_date: e.target.value, emp_off_reason: "", emp_off_comment: "" })}
                                className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                              <p className="text-xs text-gray-500 mt-1">Disponible uniquement si le statut est "Actif"</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Raison *</label>
                              <Select
                                value={offboarding?.emp_off_reason || ""}
                                onValueChange={(value) => isEditing && formData.emp_status === "Actif" && setOffboarding(offboarding ? { ...offboarding, emp_off_reason: value } : { emp_off_date: "", emp_off_reason: value, emp_off_comment: "" })}
                                disabled={!isEditing || formData.emp_status !== "Actif"}
                              >
                                <SelectTrigger disabled={!isEditing || formData.emp_status !== "Actif"} className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`}>
                                  <SelectValue placeholder="Sélectionner..." />
                                </SelectTrigger>
                                <SelectContent>
                                  {["Abandon", "Démission", "Décès", "Invalidité", "Révocation"].map(reason => (
                                    <SelectItem key={reason} value={reason}>{reason}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Commentaire</label>
                            <Textarea
                              disabled={!isEditing || formData.emp_status !== "Actif"}
                              value={offboarding?.emp_off_comment || ""}
                              onChange={(e) => setOffboarding(offboarding ? { ...offboarding, emp_off_comment: e.target.value } : { emp_off_date: "", emp_off_reason: "", emp_off_comment: e.target.value })}
                              className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing || formData.emp_status !== "Actif"}
                            onClick={() => {
                              if (!offboarding?.emp_off_date || !offboarding?.emp_off_reason) {
                                alert("Champ vide ou saisie invalide.")
                                return
                              }
                              // Check if offboarding date > onboarding date to set status to Inactif
                              if (onboarding && new Date(offboarding.emp_off_date) > new Date(onboarding.emp_onb_date)) {
                                setFormData({ ...formData, emp_status: "Inactif" })
                              }
                              setSaved(true)
                            }}
                            className={`${!isEditing || formData.emp_status !== "Actif" ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                        </div>
                      </Card>

                      {/* Documentation Button - Only Active if Status is Inactif */}
                      <div className="flex gap-2">
                        <Button
                          disabled={!isEditing || formData.emp_status !== "Inactif"}
                          className={`${!isEditing || formData.emp_status !== "Inactif" ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
                        >
                          Documentation
                        </Button>
                      </div>

                      {/* Current Offboarding Record */}
                      {offboarding && (
                        <Card className="p-4 border-red-200">
                          <h4 className="font-semibold text-[#111827] mb-3">Fin de Service Enregistrée</h4>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><span className="text-gray-600">Date:</span> <strong>{offboarding.emp_off_date}</strong></div>
                            <div><span className="text-gray-600">Raison:</span> <strong>{offboarding.emp_off_reason}</strong></div>
                            {offboarding.emp_off_comment && <div className="col-span-2"><span className="text-gray-600">Commentaire:</span> {offboarding.emp_off_comment}</div>}
                            <div className="col-span-2"><span className="text-gray-600">Statut de l'Employé:</span> <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">Inactif</span></div>
                          </div>
                        </Card>
                      )}

                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Sanctions Tab */}
                  <TabsContent value="sanctions">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Sanctions ({sanctions.length})</h3>
                        <Button disabled={!isEditing} onClick={() => setEditingSanctionCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />Ajouter</Button>
                      </div>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingSanctionCode ? "Modifier Sanction" : "Ajouter Sanction"}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Code Sanction *</label>
                              <Input
                                disabled={!isEditing}
                                value={sanctionFormData.sanc_code || ""}
                                onChange={(e) => setSanctionFormData({ ...sanctionFormData, sanc_code: e.target.value })}
                                placeholder="Ex: AVER"
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Type Sanction *</label>
                              <Input
                                disabled={!isEditing}
                                value={sanctionFormData.sanc_name || ""}
                                onChange={(e) => setSanctionFormData({ ...sanctionFormData, sanc_name: e.target.value })}
                                placeholder="Ex: Avertissement"
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date *</label>
                              <Input
                                disabled={!isEditing}
                                type="date"
                                value={sanctionFormData.emp_sanc_date || ""}
                                onChange={(e) => setSanctionFormData({ ...sanctionFormData, emp_sanc_date: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#111827] mb-1">Commentaire</label>
                            <Textarea
                              disabled={!isEditing}
                              value={sanctionFormData.sanc_comment || ""}
                              onChange={(e) => setSanctionFormData({ ...sanctionFormData, sanc_comment: e.target.value })}
                              className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing}
                            onClick={handleSaveSanction}
                            className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingSanctionCode}
                            onClick={handleClearSanctionForm}
                            variant="outline"
                            className={`${!isEditing || !editingSanctionCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>
                      {sanctions.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <p>Aucune sanction enregistrée pour cet employé.</p>
                        </div>
                      ) : (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Code</TableHead>
                              <TableHead>Type Sanction</TableHead>
                              <TableHead>Date</TableHead>
                              <TableHead>Commentaire</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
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
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Leave Tab */}
                  <TabsContent value="leave">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-[#111827]">Gestion des Congés</h3>
                        <Button disabled={!isEditing} onClick={() => setEditingLeaveCode(-1)} className={`${!isEditing ? "bg-gray-300" : "bg-[#ff6600] hover:bg-[#e55a00]"} text-white`}><Plus className="w-4 h-4 mr-2" />Nouvelle Demande</Button>
                      </div>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-3">Balance des Congés</h4>
                        <div className="grid grid-cols-5 gap-4 text-sm">
                          <div><span className="text-gray-600">Alloués:</span> <strong>{leaveBalance.emp_lv_alloc}</strong> jours</div>
                          <div><span className="text-gray-600">Consommés:</span> <strong>{leaveBalance.emp_lv_cons}</strong> jours</div>
                          <div><span className="text-gray-600">Balance:</span> <strong className="text-green-600">{leaveBalance.emp_lv_bal}</strong> jours</div>
                          <div><span className="text-gray-600">Période:</span> <span className={`px-2 py-1 rounded text-xs ${leaveBalance.emp_effec_lv === "Actif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{leaveBalance.emp_effec_lv}</span></div>
                          <div><span className="text-gray-600">Statut:</span> <span className={`px-2 py-1 rounded text-xs ${leaveBalance.emp_leave_status === "Actif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{leaveBalance.emp_leave_status}</span></div>
                        </div>
                      </Card>
                      <Card className="p-4 bg-amber-50 border-amber-200">
                        <h4 className="font-semibold text-[#111827] mb-4">{editingLeaveCode ? "Modifier Demande de Congé" : "Nouvelle Demande de Congé"}</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Code Congé *</label>
                              <Input
                                disabled={!isEditing}
                                value={leaveFormData.leave_code || ""}
                                onChange={(e) => setLeaveFormData({ ...leaveFormData, leave_code: e.target.value })}
                                placeholder="Ex: CONG"
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Type Congé *</label>
                              <Input
                                disabled={!isEditing}
                                value={leaveFormData.leave_name || ""}
                                onChange={(e) => setLeaveFormData({ ...leaveFormData, leave_name: e.target.value })}
                                placeholder="Ex: Congé Annuel"
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date Début *</label>
                              <Input
                                disabled={!isEditing}
                                type="date"
                                value={leaveFormData.emp_lv_sdate || ""}
                                onChange={(e) => setLeaveFormData({ ...leaveFormData, emp_lv_sdate: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Date Fin *</label>
                              <Input
                                disabled={!isEditing}
                                type="date"
                                value={leaveFormData.emp_lv_edate || ""}
                                onChange={(e) => setLeaveFormData({ ...leaveFormData, emp_lv_edate: e.target.value })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Durée (jours) *</label>
                              <Input
                                disabled={!isEditing}
                                type="number"
                                value={leaveFormData.emp_lv_duration || ""}
                                onChange={(e) => setLeaveFormData({ ...leaveFormData, emp_lv_duration: parseInt(e.target.value) || 0 })}
                                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-[#111827] mb-1">Statut</label>
                              <Select
                                value={leaveFormData.status || "En Attente"}
                                onValueChange={(value) => isEditing && setLeaveFormData({ ...leaveFormData, status: value })}
                                disabled={!isEditing}
                              >
                                <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="En Attente">En Attente</SelectItem>
                                  <SelectItem value="Approuvé">Approuvé</SelectItem>
                                  <SelectItem value="Rejeté">Rejeté</SelectItem>
                                  <SelectItem value="Pris">Pris</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                          <Button
                            disabled={!isEditing}
                            onClick={handleSaveLeave}
                            className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                          >
                            Sauvegarde
                          </Button>
                          <Button
                            disabled={!isEditing || !editingLeaveCode}
                            onClick={handleClearLeaveForm}
                            variant="outline"
                            className={`${!isEditing || !editingLeaveCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"}`}
                          >
                            Efface
                          </Button>
                        </div>
                      </Card>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Type</TableHead>
                            <TableHead>Date Début</TableHead>
                            <TableHead>Date Fin</TableHead>
                            <TableHead>Durée</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {leaveRequests.map((leave) => (
                            <TableRow key={leave.emp_lv_code}>
                              <TableCell>{leave.leave_name}</TableCell>
                              <TableCell>{leave.emp_lv_sdate}</TableCell>
                              <TableCell>{leave.emp_lv_edate}</TableCell>
                              <TableCell>{leave.emp_lv_duration} jours</TableCell>
                              <TableCell><span className={`px-2 py-1 rounded text-xs ${leave.status === "Approuvé" ? "bg-green-100 text-green-700" : leave.status === "Rejeté" ? "bg-red-100 text-red-700" : leave.status === "Pris" ? "bg-amber-100 text-amber-700" : "bg-yellow-100 text-yellow-700"}`}>{leave.status}</span></TableCell>
                              <TableCell><div className="flex gap-2">
                                  <Button variant="ghost" size="sm" disabled={!isEditing} onClick={() => handleDisplayLeave(leave)}><Edit className="w-4 h-4" /></Button>
                                  <Button variant="ghost" size="sm" disabled={!isEditing} className="text-red-600" onClick={() => handleDeleteLeave(leave.emp_lv_code)}><Trash2 className="w-4 h-4" /></Button>
                                </div></TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-4 justify-end pt-6">
                        <Button onClick={handleModifie} disabled={isEditing} className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}>Modifie</Button>
                        <Button onClick={handleSave} disabled={!isEditing} className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}>Sauvegarde</Button>
                        <Button onClick={handleClose} disabled={isEditing} variant="outline" className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}>Ferme</Button>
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