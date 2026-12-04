// src/service/applicant-service.ts
// Connecté au vrai backend (ApplicantController.cs, créé pour exposer IApplicantService).
import axiosInstance from "../api/axiosInstance";

export interface Applicant {
  code: string;
  firstName: string;
  lastName: string;
  height: string;
  weight: string;
  training: "Qualifié" | "À former";
  status: "Éligible" | "Non-éligible" | "Abandon";
  comment?: string;
  created_at?: string;
  updated_at?: string;
}

interface BackendApplicant {
  apCode: string;
  apFirstname: string;
  apLastname: string;
  apHeight: number | null;
  apWeight: number | null;
  apTraining: string;
  applicationStatus: string;
  statusComment?: string;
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

function mapApplicant(dto: BackendApplicant): Applicant {
  return {
    code: dto.apCode,
    firstName: dto.apFirstname,
    lastName: dto.apLastname,
    height: dto.apHeight != null ? String(dto.apHeight) : "",
    weight: dto.apWeight != null ? String(dto.apWeight) : "",
    training: dto.apTraining as Applicant["training"],
    status: dto.applicationStatus as Applicant["status"],
    comment: dto.statusComment,
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

// GET ALL
export const getApplicants = async (params?: {
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<Applicant[]> => {
  const { data } = await axiosInstance.get<
    ApiResponse<PagedResult<BackendApplicant>>
  >("/Applicant", {
    params: {
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 200,
      search: params?.search ?? "",
      filter: "",
    },
  });
  return data.data.items.map(mapApplicant);
};

// GET ONE
export const getApplicantById = async (code: string): Promise<Applicant> => {
  const { data } = await axiosInstance.get<ApiResponse<BackendApplicant>>(
    `/Applicant/${code}`,
  );
  return mapApplicant(data.data);
};

// CREATE
export const createApplicant = async (
  applicant: Omit<Applicant, "created_at" | "updated_at">,
): Promise<Applicant> => {
  const { data } = await axiosInstance.post<ApiResponse<BackendApplicant>>(
    "/Applicant",
    {
      apCode: applicant.code,
      apFirstname: applicant.firstName,
      apLastname: applicant.lastName,
      apHeight: applicant.height ? Number(applicant.height) : null,
      apWeight: applicant.weight ? Number(applicant.weight) : null,
      apTraining: applicant.training,
      applicationStatus: applicant.status,
      statusComment: applicant.comment,
    },
  );
  return mapApplicant(data.data);
};

// UPDATE
export const updateApplicant = async (
  code: string,
  applicant: Partial<Applicant>,
): Promise<Applicant> => {
  const { data } = await axiosInstance.put<ApiResponse<BackendApplicant>>(
    `/Applicant/${code}`,
    {
      apCode: code,
      apFirstname: applicant.firstName,
      apLastname: applicant.lastName,
      apHeight: applicant.height ? Number(applicant.height) : undefined,
      apWeight: applicant.weight ? Number(applicant.weight) : undefined,
      apTraining: applicant.training,
      applicationStatus: applicant.status,
      statusComment: applicant.comment,
    },
  );
  return mapApplicant(data.data);
};

// DELETE
export const deleteApplicant = async (code: string): Promise<void> => {
  await axiosInstance.delete(`/Applicant/${code}`);
};

// Embauche : transforme un aspirant éligible en employé.
// Le salaire est obligatoire : un employé sans salaire ne peut pas être payé,
// et le manque ne se voyait qu'au moment de la paie, des semaines plus tard.
export interface HirePayload {
  amount: number;
  /** "Mois" | "Jour" | "Heure" */
  type: string;
  /** "Mensuel" | "Quinzaine" */
  frequency: string;
  /** ISO date; par défaut aujourd'hui côté backend. */
  hiringDate?: string;
}

export const hireApplicant = async (
  code: string,
  salary: HirePayload,
): Promise<string> => {
  const { data } = await axiosInstance.post(`/Applicant/${code}/hire`, {
    empSalAmount: salary.amount,
    empSalType: salary.type,
    empSalFrequency: salary.frequency,
    empHiringDate: salary.hiringDate,
  });
  // Le backend renvoie le code de l'employé créé.
  return data?.data?.empCode ?? "";
};

// Soumission des documents (liste de noms de fichiers séparés par virgule)
export const submitApplicantFiles = async (
  code: string,
  fileList: string,
): Promise<void> => {
  await axiosInstance.post(`/Applicant/${code}/files`, { fileList });
};

// Évaluation (test écrit / physique / santé)
export const evaluateApplicant = async (
  code: string,
  writtenScore: number,
  physicalTest: number,
  healthStatus: string,
): Promise<void> => {
  await axiosInstance.post(`/Applicant/${code}/evaluate`, {
    writtenScore,
    physicalTest,
    healthStatus,
  });
};

// Mise à jour du statut (Éligible / Non-éligible / Abandon...)
export const updateApplicantStatus = async (
  code: string,
  status: string,
  comment?: string,
): Promise<void> => {
  await axiosInstance.patch(`/Applicant/${code}/status`, { status, comment });
};
