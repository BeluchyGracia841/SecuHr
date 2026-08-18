// Service de gestion du catalogue des prêts/avances sur salaire - connecté au vrai backend
// (LoanController.cs, entité SalaryLoan). Gère les TYPES de prêt, pas les instances de prêt
// accordées à un employé.
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/Loan";

// Forme exacte attendue/renvoyée par le backend (SalaryLoanResponseDto), après conversion
// camelCase par axiosInstance.
export interface Loan {
  slCode: number;
  slName: string;
  slDescrip: string;
  slCategory: string; // "Prêt Interne" ou "Prêt Externe"
  slEligibility: string;
  branchId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateLoanInput = Omit<
  Loan,
  "slCode" | "branchId" | "createdAt" | "updatedAt"
>;
export type UpdateLoanInput = Partial<CreateLoanInput>;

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

// GET /api/Loan
export const getLoans = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  filter?: string;
}): Promise<Loan[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<Loan>>>(
    API_BASE,
    {
      params: {
        page: params?.page ?? 1,
        pageSize: params?.pageSize ?? 100,
        search: params?.search ?? "",
        filter: params?.filter ?? "",
      },
    },
  );
  return data.data.items;
};

// GET /api/Loan/{id}
export const getLoanById = async (slCode: number): Promise<Loan> => {
  const { data } = await axiosInstance.get<ApiResponse<Loan>>(
    `${API_BASE}/${slCode}`,
  );
  return data.data;
};

// POST /api/Loan (nécessite le rôle super_admin ou admin côté backend)
export const createLoan = async (loan: CreateLoanInput): Promise<Loan> => {
  const { data } = await axiosInstance.post<ApiResponse<Loan>>(
    API_BASE,
    loan,
  );
  return data.data;
};

// PUT /api/Loan/{id} (nécessite le rôle super_admin ou admin côté backend)
// Le backend exige que le code soit présent dans le corps de la requête (clé primaire).
export const updateLoan = async (
  slCode: number,
  loan: UpdateLoanInput,
): Promise<Loan> => {
  const { data } = await axiosInstance.put<ApiResponse<Loan>>(
    `${API_BASE}/${slCode}`,
    { slCode, ...loan },
  );
  return data.data;
};

// DELETE /api/Loan/{id} (nécessite le rôle super_admin côté backend)
export const deleteLoan = async (slCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${slCode}`);
};
