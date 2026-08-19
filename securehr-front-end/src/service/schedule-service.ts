// Service de gestion du catalogue des types d'horaire - connecté au vrai backend
// (ScheduleController.cs, entité Schedule). Gère les TYPES d'horaire, pas les instances
// assignées à un employé (voir employee-schedule-service.ts).
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/Schedule";

// Forme exacte attendue/renvoyée par le backend (ScheduleResponseDto), après conversion
// camelCase par axiosInstance.
export interface ScheduleType {
  schedName: string;
  schedAbrev: string;
  schedDescrip?: string;
  schedStartTime: string;
  schedEndTime: string;
  branchId?: number;
  createdAt?: string;
  updatedAt?: string;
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

// GET /api/Schedule
export const getScheduleTypes = async (params?: {
  page?: number;
  pageSize?: number;
}): Promise<ScheduleType[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<ScheduleType>>>(
    API_BASE,
    { params: { page: params?.page ?? 1, pageSize: params?.pageSize ?? 100 } },
  );
  return data.data.items;
};
