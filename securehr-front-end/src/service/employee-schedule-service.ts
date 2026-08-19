// Service de gestion des horaires assignés aux employés - connecté au vrai backend
// (EmployeeScheduleController.cs, IEmployeeScheduleService). Gère les INSTANCES d'horaire par
// date (pas le catalogue des types d'horaire, géré par ScheduleController). Il n'existe pas
// de route de suppression côté backend (aucune méthode de service correspondante).
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/EmployeeSchedule";

// Forme exacte renvoyée par le backend (EmployeeScheduleResponseDto), après conversion camelCase.
export interface EmployeeScheduleEntry {
  empSchedCode: number;
  empCode: string;
  employeeName?: string;
  schedName: string;
  schedAbrev?: string;
  schedDate: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  schedRemark?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AssignEmployeeScheduleInput {
  empCode: string;
  schedName: string;
  schedDate: string;
}

export interface UpdateEmployeeScheduleInput {
  schedName: string;
  schedDate: string;
  startTime: string;
  endTime: string;
  schedRemark?: string;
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

// GET /api/EmployeeSchedule/employee/{empCode}?startDate=...&endDate=...
export const getSchedulesForEmployee = async (
  empCode: string,
  startDate: string,
  endDate: string,
): Promise<EmployeeScheduleEntry[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<EmployeeScheduleEntry>>>(
    `${API_BASE}/employee/${empCode}`,
    { params: { startDate, endDate, page: 1, pageSize: 100 } },
  );
  return data.data.items;
};

// POST /api/EmployeeSchedule/employee/{empCode}/assign (nécessite le rôle super_admin ou admin)
// Le backend recopie les heures de début/fin du type d'horaire (catalogue) ; le commentaire
// n'est pas accepté à la création, seulement lors d'une mise à jour ultérieure.
export const assignScheduleToEmployee = async (
  input: AssignEmployeeScheduleInput,
): Promise<void> => {
  await axiosInstance.post(`${API_BASE}/employee/${input.empCode}/assign`, {
    schedName: input.schedName,
    schedDate: input.schedDate,
  });
};

// PUT /api/EmployeeSchedule/{scheduleCode} (nécessite le rôle super_admin ou admin côté backend)
export const updateEmployeeSchedule = async (
  empSchedCode: number,
  input: UpdateEmployeeScheduleInput,
): Promise<void> => {
  await axiosInstance.put(`${API_BASE}/${empSchedCode}`, input);
};
