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
