// Service de gestion des bénéfices et avantages - connecté au vrai backend (BenefitController.cs)
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/Benefit";

// Forme exacte attendue/renvoyée par le backend (BenefitResponseDto), après conversion
// camelCase par axiosInstance.
export interface Benefit {
  benefitCode: number;
  benefitName: string;
  benefitDescrip: string;
  benefitEligibility: string;
  branchId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateBenefitInput = Omit<
  Benefit,
  "benefitCode" | "branchId" | "createdAt" | "updatedAt"
>;
export type UpdateBenefitInput = Partial<CreateBenefitInput>;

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

// GET /api/Benefit
export const getBenefits = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  filter?: string;
}): Promise<Benefit[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<Benefit>>>(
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

// GET /api/Benefit/{id}
export const getBenefitById = async (
  benefitCode: number,
): Promise<Benefit> => {
  const { data } = await axiosInstance.get<ApiResponse<Benefit>>(
    `${API_BASE}/${benefitCode}`,
  );
  return data.data;
};

// POST /api/Benefit (nécessite le rôle super_admin ou admin côté backend)
export const createBenefit = async (
  benefit: CreateBenefitInput,
): Promise<Benefit> => {
  const { data } = await axiosInstance.post<ApiResponse<Benefit>>(
    API_BASE,
    benefit,
  );
  return data.data;
};

// PUT /api/Benefit/{id} (nécessite le rôle super_admin ou admin côté backend)
// Le backend exige que le code soit présent dans le corps de la requête (clé primaire).
export const updateBenefit = async (
  benefitCode: number,
  benefit: UpdateBenefitInput,
): Promise<Benefit> => {
  const { data } = await axiosInstance.put<ApiResponse<Benefit>>(
    `${API_BASE}/${benefitCode}`,
    { benefitCode, ...benefit },
  );
  return data.data;
};

// DELETE /api/Benefit/{id} (nécessite le rôle super_admin côté backend)
export const deleteBenefit = async (benefitCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${benefitCode}`);
};

// GET /api/Benefit/{id}/employee-count
export const getBenefitEmployeeCount = async (
  benefitCode: number,
): Promise<number> => {
  const { data } = await axiosInstance.get<ApiResponse<{ count: number }>>(
    `${API_BASE}/${benefitCode}/employee-count`,
  );
  return data.data.count;
};
