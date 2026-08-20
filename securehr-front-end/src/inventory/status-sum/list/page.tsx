import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import type { StatusSummary } from "@/types/inventory";
import { statusSummaryService } from "@/service/inventory-service";

const CATEGORY_OPTIONS = [
  "",
  "Arme à feu",
  "Munition",
  "Équipement",
  "Véhicule",
  "Autres matériels",
];
const SEARCH_FIELDS = ["Date", "Description", "Etat actuel", "Quantité"];
const CRITERIA_OPTIONS = [
  "égal à",
  "contient",
  "plus grand que",
  "plus petit que",
  "entre",
];

export default function StatusSummaryListPage() {
  const { t } = useTranslation(["inventory", "common"]);
  const navigate = useNavigate();
  const [rows, setRows] = useState<StatusSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [category, setCategory] = useState<string>("");
  const [searchField, setSearchField] = useState<string>(SEARCH_FIELDS[0]);
  const [criteria1, setCriteria1] = useState<string>(CRITERIA_OPTIONS[0]);
  const [criteria2, setCriteria2] = useState<string>(CRITERIA_OPTIONS[0]);
  const [search1, setSearch1] = useState<string>("");
  const [search2, setSearch2] = useState<string>("");
  const [operator, setOperator] = useState<"ET" | "OU">("ET");

  useEffect(() => {
    loadStatusSummary();
  }, []);

  const loadStatusSummary = async () => {
    try {
      setIsLoading(true);
      setLoadError(null);
      const data = await statusSummaryService.listStatusSummaries();
      setRows(data);
    } catch (error) {
      console.error("Error loading status summary:", error);
      setLoadError(t("Erreur lors du chargement du log des statuts"));
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (category && row.ss_category !== category) {
        return false;
      }

      const rowValue = String(
        searchField === "Date"
          ? row.ss_date
          : searchField === "Description"
            ? row.ss_description
            : searchField === "Etat actuel"
              ? row.ss_current_state
              : row.ss_qty,
      );

      const matchesCriteria = (criteria: string, value: string) => {
        if (!value) return true;
        if (criteria === "égal à") return rowValue === value;
        if (criteria === "contient")
          return rowValue.toLowerCase().includes(value.toLowerCase());
        if (criteria === "plus grand que")
          return Number(rowValue) > Number(value);
        if (criteria === "plus petit que")
          return Number(rowValue) < Number(value);
        if (criteria === "entre") {
          const [from, to] = value.split(";");
          return from && to
            ? rowValue >= from && rowValue <= to
            : rowValue === value;
        }
        return true;
      };

      const firstMatch = matchesCriteria(criteria1, search1);
      const secondMatch = matchesCriteria(criteria2, search2);

      return operator === "ET"
        ? firstMatch && secondMatch
        : firstMatch || secondMatch;
    });
  }, [
    rows,
    category,
    searchField,
    criteria1,
    criteria2,
    search1,
    search2,
    operator,
  ]);

  const resetFilters = () => {
    setCategory("");
    setSearchField(SEARCH_FIELDS[0]);
    setCriteria1(CRITERIA_OPTIONS[0]);
    setCriteria2(CRITERIA_OPTIONS[0]);
    setSearch1("");
    setSearch2("");
    setOperator("ET");
  };

  const exportToCSV = () => {
    const headers = [
      t("Catégorie"),
      t("Date"),
      t("Description"),
      t("Etat actuel"),
      t("Quantité"),
    ];
    const dataRows = filteredRows.map((row) => [
      row.ss_category,
      row.ss_date,
      row.ss_description,
      row.ss_current_state,
      String(row.ss_qty),
    ]);

    const csvContent = [headers, ...dataRows]
      .map((line) => line.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rapport_statuts_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">{t("Log des statuts")}</h1>
        <p className="text-gray-600 max-w-2xl">
          {t("Filtrez les mises à jour d'état et visualisez les quantités et descriptions des matériels suivis.")}
        </p>
      </div>

      <Card className="p-6">
        <div className="grid gap-4 md:grid-cols-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Catégorie")}</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option || t("Toutes les catégories")}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Par")}</label>
            <select
              value={searchField}
              onChange={(e) => setSearchField(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {SEARCH_FIELDS.map((field) => (
                <option key={field} value={field}>
                  {t(field)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Critère")} 1</label>
            <select
              value={criteria1}
              onChange={(e) => setCriteria1(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {CRITERIA_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(option)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Recherche")} 1</label>
            <input
              value={search1}
              onChange={(e) => setSearch1(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
              placeholder={t("Valeur")}
            />
          </div>
          <div className="flex items-end gap-2">
            <Button
              onClick={() => setOperator(operator === "ET" ? "OU" : "ET")}
            >
              {t(operator)}
            </Button>
            <Button variant="outline" onClick={resetFilters}>
              {t("Réinitialiser")}
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Critère")} 2</label>
            <select
              value={criteria2}
              onChange={(e) => setCriteria2(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {CRITERIA_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(option)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 col-span-2">
            <label className="text-sm font-medium">{t("Recherche")} 2</label>
            <input
              value={search2}
              onChange={(e) => setSearch2(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
              placeholder={t("Valeur")}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Actions")}</label>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={exportToCSV}
                disabled={isLoading}
              >
                {t("Téléchargement")}
              </Button>
              <Button variant="outline" onClick={() => navigate(-1)}>
                {t("Sortie")}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card className="overflow-x-auto">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : loadError ? (
          <div className="p-6 text-center text-red-600">{loadError}</div>
        ) : (
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-700">
              <tr>
                <th className="px-4 py-3">{t("Catégorie")}</th>
                <th className="px-4 py-3">{t("Date")}</th>
                <th className="px-4 py-3">{t("Description")}</th>
                <th className="px-4 py-3">{t("Etat actuel")}</th>
                <th className="px-4 py-3">{t("Quantité")}</th>
                <th className="px-4 py-3">{t("Affiche")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredRows.length > 0 ? (
                filteredRows.map((row) => (
                  <tr key={row.ss_code}>
                    <td className="px-4 py-3">{row.ss_category}</td>
                    <td className="px-4 py-3">
                      {row.ss_date
                        ? new Date(row.ss_date).toLocaleDateString("fr-FR")
                        : "-"}
                    </td>
                    <td className="px-4 py-3">{row.ss_description}</td>
                    <td className="px-4 py-3">{row.ss_current_state}</td>
                    <td className="px-4 py-3">{row.ss_qty}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" asChild>
                        <Link to={`/inventory/status-sum/${row.ss_code}`}>
                          {t("Affiche")}
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    className="px-4 py-6 text-center text-slate-500"
                    colSpan={6}
                  >
                    {t("Aucun statut ne correspond aux critères.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
