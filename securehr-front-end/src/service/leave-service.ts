// Service de gestion des types de congé - connecté au vrai backend (LeaveController.cs)
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/Leave";

// Forme exacte attendue/renvoyée par le backend (LeaveResponseDto), après conversion
// camelCase par axiosInstance. Le code (lvCode) est une chaîne de 4 caractères choisie
// par l'utilisateur, pas un identifiant auto-généré.
export interface Leave {
  lvCode: string;
  lvName: string;
  lvDescrip: string;
  lvDuration: number;
  lvPmtTerm: string; // "Payé" ou "Non-payé"
  lvCumulent: number;
  branchId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateLeaveInput = Omit<
  Leave,
  "branchId" | "createdAt" | "updatedAt"
>;
export type UpdateLeaveInput = Partial<CreateLeaveInput>;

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

// GET /api/Leave
export const getLeaves = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  filter?: string;
}): Promise<Leave[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<Leave>>>(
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

// GET /api/Leave/{id} (id est le code, une chaîne de 4 caractères)
export const getLeaveById = async (lvCode: string): Promise<Leave> => {
  const { data } = await axiosInstance.get<ApiResponse<Leave>>(
    `${API_BASE}/${lvCode}`,
  );
  return data.data;
};

// POST /api/Leave (nécessite le rôle super_admin ou admin côté backend)
export const createLeave = async (
  leave: CreateLeaveInput,
): Promise<Leave> => {
  const { data } = await axiosInstance.post<ApiResponse<Leave>>(
    API_BASE,
    leave,
  );
  return data.data;
};

// PUT /api/Leave/{id} (nécessite le rôle super_admin ou admin côté backend)
// Le backend exige que le code soit présent dans le corps de la requête (clé primaire).
export const updateLeave = async (
  lvCode: string,
  leave: UpdateLeaveInput,
): Promise<Leave> => {
  const { data } = await axiosInstance.put<ApiResponse<Leave>>(
    `${API_BASE}/${lvCode}`,
    { lvCode, ...leave },
  );
  return data.data;
};

// DELETE /api/Leave/{id} (nécessite le rôle super_admin côté backend)
export const deleteLeave = async (lvCode: string): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${lvCode}`);
};
