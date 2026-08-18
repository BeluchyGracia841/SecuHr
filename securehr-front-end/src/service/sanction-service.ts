// Service de gestion des sanctions - connecté au vrai backend (SanctionController.cs)
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/Sanction";

// Forme exacte attendue/renvoyée par le backend (SanctionResponseDto), après conversion
// camelCase par axiosInstance. Le code (sancCode) est une chaîne de 4 caractères choisie
// par l'utilisateur, pas un identifiant auto-généré.
export interface Sanction {
  sancCode: string;
  sancName: string;
  sancDescrip: string;
  sancValue: number;
  branchId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateSanctionInput = Omit<
  Sanction,
  "branchId" | "createdAt" | "updatedAt"
>;
export type UpdateSanctionInput = Partial<CreateSanctionInput>;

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

// GET /api/Sanction
export const getSanctions = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  filter?: string;
}): Promise<Sanction[]> => {
  const { data } = await axiosInstance.get<
    ApiResponse<PagedResult<Sanction>>
  >(API_BASE, {
    params: {
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 100,
      search: params?.search ?? "",
      filter: params?.filter ?? "",
    },
  });
  return data.data.items;
};

// GET /api/Sanction/{id} (id est le code, une chaîne de 4 caractères)
export const getSanctionById = async (
  sancCode: string,
): Promise<Sanction> => {
  const { data } = await axiosInstance.get<ApiResponse<Sanction>>(
    `${API_BASE}/${sancCode}`,
  );
  return data.data;
};

// POST /api/Sanction (nécessite le rôle super_admin ou admin côté backend)
export const createSanction = async (
  sanction: CreateSanctionInput,
): Promise<Sanction> => {
  const { data } = await axiosInstance.post<ApiResponse<Sanction>>(
    API_BASE,
    sanction,
  );
  return data.data;
};

// PUT /api/Sanction/{id} (nécessite le rôle super_admin ou admin côté backend)
// Le backend exige que le code soit présent dans le corps de la requête (clé primaire).
export const updateSanction = async (
  sancCode: string,
  sanction: UpdateSanctionInput,
): Promise<Sanction> => {
  const { data } = await axiosInstance.put<ApiResponse<Sanction>>(
    `${API_BASE}/${sancCode}`,
    { sancCode, ...sanction },
  );
  return data.data;
};

// DELETE /api/Sanction/{id} (nécessite le rôle super_admin côté backend)
export const deleteSanction = async (sancCode: string): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${sancCode}`);
};

// GET /api/Sanction/employee/{empCode}/count
export const getSanctionCountForEmployee = async (
  empCode: string,
): Promise<number> => {
  const { data } = await axiosInstance.get<ApiResponse<number>>(
    `${API_BASE}/employee/${empCode}/count`,
  );
  return data.data;
};
