// src/service/employe-service.ts
import axiosInstance from "@/api/axiosInstance";

export interface Employee {
  emp_code: string;
  emp_firstname: string;
  emp_lastname: string;
  emp_phone1: string;
  emp_phone2?: string;
  emp_email?: string;
  emp_bloodg: string;
  emp_mstatus: string;
  emp_id: string;
  emp_id_type: string;
  emp_sex: string;
  emp_hiring_date: string;
  emp_birth_date: string;
  emp_status: string;
  emp_location?: string; // pas fourni par le backend actuellement
}

// --- Mapping backend (EmployeeResponseDto, camelCase via JSON) -> frontend ---
interface BackendEmployee {
  empCode: string;
  empFirstname: string;
  empLastname: string;
  empPhone1: string;
  empPhone2?: string;
  empEmail?: string;
  empBloodg: string;
  empMstatus: string;
  empId: string;
  empIdType: string;
  empSex: string;
  empHiringDate: string;
  empBirthDate: string;
  empStatus: string;
}

const mapFromBackend = (e: BackendEmployee): Employee => ({
  emp_code: e.empCode,
  emp_firstname: e.empFirstname,
  emp_lastname: e.empLastname,
  emp_phone1: e.empPhone1,
  emp_phone2: e.empPhone2,
  emp_email: e.empEmail,
  emp_bloodg: e.empBloodg,
  emp_mstatus: e.empMstatus,
  emp_id: e.empId,
  emp_id_type: e.empIdType,
  emp_sex: e.empSex,
  emp_hiring_date: e.empHiringDate,
  emp_birth_date: e.empBirthDate,
  emp_status: e.empStatus,
});

// GET ALL (paginé côté backend — on récupère un lot large pour l'instant)
export const getEmployees = async (): Promise<Employee[]> => {
  const res = await axiosInstance.get("/Employee", {
    params: { page: 1, pageSize: 200 },
  });
  const items: BackendEmployee[] = res.data?.data?.items || [];
  return items.map(mapFromBackend);
};

// GET ONE
export const getEmployeeByCode = async (empCode: string): Promise<Employee> => {
  const res = await axiosInstance.get(`/Employee/${empCode}`);
  return mapFromBackend(res.data.data);
};

// CREATE
export const createEmployee = async (emp: Employee): Promise<Employee> => {
  const payload = {
    EmpCode: emp.emp_code,
    EmpFirstname: emp.emp_firstname,
    EmpLastname: emp.emp_lastname,
    EmpPhone1: emp.emp_phone1,
    EmpPhone2: emp.emp_phone2 || null,
    EmpEmail: emp.emp_email || null,
    EmpBloodg: emp.emp_bloodg,
    EmpMstatus: emp.emp_mstatus,
    EmpId: emp.emp_id,
    EmpIdType: emp.emp_id_type,
    EmpSex: emp.emp_sex,
    EmpHiringDate: emp.emp_hiring_date,
    EmpBirthDate: emp.emp_birth_date,
  };
  const res = await axiosInstance.post("/Employee", payload);
  return mapFromBackend(res.data.data);
};

// UPDATE
export const updateEmployee = async (
  empCode: string,
  emp: Partial<Employee>,
): Promise<Employee> => {
  const payload: Record<string, unknown> = {};
  if (emp.emp_firstname !== undefined) payload.EmpFirstname = emp.emp_firstname;
  if (emp.emp_lastname !== undefined) payload.EmpLastname = emp.emp_lastname;
  if (emp.emp_phone1 !== undefined) payload.EmpPhone1 = emp.emp_phone1;
  if (emp.emp_phone2 !== undefined) payload.EmpPhone2 = emp.emp_phone2;
  if (emp.emp_email !== undefined) payload.EmpEmail = emp.emp_email;
  if (emp.emp_bloodg !== undefined) payload.EmpBloodg = emp.emp_bloodg;
  if (emp.emp_mstatus !== undefined) payload.EmpMstatus = emp.emp_mstatus;
  if (emp.emp_status !== undefined) payload.EmpStatus = emp.emp_status;
  const res = await axiosInstance.put(`/Employee/${empCode}`, payload);
  return mapFromBackend(res.data.data);
};

// DELETE
export const deleteEmployee = async (empCode: string): Promise<void> => {
  await axiosInstance.delete(`/Employee/${empCode}`);
};

// --- Sous-ressources exposées directement par EmployeeController.cs ---
// Contrairement à l'enregistrement EmployeePi lui-même, ces sous-ressources n'ont pour la
// plupart QUE des routes de création côté backend (pas de mise à jour ni de suppression
// dédiées) : IEmployeeService n'expose que AddEmployeeXxxAsync pour ces entités.

interface ApiResponse<T> {
  success: boolean;
  message: string | null;
  data: T;
}

// Forme complète renvoyée par GET /Employee/{id} (EmployeeResponseDto), après conversion
// camelCase. Utilisée pour charger la page de modification avec toutes les sous-ressources
// imbriquées en un seul appel.
export interface EmployeeFull {
  empCode: string;
  empFirstname: string;
  empLastname: string;
  empPhone1: string;
  empPhone2?: string;
  empEmail?: string;
  empBloodg: string;
  empMstatus: string;
  empId: string;
  empIdType: string;
  empSex: string;
  empHiringDate: string;
  empBirthDate: string;
  empStatus: string;
  branchId?: number;
  addressCode?: number;
  contactUrgence?: {
    contactFname: string;
    contactLname: string;
    contactNumber: string;
    contactLink: string;
  };
  healthStatus?: {
    allergy: boolean;
    allergyList?: string;
    medPurpose?: string;
    docCode?: number;
  };
  doctors: {
    docCode: number;
    empCode: string;
    docName: string;
    docPhone: string;
    addressCode?: number;
  }[];
  dependents: {
    depCode: number;
    depFname: string;
    depLname: string;
    depSex: string;
    depBirthdate: string;
    depLink: string;
    depPhone?: string;
    depEmail?: string;
  }[];
  qualifications: {
    qCode: number;
    empStudy: string;
    studySdate: string;
    studyEdate: string;
    studyDuration: string;
    studyGrade: string;
  }[];
  experiences: {
    expCode: number;
    expSdate: string;
    expEdate: string;
    expTitle: string;
    employerName: string;
    employerArea: string;
    employerCountry: string;
  }[];
  salaries: { empSalCode: number; empSalSdate: string; empSalType: string; empSalAmount: number }[];
  onboardings: { empRntCode: number; empOnbDate: string; empSalCode: number; empOnbComment?: string }[];
  promotions: {
    empPromCode: number;
    functCode: number;
    functionName?: string;
    empSalCode: number;
    empPromSdate: string;
    empPromComment?: string;
  }[];
  offboarding?: { empOffCode: number; empOffDate: string; empOffReason: string; empOffComment?: string };
}

// GET /api/Employee/{id} - version complète avec toutes les sous-ressources imbriquées.
export const getEmployeeFull = async (empCode: string): Promise<EmployeeFull> => {
  const res = await axiosInstance.get<ApiResponse<EmployeeFull>>(`/Employee/${empCode}`);
  return res.data.data;
};

// POST /api/Employee/{id}/contact-urgence
// Le backend réutilise CreateEmployeeDto pour ce endpoint (bug/raccourci de conception côté
// API : seuls EmpFirstname/EmpLastname/EmpPhone1 sont réellement utilisés côté serveur pour
// construire le contact). Aucune route de mise à jour n'existe : chaque sauvegarde ajoute un
// nouveau contact.
export const addContactUrgence = async (
  empCode: string,
  contact: { contactFname: string; contactLname: string; contactNumber: string; contactLink: string },
): Promise<void> => {
  await axiosInstance.post(`/Employee/${empCode}/contact-urgence`, {
    EmpCode: empCode,
    EmpFirstname: contact.contactFname,
    EmpLastname: contact.contactLname,
    EmpPhone1: contact.contactNumber,
    EmpMstatus: "Célibataire",
    EmpId: "N/A",
    EmpIdType: "Passeport",
    EmpSex: "Homme",
    EmpHiringDate: new Date().toISOString(),
    EmpBirthDate: new Date().toISOString(),
  });
};

// POST /api/Employee/{id}/health-status (upsert côté backend : crée ou met à jour l'unique
// enregistrement de santé de l'employé)
export const saveHealthStatus = async (
  empCode: string,
  health: { allergy: boolean; allergyList?: string; medPurpose?: string; docCode?: number },
): Promise<void> => {
  await axiosInstance.post(`/Employee/${empCode}/health-status`, {
    Allergy: health.allergy,
    AllergyList: health.allergyList ?? "",
    MedPurpose: health.medPurpose ?? "",
    DocCode: health.docCode ?? null,
  });
};

// POST /api/Employee/{id}/dependent (ajout uniquement, pas de mise à jour/suppression
// côté backend)
export const addDependent = async (
  empCode: string,
  dep: {
    depFname: string;
    depLname: string;
    depSex: string;
    depBirthdate: string;
    depLink: string;
    depPhone?: string;
    depEmail?: string;
  },
): Promise<void> => {
  await axiosInstance.post(`/Employee/${empCode}/dependent`, {
    DepFname: dep.depFname,
    DepLname: dep.depLname,
    DepSex: dep.depSex,
    DepBirthdate: dep.depBirthdate,
    DepLink: dep.depLink,
    DepPhone: dep.depPhone ?? "",
    DepEmail: dep.depEmail ?? "",
  });
};

// POST /api/Employee/{id}/qualification (ajout uniquement)
export const addQualification = async (
  empCode: string,
  q: { empStudy: string; studySdate: string; studyEdate: string; studyDuration: string; studyGrade: string },
): Promise<void> => {
  await axiosInstance.post(`/Employee/${empCode}/qualification`, {
    EmpStudy: q.empStudy,
    StudySdate: q.studySdate,
    StudyEdate: q.studyEdate,
    StudyDuration: q.studyDuration,
    StudyGrade: q.studyGrade,
  });
};

// POST /api/Employee/{id}/experience (ajout uniquement)
export const addExperience = async (
  empCode: string,
  exp: {
    expSdate: string;
    expEdate: string;
    expTitle: string;
    employerName: string;
    employerArea: string;
    employerCountry: string;
  },
): Promise<void> => {
  await axiosInstance.post(`/Employee/${empCode}/experience`, {
    ExpSdate: exp.expSdate,
    ExpEdate: exp.expEdate,
    ExpTitle: exp.expTitle,
    EmployerName: exp.employerName,
    EmployerArea: exp.employerArea,
    EmployerCountry: exp.employerCountry,
  });
};

// POST /api/Employee/{id}/onboard (upsert côté backend si l'employé est déjà Actif)
export const onboardEmployee = async (
  empCode: string,
  onb: { empOnbDate: string; empSalCode: number; empOnbComment?: string },
): Promise<void> => {
  await axiosInstance.post(`/Employee/${empCode}/onboard`, {
    EmpOnbDate: onb.empOnbDate,
    EmpSalCode: onb.empSalCode,
    EmpOnbComment: onb.empOnbComment ?? "",
  });
};

// POST /api/Employee/{id}/promote (ajout uniquement, pas de mise à jour/suppression)
export const promoteEmployee = async (
  empCode: string,
  promo: { functCode: number; empSalCode: number; empPromSdate: string; empPromComment?: string },
): Promise<void> => {
  await axiosInstance.post(`/Employee/${empCode}/promote`, {
    FunctCode: promo.functCode,
    EmpSalCode: promo.empSalCode,
    EmpPromSdate: promo.empPromSdate,
    EmpPromComment: promo.empPromComment ?? "",
  });
};

// POST /api/Employee/{id}/offboard (ajout uniquement ; passe l'employé à "Inactif")
export const offboardEmployee = async (
  empCode: string,
  off: { empOffDate: string; empOffReason: string; empOffComment?: string },
): Promise<void> => {
  await axiosInstance.post(`/Employee/${empCode}/offboard`, {
    EmpOffDate: off.empOffDate,
    EmpOffReason: off.empOffReason,
    EmpOffComment: off.empOffComment ?? "",
  });
};
