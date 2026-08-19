// Service de gestion des affectations des employés aux postes de travail - connecté au
// vrai backend (EmployeeAssignmentController.cs, IEmployeeAssignmentService).
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/EmployeeAssignment";

// Forme exacte renvoyée par le backend (EmployeeAssignmentResponseDto), après conversion camelCase.
export interface EmployeeAssignment {
  assCode: number;
  empCode: string;
  employeeName?: string;
  stationCode: string;
  stationName?: string;
  assDate: string;
  assStatus: string; // "Actif" ou "Inactif"
  assComment?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateEmployeeAssignmentInput {
  empCode: string;
  stationCode: string;
  assDate: string;
  assStatus?: string;
  assComment?: string;
}

export type UpdateEmployeeAssignmentInput = Partial<
  Omit<CreateEmployeeAssignmentInput, "empCode" | "stationCode">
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

// GET /api/EmployeeAssignment/employee/{empCode}
export const getAssignmentsForEmployee = async (
  empCode: string,
): Promise<EmployeeAssignment[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<EmployeeAssignment>>>(
    `${API_BASE}/employee/${empCode}`,
    { params: { page: 1, pageSize: 100 } },
  );
  return data.data.items;
};

// POST /api/EmployeeAssignment (nécessite le rôle super_admin ou admin côté backend)
// Note: le backend refuse la création si l'employé a déjà une affectation "Actif".
export const createEmployeeAssignment = async (
  assignment: CreateEmployeeAssignmentInput,
): Promise<EmployeeAssignment> => {
  const { data } = await axiosInstance.post<ApiResponse<EmployeeAssignment>>(
    API_BASE,
    assignment,
  );
  return data.data;
};

// PUT /api/EmployeeAssignment/{id} (nécessite le rôle super_admin ou admin côté backend)
export const updateEmployeeAssignment = async (
  assCode: number,
  assignment: UpdateEmployeeAssignmentInput,
): Promise<EmployeeAssignment> => {
  const { data } = await axiosInstance.put<ApiResponse<EmployeeAssignment>>(
    `${API_BASE}/${assCode}`,
    assignment,
  );
  return data.data;
};

// POST /api/EmployeeAssignment/{id}/end (nécessite le rôle super_admin ou admin côté backend)
export const endEmployeeAssignment = async (assCode: number): Promise<void> => {
  await axiosInstance.post(`${API_BASE}/${assCode}/end`);
};

// DELETE /api/EmployeeAssignment/{id} (nécessite le rôle super_admin côté backend)
export const deleteEmployeeAssignment = async (assCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${assCode}`);
};
