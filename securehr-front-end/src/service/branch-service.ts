// Service de gestion des branches - connecté au vrai backend (BranchController.cs)
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/Branch";

// Forme exacte attendue/renvoyée par le backend (BranchResponseDto), après conversion
// camelCase par axiosInstance. Correspond à la table "branch" du cadre conceptuel.
export interface Branch {
  branchId: number;
  branchName: string;
  branchAddress: string;
  branchPhone1: string;
  branchPhone2?: string;
  branchEmail?: string;
  branchSite?: string;
  branchManager: string;
  branchType: "Siège Social" | "Sous-bureau";
  branchStatus: "Actif" | "Fermé";
  branchLogo?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateBranchInput = Omit<
  Branch,
  "branchId" | "createdAt" | "updatedAt"
>;
export type UpdateBranchInput = Partial<CreateBranchInput>;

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

// GET /api/Branch
export const getBranches = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  filter?: string;
}): Promise<Branch[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<Branch>>>(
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

// GET /api/Branch/{id}
export const getBranchById = async (id: number): Promise<Branch> => {
  const { data } = await axiosInstance.get<ApiResponse<Branch>>(
    `${API_BASE}/${id}`,
  );
  return data.data;
};

// POST /api/Branch (nécessite le rôle super_admin côté backend)
export const createBranch = async (
  branch: CreateBranchInput,
): Promise<Branch> => {
  const { data } = await axiosInstance.post<ApiResponse<Branch>>(
    API_BASE,
    branch,
  );
  return data.data;
};

// PUT /api/Branch/{id} (nécessite le rôle super_admin côté backend)
export const updateBranch = async (
  id: number,
  branch: UpdateBranchInput,
): Promise<Branch> => {
  const { data } = await axiosInstance.put<ApiResponse<Branch>>(
    `${API_BASE}/${id}`,
    { branchId: id, ...branch },
  );
  return data.data;
};

// PATCH /api/Branch/{id}/status (nécessite le rôle super_admin côté backend)
export const updateBranchStatus = async (
  id: number,
  status: "Actif" | "Fermé",
): Promise<void> => {
  await axiosInstance.patch(`${API_BASE}/${id}/status`, { status });
};

// DELETE /api/Branch/{id} (nécessite le rôle super_admin côté backend)
export const deleteBranch = async (id: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${id}`);
};

// GET /api/Branch/active-count
export const getActiveBranchesCount = async (): Promise<number> => {
  const { data } = await axiosInstance.get<ApiResponse<{ count: number }>>(
    `${API_BASE}/active-count`,
  );
  return data.data.count;
};

// Branche active choisie par l'utilisateur (stockage local, pas d'endpoint dédié)
export const connectToBranch = async (id: number): Promise<void> => {
  localStorage.setItem("activeBranchId", id.toString());
};

// Chiffres du jour par branche, pour le tableau de bord.
export interface BranchDashboardData {
  id: number;
  name: string;
  location: string;
  employees: number;
  activePosts: number;
  employeesOnLeave: number;
  loansAmount: number;
  presentToday: number;
  activeSanctions: number;
  leaveRequests: number;
}

// GET /api/Branch/dashboard
export const getBranchesForDashboard = async (): Promise<BranchDashboardData[]> => {
  const { data } = await axiosInstance.get<ApiResponse<BranchDashboardData[]>>(`${API_BASE}/dashboard`);
  return data.data;
};
