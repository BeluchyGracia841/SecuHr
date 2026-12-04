// Service de gestion de l'historique salarial des employés - connecté au vrai backend
// (EmployeeSalaryController.cs, IEmployeeSalaryService). Gère les INSTANCES de salaire
// accordées à un employé (pas le type/barème, qui n'existe pas comme catalogue séparé ici).
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/EmployeeSalary";

// Forme exacte renvoyée par le backend (EmployeeSalaryResponseDto), après conversion camelCase.
export interface EmployeeSalary {
  empSalCode: number;
  empCode: string;
  empSalSdate: string;
  empSalType: string; // "Heure", "Jour", "Mois"
  // À quelle cadence le montant est versé : "Mensuel" ou "Quinzaine".
  // Un montant mensuel payé à la quinzaine est divisé par deux par la paie.
  empSalFrequency?: string;
  empSalAmount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateEmployeeSalaryInput {
  empCode: string;
  empSalSdate: string;
  empSalType: string;
  empSalFrequency?: string;
  empSalAmount: number;
}

export type UpdateEmployeeSalaryInput = Partial<
  Omit<CreateEmployeeSalaryInput, "empCode">
>;

interface ApiResponse<T> {
  success: boolean;
  message: string | null;
  data: T;
}

interface PagedResult<T> {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: T[];
}

// GET /api/EmployeeSalary/employee/{empCode}
export const getSalaryHistoryForEmployee = async (
  empCode: string,
): Promise<EmployeeSalary[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<EmployeeSalary>>>(
    `${API_BASE}/employee/${empCode}`,
    { params: { page: 1, pageSize: 100 } },
  );
  return data.data.items;
};

// POST /api/EmployeeSalary (nécessite le rôle super_admin ou admin côté backend)
export const createEmployeeSalary = async (
  salary: CreateEmployeeSalaryInput,
): Promise<EmployeeSalary> => {
  const { data } = await axiosInstance.post<ApiResponse<EmployeeSalary>>(
    API_BASE,
    salary,
  );
  return data.data;
};

// PUT /api/EmployeeSalary/{id} (nécessite le rôle super_admin ou admin côté backend)
export const updateEmployeeSalary = async (
  empSalCode: number,
  salary: UpdateEmployeeSalaryInput,
): Promise<EmployeeSalary> => {
  const { data } = await axiosInstance.put<ApiResponse<EmployeeSalary>>(
    `${API_BASE}/${empSalCode}`,
    salary,
  );
  return data.data;
};

// DELETE /api/EmployeeSalary/{id} (nécessite le rôle super_admin côté backend)
export const deleteEmployeeSalary = async (empSalCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${empSalCode}`);
};
