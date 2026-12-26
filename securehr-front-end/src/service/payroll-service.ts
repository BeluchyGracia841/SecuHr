// Service de gestion de la paie - connecté au vrai backend (PayrollController.cs)
import axiosInstance from "@/api/axiosInstance";
import { type Payroll, type EmployeePayroll, type PayrollLine } from "@/types/payroll";

const API_BASE = "/Payroll";

// --- Formes brutes renvoyées par le backend (après conversion camelCase par axiosInstance) ---
// Attention: le backend a des noms de champs différents/typo'd par rapport au frontend
// (PyrTwidthdraw au lieu de Twithdraw, PyrTsnalary au lieu de Tnsalary, PyrEnddate au lieu de Endate)
interface BackendEmployeePayroll {
  empCode: string;
  empyrName: string;
  empId: string;
  empyrGsalary: number;
  empyrOthearnings: number;
  empyrBacklog: number;
  empyrAllwithdraws: number;
  empyrNsalary: number;
  empyrTovertime: number;
  empyrTbenefit: number;
  empyrTdeductible: number;
  empyrTsloan: number;
  empyrTsanc: number;
  lines: PayrollLine[];
}

export interface WorktimeWeek {
  startDate: string;
  endDate: string;
  display: string;
  reopened: boolean;
}

interface BackendPayroll {
  pyrCode: string;
  pyrDate: string;
  pyrName: string;
  pyrStartdate: string;
  pyrEnddate: string;
  pyrStatus: string;
  pyrFrequency?: string;
  pyrTgsalary: number;
  otherTearnings: number;
  pyrTwidthdraw: number;
  pyrTsnalary: number;
  branchId: number | null;
  employees?: BackendEmployeePayroll[];
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string | null;
  data: T;
  errors: unknown;
}

interface PagedResult<T> {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: T[];
}

// --- Mappers : backend -> types frontend existants (pour ne pas casser les pages déjà écrites) ---
function mapPayroll(dto: BackendPayroll): Payroll {
  return {
    pyr_code: dto.pyrCode,
    pyr_date: dto.pyrDate,
    pyr_name: dto.pyrName,
    pyr_startdate: dto.pyrStartdate,
    pyr_endate: dto.pyrEnddate,
    pyr_status: dto.pyrStatus as Payroll["pyr_status"],
    pyr_frequency: (dto.pyrFrequency || "Mensuel") as Payroll["pyr_frequency"],
    pyr_tgsalary: dto.pyrTgsalary,
    other_tearnings: dto.otherTearnings,
    pyr_twithdraw: dto.pyrTwidthdraw,
    pyr_tnsalary: dto.pyrTsnalary,
  };
}

function mapEmployeePayroll(
  dto: BackendEmployeePayroll,
  pyrCode: string,
): EmployeePayroll {
  return {
    pry_code: pyrCode,
    emp_code: dto.empCode,
    empyr_name: dto.empyrName,
    emp_id: dto.empId,
    empyr_gsalary: dto.empyrGsalary,
    empyr_othearnings: dto.empyrOthearnings,
    empyr_backlog: dto.empyrBacklog,
    empyr_allwithdraws: dto.empyrAllwithdraws,
    empyr_nsalary: dto.empyrNsalary,
    empyr_tovertime: dto.empyrTovertime,
    empyr_tbenefit: dto.empyrTbenefit,
    empyr_tdeductible: dto.empyrTdeductible,
    empyr_tsloan: dto.empyrTsloan,
    empyr_tsanc: dto.empyrTsanc,
    lines: dto.lines ?? [],
  };
}

export const payrollService = {
  /** GET /api/Payroll */
  async getPayrolls(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    filter?: string;
  }): Promise<Payroll[]> {
    const { data } = await axiosInstance.get<
      ApiResponse<PagedResult<BackendPayroll>>
    >(API_BASE, {
      params: {
        page: params?.page ?? 1,
        pageSize: params?.pageSize ?? 100,
        search: params?.search ?? "",
        filter: params?.filter ?? "",
      },
    });
    return data.data.items.map(mapPayroll);
  },

  /** GET /api/Payroll/{id} */
  async getPayrollByCode(pyrCode: string): Promise<Payroll | null> {
    try {
      const { data } = await axiosInstance.get<ApiResponse<BackendPayroll>>(
        `${API_BASE}/${pyrCode}`,
      );
      return mapPayroll(data.data);
    } catch {
      return null;
    }
  },

  /** GET /api/Payroll/{id} -> .employees (le backend renvoie les employés imbriqués dans la paie) */
  async getEmployeePayrolls(pyrCode: string): Promise<EmployeePayroll[]> {
    const { data } = await axiosInstance.get<ApiResponse<BackendPayroll>>(
      `${API_BASE}/${pyrCode}`,
    );
    return (data.data.employees ?? []).map((e) =>
      mapEmployeePayroll(e, pyrCode),
    );
  },

  /** GET /api/Payroll/{id} -> trouve un employé précis dans la liste imbriquée */
  async getEmployeePayroll(
    pyrCode: string,
    empCode: string,
  ): Promise<EmployeePayroll | null> {
    const employees = await payrollService.getEmployeePayrolls(pyrCode);
    return employees.find((e) => e.emp_code === empCode) ?? null;
  },

  /** POST /api/Payroll (génère une nouvelle paie) */
  async generatePayroll(input: {
    pyr_code: string;
    pyr_name: string;
    pyr_startdate: string;
    pyr_endate: string;
    pyr_frequency?: string;
  }): Promise<boolean> {
    const { data } = await axiosInstance.post<ApiResponse<boolean>>(API_BASE, {
      pyrCode: input.pyr_code,
      pyrName: input.pyr_name,
      pyrStartdate: input.pyr_startdate,
      pyrEnddate: input.pyr_endate,
      pyrStatus: "En cours",
      pyrFrequency: input.pyr_frequency || "Mensuel",
    });
    return data.success;
  },

  /** PUT /api/Payroll/{id} */
  async updatePayroll(
    pyrCode: string,
    updates: Partial<{
      pyr_name: string;
      pyr_startdate: string;
      pyr_endate: string;
      pyr_status: string;
    }>,
  ): Promise<Payroll> {
    const { data } = await axiosInstance.put<ApiResponse<BackendPayroll>>(
      `${API_BASE}/${pyrCode}`,
      {
        pyrName: updates.pyr_name,
        pyrStartdate: updates.pyr_startdate,
        pyrEnddate: updates.pyr_endate,
        pyrStatus: updates.pyr_status,
      },
    );
    return mapPayroll(data.data);
  },

  /** POST /api/Payroll/{id}/post - finalise la paie */
  async postPayroll(pyrCode: string): Promise<void> {
    await axiosInstance.post(`${API_BASE}/${pyrCode}/post`);
  },

  /** POST /api/Payroll/{id}/unpost - réactive une paie finalisée */
  async reactivatePayroll(pyrCode: string): Promise<void> {
    await axiosInstance.post(`${API_BASE}/${pyrCode}/unpost`);
  },

  /** POST /api/Payroll/{id}/regenerate */
  async regeneratePayroll(pyrCode: string): Promise<void> {
    await axiosInstance.post(`${API_BASE}/${pyrCode}/regenerate`);
  },

  /** PUT /api/Payroll/{id}/employee/{empCode} */
  async updateEmployeePayroll(
    pyrCode: string,
    empCode: string,
    payload: { empyr_backlog?: number; loans?: { [key: string]: number } },
  ): Promise<void> {
    await axiosInstance.put(`${API_BASE}/${pyrCode}/employee/${empCode}`, {
      empyrBacklog: payload.empyr_backlog ?? 0,
      loanAdjustments: payload.loans ?? {},
    });
  },

  /** DELETE /api/Payroll/{id} */
  async deletePayroll(pyrCode: string): Promise<void> {
    await axiosInstance.delete(`${API_BASE}/${pyrCode}`);
  },

  /** GET /api/Payroll/{id}/summary */
  async getSummary(pyrCode: string) {
    const { data } = await axiosInstance.get(`${API_BASE}/${pyrCode}/summary`);
    return data.data;
  },

  /** GET /api/Payroll/{id}/totals */
  async getTotals(pyrCode: string) {
    const { data } = await axiosInstance.get(`${API_BASE}/${pyrCode}/totals`);
    return data.data;
  },

  /** GET /api/Payroll/{id}/validate */
  async validatePayroll(pyrCode: string): Promise<boolean> {
    const { data } = await axiosInstance.get(`${API_BASE}/${pyrCode}/validate`);
    return data.data.isValid;
  },

  /** GET /api/EmployeeWorktime/weeks - semaines de la dernière paie, tant qu'elle est en cours */
  async getWorktimeWeeks(): Promise<WorktimeWeek[]> {
    const { data } = await axiosInstance.get<ApiResponse<WorktimeWeek[]>>("/EmployeeWorktime/weeks");
    return data.data;
  },

  /** POST /api/EmployeeWorktime/weeks/reopen - rend les horaires de la semaine modifiables */
  async reopenWeek(date: string): Promise<void> {
    await axiosInstance.post("/EmployeeWorktime/weeks/reopen", { date });
  },
};
