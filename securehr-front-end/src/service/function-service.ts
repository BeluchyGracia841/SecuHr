// Service de gestion des fonctions - connecté au vrai backend (FunctionController.cs)
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/Function";

// Forme exacte attendue/renvoyée par le backend (FunctionResponseDto), après conversion
// camelCase par axiosInstance.
export interface FunctionItem {
  funcCode: number;
  funcName: string;
  funcDescrip: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateFunctionInput = Omit<
  FunctionItem,
  "funcCode" | "createdAt" | "updatedAt"
>;
export type UpdateFunctionInput = Partial<CreateFunctionInput>;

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

// GET /api/Function
export const getFunctions = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  filter?: string;
}): Promise<FunctionItem[]> => {
  const { data } = await axiosInstance.get<
    ApiResponse<PagedResult<FunctionItem>>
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

// GET /api/Function/{id}
export const getFunctionById = async (
  funcCode: number,
): Promise<FunctionItem> => {
  const { data } = await axiosInstance.get<ApiResponse<FunctionItem>>(
    `${API_BASE}/${funcCode}`,
  );
  return data.data;
};

// POST /api/Function (nécessite le rôle super_admin ou admin côté backend)
export const createFunction = async (
  func: CreateFunctionInput,
): Promise<FunctionItem> => {
  const { data } = await axiosInstance.post<ApiResponse<FunctionItem>>(
    API_BASE,
    func,
  );
  return data.data;
};

// PUT /api/Function/{id} (nécessite le rôle super_admin ou admin côté backend)
// Le backend exige que le code soit présent dans le corps de la requête (clé primaire).
export const updateFunction = async (
  funcCode: number,
  func: UpdateFunctionInput,
): Promise<FunctionItem> => {
  const { data } = await axiosInstance.put<ApiResponse<FunctionItem>>(
    `${API_BASE}/${funcCode}`,
    { funcCode, ...func },
  );
  return data.data;
};

// DELETE /api/Function/{id} (nécessite le rôle super_admin côté backend)
export const deleteFunction = async (funcCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${funcCode}`);
};

// GET /api/Function/{id}/employee-count
export const getFunctionEmployeeCount = async (
  funcCode: number,
): Promise<number> => {
  const { data } = await axiosInstance.get<ApiResponse<{ count: number }>>(
    `${API_BASE}/${funcCode}/employee-count`,
  );
  return data.data.count;
};

// GET /api/Function/{id}/in-use
export const isFunctionInUse = async (funcCode: number): Promise<boolean> => {
  const { data } = await axiosInstance.get<ApiResponse<{ isInUse: boolean }>>(
    `${API_BASE}/${funcCode}/in-use`,
  );
  return data.data.isInUse;
};
