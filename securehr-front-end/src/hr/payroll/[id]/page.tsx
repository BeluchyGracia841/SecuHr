import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Download, ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { EmployeePayroll } from "@/types/payroll";
import { payrollService } from "@/service/payroll-service";
import { getApiErrorMessage } from "@/lib/api-error"

interface EmployeePayrollDetailState {
  employees: EmployeePayroll[];
  filteredEmployees: EmployeePayroll[];
  searchField:
    | "emp_code"
    | "empyr_name"
    | "empyr_gsalary"
    | "empyr_othearnings"
    | "pyr_twithdraw"
    | "empyr_backlog"
    | "empyr_nsalary";
  operator1: string;
  searchValue1: string;
  logic1: "et" | "ou";
  searchValue2: string;
  groupLogic: "et" | "ou";
  operator2: string;
  searchValue3: string;
  logic2: "et" | "ou";
  searchValue4: string;
  payrollStatus: "En cours" | "Finalisée";
}

const SEARCH_FIELDS = [
  { value: "emp_code", label: "Employé" },
  { value: "empyr_gsalary", label: "Salaire" },
  { value: "empyr_gsalary", label: "Salaire brut" },
  { value: "empyr_othearnings", label: "Autres revenus" },
  { value: "pyr_twithdraw", label: "Prélèvements" },
  { value: "empyr_backlog", label: "Arriérés" },
  { value: "empyr_nsalary", label: "Salaire net" },
];

const OPERATORS = {
  text: ["égal à", "contient"],
  number: ["égal à", "plus grand que", "plus petit que", "entre"],
};

export default function PayrollDetailPage() {
  const { t } = useTranslation(["hrPayroll", "common"]);
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [state, setState] = useState<EmployeePayrollDetailState>({
    employees: [],
    filteredEmployees: [],
    searchField: "emp_code",
    operator1: "égal à",
    searchValue1: "",
    logic1: "et",
    searchValue2: "",
    groupLogic: "et",
    operator2: "égal à",
    searchValue3: "",
    logic2: "et",
    searchValue4: "",
    payrollStatus: "En cours",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [employees, payroll] = await Promise.all([
          payrollService.getEmployeePayrolls(id),
          payrollService.getPayrollByCode(id),
        ]);
        setState((prev) => ({
          ...prev,
          employees,
          filteredEmployees: employees,
          payrollStatus:
            (payroll?.pyr_status as "En cours" | "Finalisée") ??
            prev.payrollStatus,
        }));
      } catch (err) {
        console.error("Erreur de chargement de la paie:", err);
        setLoadError(t("Impossible de charger les données de cette paie."));
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [id]);

  const getOperatorsForField = (field: string) => {
    if (field === "emp_code" || field === "empyr_name") return OPERATORS.text;
    return OPERATORS.number;
  };

  const performSearch = () => {
    let results = [...state.employees];

    // First filter group
    if (state.searchValue1) {
      results = results.filter((emp) => {
        const fieldValue = String(
          emp[state.searchField as keyof EmployeePayroll] || "",
        ).toLowerCase();
        const searchVal = state.searchValue1.toLowerCase();

        switch (state.operator1) {
          case "contient":
            return fieldValue.includes(searchVal);
          case "égal à":
            return fieldValue === searchVal;
          case "plus grand que":
            return Number(fieldValue) > Number(searchVal);
          case "plus petit que":
            return Number(fieldValue) < Number(searchVal);
          default:
            return true;
        }
      });
    }

    // Second filter group
    if (state.searchValue3) {
      const secondResults = state.employees.filter((emp) => {
        const fieldValue = String(
          emp[state.searchField as keyof EmployeePayroll] || "",
        ).toLowerCase();
        const searchVal = state.searchValue3.toLowerCase();

        switch (state.operator2) {
          case "contient":
            return fieldValue.includes(searchVal);
          case "égal à":
            return fieldValue === searchVal;
          case "plus grand que":
            return Number(fieldValue) > Number(searchVal);
          case "plus petit que":
            return Number(fieldValue) < Number(searchVal);
          default:
            return true;
        }
      });

      if (state.groupLogic === "et") {
        results = results.filter((emp) => secondResults.includes(emp));
      } else {
        results = [...new Set([...results, ...secondResults])];
      }
    }

    setState((prev) => ({ ...prev, filteredEmployees: results }));
  };

  const downloadAsExcel = () => {
    const headers = [
      t("Employé"),
      "ID",
      t("Salaire Brut"),
      t("Autres Revenus"),
      t("Prélèvements"),
      t("Arriérés"),
      t("Salaire Net"),
    ];
    const rows = state.filteredEmployees.map((emp) => [
      emp.emp_code,
      emp.emp_id,
      emp.empyr_gsalary,
      emp.empyr_othearnings,
      emp.empyr_allwithdraws,
      emp.empyr_backlog,
      emp.empyr_nsalary,
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `payroll-${id}.csv`);
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8">
      <div className="max-w-full">
        <div className="mb-8 flex items-center gap-4">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            className="text-[#111827]"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t("Retour")}
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-[#111827]">{t("Détails Paie")}</h1>
            <p className="text-gray-600">
              {t("Code paie:")} {id}
            </p>
            {loadError && <p className="text-red-600 mt-1">{loadError}</p>}
            {isLoading && <p className="text-gray-500 mt-1">{t("Chargement...")}</p>}
          </div>
        </div>

        {/* Search Card */}
        <Card className="p-6 mb-6 border-gray-300">
          <div className="space-y-4">
            {/* GROUP 1 */}
            <div className="grid grid-cols-5 gap-4 items-end">
              <Select
                value={state.searchField}
                onValueChange={(value) =>
                  setState((prev) => ({
                    ...prev,
                    searchField: value as EmployeePayrollDetailState["searchField"],
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEARCH_FIELDS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {t(f.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={state.operator1}
                onValueChange={(value) =>
                  setState((prev) => ({ ...prev, operator1: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {getOperatorsForField(state.searchField).map((op) => (
                    <SelectItem key={op} value={op}>
                      {t(op)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                value={state.searchValue1}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    searchValue1: e.target.value,
                  }))
                }
                placeholder={t("Recherche 1")}
              />

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    checked={state.logic1 === "et"}
                    onChange={() =>
                      setState((prev) => ({ ...prev, logic1: "et" }))
                    }
                  />
                  {t("Et")}
                </label>
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    checked={state.logic1 === "ou"}
                    onChange={() =>
                      setState((prev) => ({ ...prev, logic1: "ou" }))
                    }
                  />
                  {t("Ou")}
                </label>
              </div>

              <Input
                value={state.searchValue2}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    searchValue2: e.target.value,
                  }))
                }
                placeholder={t("Recherche 2")}
              />
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button
                onClick={performSearch}
                className="bg-[#ff6600] hover:bg-[#e55a00] text-white"
              >
                {t("Recherche")}
              </Button>
            </div>
          </div>
        </Card>

        {/* Results Card */}
        <Card className="border-gray-300">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-[#111827]">
                {t("Employés trouvés: {{count}}", {
                  count: state.filteredEmployees.length,
                })}
              </h2>
              <div className="flex gap-2">
                <Button
                  onClick={downloadAsExcel}
                  disabled={state.filteredEmployees.length === 0}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {t("Téléchargement")}
                </Button>
                {state.payrollStatus === "En cours" && (
                  <Button
                    onClick={async () => {
                      if (!id) return;
                      if (!confirm(t("Confirmer la finalisation de cette paie ?")))
                        return;
                      try {
                        await payrollService.postPayroll(id);
                        setState((prev) => ({
                          ...prev,
                          payrollStatus: "Finalisée",
                        }));
                        alert(t("Paie postée avec succès!"));
                      } catch (err) {
                        console.error("Erreur lors du posting:", err);
                        alert(
                          getApiErrorMessage(err, t("Erreur lors du posting de la paie.")),
                        );
                      }
                    }}
                    className="bg-[#ff6600] hover:bg-[#e55a00] text-white"
                  >
                    {t("Poste")}
                  </Button>
                )}
                <Button
                  onClick={() => navigate(-1)}
                  variant="outline"
                  className="text-[#111827]"
                >
                  {t("Sortie")}
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#f0f0f0]">
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Employé")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Numéro ID")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Salaire Brut")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Autres Revenus")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Prélèvements")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Arriérés")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Salaire Net")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Actions")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {state.filteredEmployees.map((emp) => (
                    <TableRow key={emp.emp_code} className="hover:bg-gray-100">
                      <TableCell className="font-medium">
                        {emp.emp_code}
                      </TableCell>
                      <TableCell>{emp.emp_id}</TableCell>
                      <TableCell className="text-right">
                        {emp.empyr_gsalary.toLocaleString("fr-FR")}
                      </TableCell>
                      <TableCell className="text-right">
                        {emp.empyr_othearnings.toLocaleString("fr-FR")}
                      </TableCell>
                      <TableCell className="text-right">
                        {emp.empyr_allwithdraws.toLocaleString("fr-FR")}
                      </TableCell>
                      <TableCell className="text-right">
                        {emp.empyr_backlog > 0 && (
                          <span className="text-red-600 font-semibold">
                            {emp.empyr_backlog.toLocaleString("fr-FR")}
                          </span>
                        )}
                        {emp.empyr_backlog === 0 && <span>-</span>}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {emp.empyr_nsalary.toLocaleString("fr-FR")}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <ChevronDown className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {state.payrollStatus === "En cours" && (
                              <DropdownMenuItem asChild>
                                <Link
                                  to={`/hr/payroll/modify/${id}/${emp.emp_code}`}
                                >
                                  {t("Modifie")}
                                </Link>
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem asChild>
                              <Link
                                to={`/hr/payroll/print/${id}/${emp.emp_code}`}
                              >
                                {t("Imprime")}
                              </Link>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
