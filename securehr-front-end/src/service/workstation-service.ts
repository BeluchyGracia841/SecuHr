// Service de gestion des postes de travail - connecté au vrai backend (StationController.cs)
import axiosInstance from "@/api/axiosInstance";
import type { Address } from "@/service/address-service";

const API_BASE = "/Station";

// Forme exacte attendue/renvoyée par le backend (StationResponseDto), après conversion
// camelCase par axiosInstance.
export interface WorkStation {
  scode: string; // clé primaire, 6 caractères max
  sname: string;
  scontactName: string;
  scontactTitle: string;
  scontactPhone: string;
  scontactEmail?: string;
  sopenDate: string; // date ISO
  saddressCode?: number;
  saddress?: string;
  address?: Address;
  status: "Actif" | "Inactif";
  closureDate?: string;
  branchId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateWorkStationInput = Omit<
  WorkStation,
  "saddress" | "address" | "branchId" | "createdAt" | "updatedAt"
>;
export type UpdateWorkStationInput = Partial<
  Omit<CreateWorkStationInput, "scode">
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

// GET /api/Station
export const getWorkStations = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  filter?: string;
}): Promise<WorkStation[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<WorkStation>>>(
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

// GET /api/Station/{code}
export const getWorkStationById = async (
  code: string,
): Promise<WorkStation> => {
  const { data } = await axiosInstance.get<ApiResponse<WorkStation>>(
    `${API_BASE}/${code}`,
  );
  return data.data;
};

// GET /api/Station/status/{status}
export const getWorkStationsByStatus = async (
  status: string,
  params?: { page?: number; pageSize?: number },
): Promise<WorkStation[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<WorkStation>>>(
    `${API_BASE}/status/${status}`,
    {
      params: {
        page: params?.page ?? 1,
        pageSize: params?.pageSize ?? 100,
      },
    },
  );
  return data.data.items;
};

// GET /api/Station/branch/{branchId}
export const getWorkStationsByBranch = async (
  branchId: number,
  params?: { page?: number; pageSize?: number },
): Promise<WorkStation[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<WorkStation>>>(
    `${API_BASE}/branch/${branchId}`,
    {
      params: {
        page: params?.page ?? 1,
        pageSize: params?.pageSize ?? 100,
      },
    },
  );
  return data.data.items;
};

export interface StationEmployee {
  assCode: number;
  empCode: string;
  employeeName: string;
}

// GET /api/Station/{code}/employees
export const getWorkStationEmployees = async (
  code: string,
): Promise<StationEmployee[]> => {
  const { data } = await axiosInstance.get<ApiResponse<StationEmployee[]>>(
    `${API_BASE}/${code}/employees`,
  );
  return data.data;
};

// POST /api/Station (nécessite le rôle super_admin ou admin côté backend)
export const createWorkStation = async (
  station: CreateWorkStationInput,
): Promise<WorkStation> => {
  const { data } = await axiosInstance.post<ApiResponse<WorkStation>>(
    API_BASE,
    station,
  );
  return data.data;
};

// PUT /api/Station/{code} (nécessite le rôle super_admin ou admin côté backend)
export const updateWorkStation = async (
  code: string,
  station: UpdateWorkStationInput,
): Promise<WorkStation> => {
  const { data } = await axiosInstance.put<ApiResponse<WorkStation>>(
    `${API_BASE}/${code}`,
    station,
  );
  return data.data;
};

// PATCH /api/Station/{code}/status (nécessite le rôle super_admin ou admin côté backend)
export const updateWorkStationStatus = async (
  code: string,
  status: "Actif" | "Inactif",
): Promise<void> => {
  await axiosInstance.patch(`${API_BASE}/${code}/status`, { status });
};

// POST /api/Station/{code}/assign/{empCode} (nécessite le rôle super_admin ou admin côté backend)
export const assignEmployeeToStation = async (
  code: string,
  empCode: string,
): Promise<void> => {
  await axiosInstance.post(`${API_BASE}/${code}/assign/${empCode}`);
};

// DELETE /api/Station/{code}/assign/{empCode} (nécessite le rôle super_admin ou admin côté backend)
export const removeEmployeeFromStation = async (
  code: string,
  empCode: string,
): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${code}/assign/${empCode}`);
};

// DELETE /api/Station/{code} (nécessite le rôle super_admin côté backend)
export const deleteWorkStation = async (code: string): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${code}`);
};

// SEARCH WITH CRITERIA (filtrage client, pas d'équivalent backend dédié)
export interface WorkStationSearchCriteria {
  field: string;
  operator: string;
  value: string;
}

export const searchWorkStations = async (
  criteria1: WorkStationSearchCriteria,
  criteria2: WorkStationSearchCriteria,
  logicalOperator: "and" | "or",
): Promise<WorkStation[]> => {
  const stations = await getWorkStations();

  const applyFilter = (
    station: WorkStation,
    criteria: WorkStationSearchCriteria,
  ): boolean => {
    const value =
      station[criteria.field as keyof WorkStation]?.toString().toLowerCase() ||
      "";
    const searchValue = criteria.value.toLowerCase();

    switch (criteria.operator) {
      case "contains":
        return value.includes(searchValue);
      case "equals":
        return value === searchValue;
      case "before":
        return new Date(value) < new Date(criteria.value);
      case "after":
        return new Date(value) > new Date(criteria.value);
      default:
        return true;
    }
  };

  return stations.filter((station) => {
    const filter1 = applyFilter(station, criteria1);
    const filter2 = applyFilter(station, criteria2);

    if (logicalOperator === "and") {
      return filter1 && filter2;
    } else {
      return filter1 || filter2;
    }
  });
};
