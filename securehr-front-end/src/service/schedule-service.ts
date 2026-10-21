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
  startDayInitial: number;
  schedStartTime: string;
  endDayInitial: number;
  schedEndTime: string;
  overtimeStatus: "Applicable" | "Non-applicable";
  overtimeMethod: "Journalier" | "Hebdomadaire";
  overtimeStartHour: number;
  branchId?: number;
  createdAt?: string;
  updatedAt?: string;
}

// schedName is the primary key of the "schedule" table, so it is also the {id}
// used by GET/PUT/DELETE /api/Schedule/{id}.
export type CreateScheduleInput = Omit<
  ScheduleType,
  "createdAt" | "updatedAt"
>;
export type UpdateScheduleInput = Partial<CreateScheduleInput>;

// The backend maps these fields to a C# TimeSpan, serialized as "HH:mm:ss",
// while an <input type="time"> produces and expects "HH:mm".
export const toApiTime = (time: string): string =>
  time.length === 5 ? `${time}:00` : time;

export const toInputTime = (time: string): string =>
  time ? time.slice(0, 5) : "";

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

// GET /api/Schedule/{schedName}
export const getScheduleTypeByName = async (
  schedName: string,
): Promise<ScheduleType> => {
  const { data } = await axiosInstance.get<ApiResponse<ScheduleType>>(
    `${API_BASE}/${encodeURIComponent(schedName)}`,
  );
  return data.data;
};

// POST /api/Schedule
export const createScheduleType = async (
  schedule: CreateScheduleInput,
): Promise<ScheduleType> => {
  const { data } = await axiosInstance.post<ApiResponse<ScheduleType>>(
    API_BASE,
    {
      ...schedule,
      schedStartTime: toApiTime(schedule.schedStartTime),
      schedEndTime: toApiTime(schedule.schedEndTime),
    },
  );
  return data.data;
};

// PUT /api/Schedule/{schedName}
export const updateScheduleType = async (
  schedName: string,
  schedule: UpdateScheduleInput,
): Promise<ScheduleType> => {
  const { data } = await axiosInstance.put<ApiResponse<ScheduleType>>(
    `${API_BASE}/${encodeURIComponent(schedName)}`,
    {
      ...schedule,
      ...(schedule.schedStartTime
        ? { schedStartTime: toApiTime(schedule.schedStartTime) }
        : {}),
      ...(schedule.schedEndTime
        ? { schedEndTime: toApiTime(schedule.schedEndTime) }
        : {}),
    },
  );
  return data.data;
};

// DELETE /api/Schedule/{schedName}
export const deleteScheduleType = async (schedName: string): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${encodeURIComponent(schedName)}`);
};

// GET /api/Schedule/{schedName}/in-use
export const isScheduleTypeInUse = async (
  schedName: string,
): Promise<boolean> => {
  const { data } = await axiosInstance.get<ApiResponse<boolean>>(
    `${API_BASE}/${encodeURIComponent(schedName)}/in-use`,
  );
  return data.data;
};
