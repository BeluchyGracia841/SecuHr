// Service de gestion des demandes de congé des employés - connecté au vrai backend
// (EmployeeLeaveController.cs, IEmployeeLeaveService). Gère les INSTANCES de congé (pas le
// catalogue des types de congé, voir leave-service.ts pour LeaveController).
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/EmployeeLeave";

// Forme exacte renvoyée par le backend (EmployeeLeaveResponseDto), après conversion camelCase.
export interface EmployeeLeaveRequest {
  empLvCode: number;
  empCode: string;
  employeeName?: string;
  leaveCode: string;
  leaveName?: string;
  empLvSdate: string;
  empLvEdate: string;
  empLvDuration: number;
  status: string; // "Soumis", "Approuvé", "Rejeté", "Pris"...
  createdAt?: string;
  updatedAt?: string;
}

// Forme exacte renvoyée par le backend (EmployeeLeaveBalResponseDto), après conversion camelCase.
export interface EmployeeLeaveBalance {
  empCode: string;
  empLvAlloc: number;
  empEffecLv: string;
  empLvCons: number;
  empLvBal: number;
  empLeaveStatus: string;
}

export interface CreateEmployeeLeaveInput {
  empCode: string;
  leaveCode: string;
  empLvSdate: string;
  empLvEdate: string;
  status?: string;
}

export interface UpdateEmployeeLeaveInput {
  empLvSdate?: string;
  empLvEdate?: string;
  status?: string;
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

// GET /api/EmployeeLeave/employee/{empCode}
export const getLeavesForEmployee = async (
  empCode: string,
): Promise<EmployeeLeaveRequest[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<EmployeeLeaveRequest>>>(
    `${API_BASE}/employee/${empCode}`,
    { params: { page: 1, pageSize: 100 } },
  );
  return data.data.items;
};

// GET /api/EmployeeLeave/employee/{empCode}/balance
export const getLeaveBalanceForEmployee = async (
  empCode: string,
): Promise<EmployeeLeaveBalance> => {
  const { data } = await axiosInstance.get<ApiResponse<EmployeeLeaveBalance>>(
    `${API_BASE}/employee/${empCode}/balance`,
  );
  return data.data;
};

// POST /api/EmployeeLeave (nécessite le rôle super_admin ou admin côté backend)
// Le backend calcule automatiquement empLvDuration et rejette les chevauchements de dates.
export const createEmployeeLeave = async (
  leave: CreateEmployeeLeaveInput,
): Promise<EmployeeLeaveRequest> => {
  const { data } = await axiosInstance.post<ApiResponse<EmployeeLeaveRequest>>(
    API_BASE,
    leave,
  );
  return data.data;
};

// PUT /api/EmployeeLeave/{id} (nécessite le rôle super_admin ou admin côté backend)
export const updateEmployeeLeave = async (
  empLvCode: number,
  leave: UpdateEmployeeLeaveInput,
): Promise<EmployeeLeaveRequest> => {
  const { data } = await axiosInstance.put<ApiResponse<EmployeeLeaveRequest>>(
    `${API_BASE}/${empLvCode}`,
    leave,
  );
  return data.data;
};

// DELETE /api/EmployeeLeave/{id} (nécessite le rôle super_admin côté backend)
export const deleteEmployeeLeave = async (empLvCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${empLvCode}`);
};
