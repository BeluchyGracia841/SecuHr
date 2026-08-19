// Service de gestion des sanctions appliquées aux employés - connecté au vrai backend
// (EmployeeSanctionController.cs, IEmployeeSanctionService). Gère les INSTANCES de sanction
// (pas le catalogue des types de sanction, voir sanction-service.ts pour SanctionController).
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/EmployeeSanction";

// Forme exacte renvoyée par le backend (EmployeeSanctionResponseDto), après conversion camelCase.
export interface EmployeeSanction {
  empSancCode: number;
  empCode: string;
  employeeName?: string;
  sancCode: string;
  sancName?: string;
  empSancDate: string;
  empSancValue: number;
  sancComment?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateEmployeeSanctionInput {
  empCode: string;
  sancCode: string;
  empSancDate: string;
  sancComment?: string;
}

export interface UpdateEmployeeSanctionInput {
  empSancDate?: string;
  sancComment?: string;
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

// GET /api/EmployeeSanction/employee/{empCode}
export const getSanctionsForEmployee = async (
  empCode: string,
): Promise<EmployeeSanction[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<EmployeeSanction>>>(
    `${API_BASE}/employee/${empCode}`,
    { params: { page: 1, pageSize: 100 } },
  );
  return data.data.items;
};

// POST /api/EmployeeSanction (nécessite le rôle super_admin ou admin côté backend)
// Le backend calcule automatiquement empSancValue à partir du type de sanction (catalogue).
export const createEmployeeSanction = async (
  sanction: CreateEmployeeSanctionInput,
): Promise<EmployeeSanction> => {
  const { data } = await axiosInstance.post<ApiResponse<EmployeeSanction>>(
    API_BASE,
    sanction,
  );
  return data.data;
};

// PUT /api/EmployeeSanction/{id} (nécessite le rôle super_admin ou admin côté backend)
export const updateEmployeeSanction = async (
  empSancCode: number,
  sanction: UpdateEmployeeSanctionInput,
): Promise<EmployeeSanction> => {
  const { data } = await axiosInstance.put<ApiResponse<EmployeeSanction>>(
    `${API_BASE}/${empSancCode}`,
    sanction,
  );
  return data.data;
};

// DELETE /api/EmployeeSanction/{id} (nécessite le rôle super_admin côté backend)
export const deleteEmployeeSanction = async (empSancCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${empSancCode}`);
};
