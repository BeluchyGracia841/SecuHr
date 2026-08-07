// src/service/reference-service.ts
// Connecté au vrai backend (ReferenceController.cs, créé pour exposer IReferenceService).
// NOTE: le champ "employee" qui existait dans l'ancien mock n'a pas d'équivalent sur
// l'entité ThirdReference réelle (name/title/organisation/contact uniquement) — le lien
// entre une référence et un employé/aspirant se fait via une table de liaison séparée
// (ReferenceLink), pas via un champ texte libre. Il a donc été retiré des formulaires.
import axiosInstance from "../api/axiosInstance";

export interface Reference {
  id: string;
  referent: string;
  role: string;
  employer: string;
  phone: string;
  email: string;
  address: string;
  referenceCount?: number;
  created_at?: string;
  updated_at?: string;
}

// Alias pratique pour les autres modules (ex: applicant-service) qui n'ont besoin que
// d'une liste de référence à choisir dans un dropdown.
export interface ThirdReference {
  trefCode: number;
  fullName: string;
  title: string;
}

interface BackendThirdReference {
  trefCode: number;
  refFullname: string;
  refTitle: string;
  refOrganizations: string;
  refEmail: string;
  refPhone: string;
  addressCode?: number | null;
  address?: { completeAddress?: string } | null;
  referenceCount?: number;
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

function mapReference(dto: BackendThirdReference): Reference {
  return {
    id: String(dto.trefCode),
    referent: dto.refFullname,
    role: dto.refTitle,
    employer: dto.refOrganizations,
    phone: dto.refPhone,
    email: dto.refEmail,
    address: dto.address?.completeAddress || "",
    referenceCount: dto.referenceCount,
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

// GET ALL
export const getReferences = async (params?: {
  page?: number;
  pageSize?: number;
}): Promise<Reference[]> => {
  const { data } = await axiosInstance.get<
    ApiResponse<PagedResult<BackendThirdReference>>
  >("/Reference", {
    params: { page: params?.page ?? 1, pageSize: params?.pageSize ?? 200 },
  });
  return data.data.items.map(mapReference);
};

// Version courte utilisée par les dropdowns de sélection (ex: Aspirant, Employé)
export const getThirdReferences = async (): Promise<ThirdReference[]> => {
  const refs = await getReferences();
  return refs.map((r) => ({
    trefCode: Number(r.id),
    fullName: r.referent,
    title: r.role,
  }));
};

// GET ONE
export const getReferenceById = async (id: string): Promise<Reference> => {
  const { data } = await axiosInstance.get<ApiResponse<BackendThirdReference>>(
    `/Reference/${id}`,
  );
  return mapReference(data.data);
};

// CREATE
export const createReference = async (
  reference: Omit<
    Reference,
    "id" | "referenceCount" | "created_at" | "updated_at"
  >,
): Promise<Reference> => {
  const payload = {
    refFullname: reference.referent,
    refTitle: reference.role,
    refOrganizations: reference.employer,
    refEmail: reference.email,
    refPhone: reference.phone,
  };
  const { data } = await axiosInstance.post<ApiResponse<BackendThirdReference>>(
    "/Reference",
    payload,
  );
  // Le backend ne renvoie pas l'entité créée (juste un succès) : on relit la liste pour
  // récupérer le TrefCode généré et présenter une entrée complète.
  if (!data.data?.trefCode) {
    const all = await getReferences();
    const match = all.find(
      (r) =>
        r.referent === reference.referent &&
        r.email === reference.email &&
        r.phone === reference.phone,
    );
    if (match) return match;
  }
  return mapReference(data.data);
};

// UPDATE
export const updateReference = async (
  id: string,
  reference: Partial<Reference>,
): Promise<Reference> => {
  const payload = {
    refFullname: reference.referent,
    refTitle: reference.role,
    refOrganizations: reference.employer,
    refEmail: reference.email,
    refPhone: reference.phone,
  };
  await axiosInstance.put(`/Reference/${id}`, payload);
  return getReferenceById(id);
};

// DELETE
export const deleteReference = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/Reference/${id}`);
};
