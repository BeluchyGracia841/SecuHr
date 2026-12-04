// Service du catalogue des déductions - connecté au vrai backend
// (DeductibleController.cs, entités Deductible et Formula).
//
// Une déduction est un barème défini une seule fois (ONA à taux fixe, impôt sur
// le revenu par tranches). La paie l'applique ensuite d'elle-même au salaire
// brut de chaque employé de la branche concernée : il n'y a rien à ressaisir
// par employé ni par période.
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/Deductible";

/** Qui supporte la déduction. Seule celle de l'employé est retenue sur sa paie. */
export const DEDUCT_BEARERS = ["Employé", "Employeur"] as const;

/** Nature de la déduction. */
export const DEDUCT_TYPES = ["Légale", "Interne", "Volontaire"] as const;

/** Comment les formules se combinent. */
export const APP_PARAMETERS = [
  "Un seul à la fois",
  "Tous les paramètres",
] as const;

/** La tranche de salaire que couvre une formule. */
export const FORMULA_PARAMETERS = [
  "tout",
  "inférieur ou égal à",
  "supérieur ou égal à",
  "compris entre",
] as const;

export interface Formula {
  formCode: number;
  deductCode: number;
  /** Un de FORMULA_PARAMETERS. */
  parameter: string;
  /** Borne basse, ou la borne unique selon le paramètre. */
  paramValue1: number;
  /** Borne haute, pour "compris entre". */
  paramValue2?: number | null;
  /** Pourcentage du salaire. */
  appPercent?: number | null;
  /** Montant fixe, cumulable avec le pourcentage. */
  appValue?: number | null;
}

export interface Deductible {
  deductCode: number;
  deductName: string;
  deductAbrev: string;
  deductType: string;
  deductBearer: string;
  deductComment?: string | null;
  appParameter?: string | null;
  branchId?: number | null;
  formulas?: Formula[];
  createdAt?: string;
  updatedAt?: string;
}

export type CreateDeductibleInput = {
  deductName: string;
  deductAbrev: string;
  deductType: string;
  deductBearer: string;
  deductComment?: string;
  appParameter?: string;
  branchId?: number | null;
};

export type UpdateDeductibleInput = Partial<CreateDeductibleInput>;

export type CreateFormulaInput = {
  parameter: string;
  paramValue1: number;
  paramValue2?: number | null;
  appPercent?: number | null;
  appValue?: number | null;
};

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

// GET /api/Deductible
export const getDeductibles = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
}): Promise<Deductible[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<Deductible>>>(
    API_BASE,
    {
      params: {
        page: params?.page ?? 1,
        pageSize: params?.pageSize ?? 100,
        search: params?.search ?? "",
        filter: "",
      },
    },
  );
  return data.data.items;
};

// GET /api/Deductible/{id}
export const getDeductibleById = async (
  deductCode: number,
): Promise<Deductible> => {
  const { data } = await axiosInstance.get<ApiResponse<Deductible>>(
    `${API_BASE}/${deductCode}`,
  );
  return data.data;
};

// POST /api/Deductible
export const createDeductible = async (
  deductible: CreateDeductibleInput,
): Promise<Deductible> => {
  const { data } = await axiosInstance.post<ApiResponse<Deductible>>(
    API_BASE,
    deductible,
  );
  return data.data;
};

// PUT /api/Deductible/{id}
export const updateDeductible = async (
  deductCode: number,
  deductible: UpdateDeductibleInput,
): Promise<Deductible> => {
  const { data } = await axiosInstance.put<ApiResponse<Deductible>>(
    `${API_BASE}/${deductCode}`,
    { deductCode, ...deductible },
  );
  return data.data;
};

// DELETE /api/Deductible/{id}
export const deleteDeductible = async (deductCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${deductCode}`);
};

// POST /api/Deductible/{deductCode}/formula
export const addFormula = async (
  deductCode: number,
  formula: CreateFormulaInput,
): Promise<void> => {
  await axiosInstance.post(`${API_BASE}/${deductCode}/formula`, formula);
};

// DELETE /api/Deductible/formula/{formulaCode}
export const removeFormula = async (formCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/formula/${formCode}`);
};

/**
 * GET /api/Deductible/{deductCode}/amount-with-formula
 * Ce que le barème retiendrait sur un salaire donné. C'est exactement le calcul
 * que fera la paie, donc le montant affiché ici est celui qui sera retenu.
 */
export const simulateDeductible = async (
  deductCode: number,
  salary: number,
): Promise<number> => {
  const { data } = await axiosInstance.get<ApiResponse<{ amount: number }>>(
    `${API_BASE}/${deductCode}/amount-with-formula`,
    { params: { salary } },
  );
  return data.data?.amount ?? 0;
};
