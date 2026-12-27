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
import { ChevronDown, Download, Plus, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import type { Payroll } from "@/types/payroll";
import { payrollService } from "@/service/payroll-service";
import { allowed, IfCanOpen } from "@/lib/allowed"

interface PayrollListState {
  payrolls: Payroll[];
  filteredPayrolls: Payroll[];
  searchField:
    | "pyr_name"
    | "pyr_date"
    | "period"
    | "pyr_tgsalary"
    | "pyr_twithdraw"
    | "pyr_tnsalary";
  operator1: string;
  searchValue1: string;
  logic1: "et" | "ou";
  searchValue2: string;
  groupLogic: "et" | "ou";
  operator2: string;
  searchValue3: string;
  logic2: "et" | "ou";
  searchValue4: string;
  isLoading: boolean;
  showPostConfirm: boolean;
  selectedPayroll: Payroll | null;
}

const SEARCH_FIELDS = [
  { value: "pyr_name", label: "Paie" },
  { value: "pyr_date", label: "Date de paie" },
  { value: "period", label: "Période" },
  { value: "pyr_tgsalary", label: "Salaire brut" },
  { value: "pyr_twithdraw", label: "Prélèvement" },
  { value: "pyr_tnsalary", label: "Salaire net" },
];

const OPERATORS = {
  date: ["avant", "après", "entre", "égal à"],
  text: ["égal à", "contient"],
  number: ["égal à", "plus grand que", "plus petit que", "entre"],
};

export default function PayrollListPage() {
  const { t } = useTranslation(["hrPayroll", "common"]);
  const navigate = useNavigate();
  const [state, setState] = useState<PayrollListState>({
    payrolls: [],
    filteredPayrolls: [],
    searchField: "pyr_name",
    operator1: "égal à",
    searchValue1: "",
    logic1: "et",
    searchValue2: "",
    groupLogic: "et",
    operator2: "égal à",
    searchValue3: "",
    logic2: "et",
    searchValue4: "",
    isLoading: true,
    showPostConfirm: false,
    selectedPayroll: null,
  });
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const loadPayrolls = async () => {
      setState((prev) => ({ ...prev, isLoading: true }));
      try {
        const payrolls = await payrollService.getPayrolls();
        setState((prev) => ({
          ...prev,
          payrolls,
          filteredPayrolls: payrolls,
          isLoading: false,
        }));
      } catch (err) {
        console.error("Erreur de chargement des paies:", err);
        setLoadError(t("Impossible de charger les paies depuis le serveur."));
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    };
    loadPayrolls();
  }, []);

  const getOperatorsForField = (field: string) => {
    if (field === "pyr_date" || field === "period") return OPERATORS.date;
    if (field === "pyr_name") return OPERATORS.text;
    return OPERATORS.number;
  };

  const performSearch = () => {
    let results = [...state.payrolls];

    // First filter group
    if (state.searchValue1) {
      results = results.filter((payroll) => {
        const fieldValue = String(
          getFieldValue(payroll, state.searchField),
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
      const secondResults = state.payrolls.filter((payroll) => {
        const fieldValue = String(
          getFieldValue(payroll, state.searchField),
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
        results = results.filter((payroll) => secondResults.includes(payroll));
      } else {
        results = [...new Set([...results, ...secondResults])];
      }
    }

    setState((prev) => ({ ...prev, filteredPayrolls: results }));
  };

  const getFieldValue = (payroll: Payroll, field: string) => {
    switch (field) {
      case "period":
        return `${payroll.pyr_startdate} - ${payroll.pyr_endate}`;
      default:
        return payroll[field as keyof Payroll] || "";
    }
  };

  const downloadAsExcel = () => {
    const headers = [
      t("Code"),
      t("Nom"),
      t("Date"),
      t("Début Période"),
      t("Fin Période"),
      t("Salaire Brut"),
      t("Prélèvement"),
      t("Salaire Net"),
      t("Statut"),
    ];
    const rows = state.filteredPayrolls.map((payroll) => [
      payroll.pyr_code,
      payroll.pyr_name,
      payroll.pyr_date,
      payroll.pyr_startdate,
      payroll.pyr_endate,
      payroll.pyr_tgsalary,
      payroll.pyr_twithdraw,
      payroll.pyr_tnsalary,
      payroll.pyr_status,
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "payrolls.csv");
    link.click();
  };

  const handlePostPayroll = (payroll: Payroll) => {
    setState((prev) => ({
      ...prev,
      showPostConfirm: true,
      selectedPayroll: payroll,
    }));
  };

  const confirmPost = async () => {
    if (!state.selectedPayroll) return;
    setState((prev) => ({ ...prev, isLoading: true }));
    try {
      await payrollService.postPayroll(state.selectedPayroll.pyr_code);
      const payrolls = await payrollService.getPayrolls();
      setState((prev) => ({
        ...prev,
        payrolls,
        filteredPayrolls: payrolls,
        isLoading: false,
        showPostConfirm: false,
        selectedPayroll: null,
      }));
      alert(t("Paie postée avec succès!"));
    } catch (err) {
      console.error("Erreur lors du posting:", err);
      setState((prev) => ({ ...prev, isLoading: false }));
      alert(t("Erreur lors du posting de la paie."));
    }
  };

  const handleDeletePayroll = async (pyrCode: string) => {
    if (
      !confirm(
        t("Êtes-vous sûr de vouloir supprimer la paie {{code}} ?", {
          code: pyrCode,
        }),
      )
    )
      return;
    try {
      await payrollService.deletePayroll(pyrCode);
      const updatedPayrolls = state.payrolls.filter(
        (p) => p.pyr_code !== pyrCode,
      );
      setState((prev) => ({
        ...prev,
        payrolls: updatedPayrolls,
        filteredPayrolls: prev.filteredPayrolls.filter(
          (p) => p.pyr_code !== pyrCode,
        ),
      }));
    } catch (err) {
      console.error("Erreur lors de la suppression:", err);
      alert(t("Erreur lors de la suppression de la paie."));
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8">
      <div className="max-w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#111827] mb-2">
            {t("Liste des Paies")}
          </h1>
          <p className="text-gray-600">
            {t("Gérez toutes les feuilles de paie générées")}
          </p>
          {loadError && <p className="text-red-600 mt-2">{loadError}</p>}
          {state.isLoading && (
            <p className="text-gray-500 mt-2">{t("Chargement...")}</p>
          )}
        </div>

        {/* Search Card */}
        <Card className="p-6 mb-6 border-gray-300">
          <div className="space-y-4">
            {/* GROUP 1 */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <Select
                value={state.searchField}
                onValueChange={(value) =>
                  setState((prev) => ({
                    ...prev,
                    searchField: value as PayrollListState["searchField"],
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

            {/* GROUP LOGIC */}
            <div className="flex justify-center py-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={state.groupLogic === "et"}
                  onChange={() =>
                    setState((prev) => ({ ...prev, groupLogic: "et" }))
                  }
                />
                {t("Et")}
              </label>
              <label className="flex items-center gap-2 ml-6">
                <input
                  type="radio"
                  checked={state.groupLogic === "ou"}
                  onChange={() =>
                    setState((prev) => ({ ...prev, groupLogic: "ou" }))
                  }
                />
                {t("Ou")}
              </label>
            </div>

            {/* GROUP 2 */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <Select
                value={state.searchField}
                onValueChange={(value) =>
                  setState((prev) => ({
                    ...prev,
                    searchField: value as PayrollListState["searchField"],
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
                value={state.operator2}
                onValueChange={(value) =>
                  setState((prev) => ({ ...prev, operator2: value }))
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
                value={state.searchValue3}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    searchValue3: e.target.value,
                  }))
                }
                placeholder={t("Recherche 3")}
              />

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    checked={state.logic2 === "et"}
                    onChange={() =>
                      setState((prev) => ({ ...prev, logic2: "et" }))
                    }
                  />
                  {t("Et")}
                </label>
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    checked={state.logic2 === "ou"}
                    onChange={() =>
                      setState((prev) => ({ ...prev, logic2: "ou" }))
                    }
                  />
                  {t("Ou")}
                </label>
              </div>

              <Input
                value={state.searchValue4}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    searchValue4: e.target.value,
                  }))
                }
                placeholder={t("Recherche 4")}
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
            <div className="flex flex-wrap gap-3 justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-[#111827]">
                {t("Paies trouvées: {{count}}", {
                  count: state.filteredPayrolls.length,
                })}
              </h2>
              <div className="flex gap-2">
                <Button
                  onClick={downloadAsExcel}
                  disabled={state.filteredPayrolls.length === 0}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {t("Téléchargement")}
                </Button>
                <IfCanOpen path="/hr/payroll/new">
                  <Link to="/hr/payroll/new">
                    <Button className="bg-[#ff6600] hover:bg-[#e55a00] text-white">
                      <Plus className="w-4 h-4 mr-2" />
                      {t("Nouveau")}
                    </Button>
                  </Link>
                </IfCanOpen>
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
                      {t("Code")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Nom")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Date")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Période")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Salaire Brut")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Prélèvement")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Salaire Net")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Statut")}
                    </TableHead>
                    <TableHead className="text-[#111827] font-semibold">
                      {t("Actions")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {state.filteredPayrolls.map((payroll) => (
                    <TableRow
                      key={payroll.pyr_code}
                      className="hover:bg-gray-100"
                    >
                      <TableCell className="font-medium">
                        {payroll.pyr_code}
                      </TableCell>
                      <TableCell>{payroll.pyr_name}</TableCell>
                      <TableCell>
                        {new Date(payroll.pyr_date).toLocaleDateString("fr-FR")}
                      </TableCell>
                      <TableCell>
                        {new Date(payroll.pyr_startdate).toLocaleDateString(
                          "fr-FR",
                        )}{" "}
                        -{" "}
                        {new Date(payroll.pyr_endate).toLocaleDateString(
                          "fr-FR",
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {payroll.pyr_tgsalary.toLocaleString("fr-FR")}
                      </TableCell>
                      <TableCell className="text-right">
                        {payroll.pyr_twithdraw.toLocaleString("fr-FR")}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {payroll.pyr_tnsalary.toLocaleString("fr-FR")}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded text-white text-sm ${
                            payroll.pyr_status === "En cours"
                              ? "bg-amber-600"
                              : "bg-green-600"
                          }`}
                        >
                          {payroll.pyr_status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <ChevronDown className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {payroll.pyr_status === "En cours" && allowed("payrollPost") && (
                              <DropdownMenuItem
                                onClick={() => handlePostPayroll(payroll)}
                              >
                                {t("Poste")}
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem asChild>
                              <Link to={`/hr/payroll/${payroll.pyr_code}`}>
                                {t("Affiche")}
                              </Link>
                            </DropdownMenuItem>
                            {payroll.pyr_status === "En cours" && allowed("payrollPost") && (
                              <DropdownMenuItem
                                className="text-red-600 focus:text-red-600"
                                onClick={() =>
                                  handleDeletePayroll(payroll.pyr_code)
                                }
                              >
                                {t("Efface")}
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem asChild>
                              <Link
                                to={`/hr/payroll/print/${payroll.pyr_code}`}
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

        {/* Post Confirmation Dialog */}
        {state.showPostConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="p-6 max-w-md">
              <h3 className="text-lg font-semibold text-[#111827] mb-4">
                {t("Confirmation de posting")}
              </h3>
              <p className="text-gray-700 mb-6">
                {t("Êtes-vous sûr de vouloir poster la paie")}{" "}
                <strong>{state.selectedPayroll?.pyr_name}</strong> ?
                <br />
                {t("Cette action finalisera la paie et rendra les données immutables.")}
              </p>
              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      showPostConfirm: false,
                      selectedPayroll: null,
                    }))
                  }
                >
                  {t("Annuler")}
                </Button>
                <Button
                  onClick={confirmPost}
                  disabled={state.isLoading}
                  className="bg-[#ff6600] hover:bg-[#e55a00] text-white"
                >
                  {state.isLoading && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  {t("Oui, Poster")}
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
