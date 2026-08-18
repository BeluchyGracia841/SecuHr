// Service de gestion des départements - connecté au vrai backend (DepartmentController.cs)
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/Department";

// Forme exacte attendue/renvoyée par le backend (DepartmentResponseDto), après conversion
// camelCase par axiosInstance.
export interface Department {
  deptCode: number;
  deptName: string;
  deptDescrip: string;
  deptStatus: "Actif" | "Fermé";
  deptLead?: string;
  branchId?: number;
  branchName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateDepartmentInput = Omit<
  Department,
  "deptCode" | "branchName" | "createdAt" | "updatedAt"
>;
export type UpdateDepartmentInput = Partial<CreateDepartmentInput>;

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

// GET /api/Department
export const getDepartments = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  filter?: string;
}): Promise<Department[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<Department>>>(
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

// GET /api/Department/{id}
export const getDepartmentById = async (deptCode: number): Promise<Department> => {
  const { data } = await axiosInstance.get<ApiResponse<Department>>(
    `${API_BASE}/${deptCode}`,
  );
  return data.data;
};

// POST /api/Department (nécessite le rôle super_admin ou admin côté backend)
export const createDepartment = async (
  department: CreateDepartmentInput,
): Promise<Department> => {
  const { data } = await axiosInstance.post<ApiResponse<Department>>(
    API_BASE,
    department,
  );
  return data.data;
};

// PUT /api/Department/{id} (nécessite le rôle super_admin ou admin côté backend)
export const updateDepartment = async (
  deptCode: number,
  department: UpdateDepartmentInput,
): Promise<Department> => {
  const { data } = await axiosInstance.put<ApiResponse<Department>>(
    `${API_BASE}/${deptCode}`,
    department,
  );
  return data.data;
};

// PATCH /api/Department/{id}/status (nécessite le rôle super_admin ou admin côté backend)
export const updateDepartmentStatus = async (
  deptCode: number,
  status: "Actif" | "Fermé",
): Promise<void> => {
  await axiosInstance.patch(`${API_BASE}/${deptCode}/status`, { status });
};

// PATCH /api/Department/{id}/lead (nécessite le rôle super_admin ou admin côté backend)
export const assignDepartmentLead = async (
  deptCode: number,
  leadName: string,
): Promise<void> => {
  await axiosInstance.patch(`${API_BASE}/${deptCode}/lead`, { leadName });
};

// DELETE /api/Department/{id} (nécessite le rôle super_admin côté backend)
export const deleteDepartment = async (deptCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${deptCode}`);
};

// GET /api/Department/{id}/employee-count
export const getDepartmentEmployeeCount = async (deptCode: number): Promise<number> => {
  const { data } = await axiosInstance.get<ApiResponse<{ count: number }>>(
    `${API_BASE}/${deptCode}/employee-count`,
  );
  return data.data.count;
};
