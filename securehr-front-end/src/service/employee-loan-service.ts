// Service de gestion des prêts/avances accordés aux employés - connecté au vrai backend
// (EmployeeLoanController.cs, IEmployeeLoanService). Gère les INSTANCES de prêt (pas le
// catalogue des types de prêt, voir loan-service.ts pour SalaryLoan/LoanController).
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/EmployeeLoan";

// Forme exacte renvoyée par le backend (EmployeeLoanResponseDto), après conversion camelCase.
export interface EmployeeLoan {
  empLnCode: number;
  slCode: number;
  slName: string;
  empCode: string;
  empLnDate: string;
  empLnGrant: number;
  empLnInterest: number;
  empLnDebt: number;
  empLnTerm: number;
  empLnLevy: number;
  empLnTlevy: number;
  empLnStatus: string; // "Actif" ou "Fermé"
  actualBalance: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateEmployeeLoanInput {
  empCode: string;
  slCode: number;
  empLnDate: string;
  empLnGrant: number;
  empLnInterest?: number;
  empLnTerm: number;
  empLnTlevy?: number;
}

export interface UpdateEmployeeLoanInput {
  empLnTlevy?: number;
  empLnStatus?: string;
}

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

// GET /api/EmployeeLoan/employee/{empCode}
export const getLoansForEmployee = async (
  empCode: string,
): Promise<EmployeeLoan[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<EmployeeLoan>>>(
    `${API_BASE}/employee/${empCode}`,
    { params: { page: 1, pageSize: 100 } },
  );
  return data.data.items;
};

// GET /api/EmployeeLoan/employee/{empCode}/eligibility
export const checkEmployeeLoanEligibility = async (
  empCode: string,
): Promise<boolean> => {
  const { data } = await axiosInstance.get<ApiResponse<{ eligible: boolean }>>(
    `${API_BASE}/employee/${empCode}/eligibility`,
  );
  return data.data.eligible;
};

// POST /api/EmployeeLoan (nécessite le rôle super_admin ou admin côté backend)
// Le backend calcule automatiquement empLnDebt et empLnLevy à partir du montant,
// de l'intérêt et du terme.
export const createEmployeeLoan = async (
  loan: CreateEmployeeLoanInput,
): Promise<EmployeeLoan> => {
  const { data } = await axiosInstance.post<ApiResponse<EmployeeLoan>>(
    API_BASE,
    loan,
  );
  return data.data;
};

// PUT /api/EmployeeLoan/{id} (nécessite le rôle super_admin ou admin côté backend)
// Seuls le statut et le prélèvement par période peuvent être modifiés après création.
export const updateEmployeeLoan = async (
  empLnCode: number,
  loan: UpdateEmployeeLoanInput,
): Promise<EmployeeLoan> => {
  const { data } = await axiosInstance.put<ApiResponse<EmployeeLoan>>(
    `${API_BASE}/${empLnCode}`,
    loan,
  );
  return data.data;
};

// DELETE /api/EmployeeLoan/{id} (nécessite le rôle super_admin côté backend)
export const deleteEmployeeLoan = async (empLnCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${empLnCode}`);
};
