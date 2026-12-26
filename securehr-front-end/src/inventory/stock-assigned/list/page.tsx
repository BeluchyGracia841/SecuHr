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
import { ChevronDown, Download, Plus, Loader2, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { StockAssigned } from "@/types/inventory";
import { stockAssignedService } from "@/service/inventory-service";

const CATEGORIES = [
  "Arme à feu",
  "Munition",
  "Équipement",
  "Véhicule",
  "Autres matériels",
];

export default function StockAssignedList() {
  const { t } = useTranslation(["inventory", "common"]);
  const [assignments, setAssignments] = useState<StockAssigned[]>([]);
  const [filteredAssignments, setFilteredAssignments] = useState<
    StockAssigned[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAssignment, setSelectedAssignment] =
    useState<StockAssigned | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      setIsLoading(true);
      const data = await stockAssignedService.listStockAssigned();
      // Sort by date descending
      data.sort(
        (a, b) =>
          new Date(b.sta_date).getTime() - new Date(a.sta_date).getTime(),
      );
      setAssignments(data);
      setFilteredAssignments(data);
    } catch (error) {
      console.error("Error loading stock assignments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...assignments];

    if (startDate) {
      filtered = filtered.filter(
        (s) => new Date(s.sta_date) >= new Date(startDate),
      );
    }

    if (endDate) {
      filtered = filtered.filter(
        (s) => new Date(s.sta_date) <= new Date(endDate),
      );
    }

    if (filterCategory) {
      filtered = filtered.filter((s) => s.sta_category === filterCategory);
    }

    setFilteredAssignments(filtered);
  };

  const handleDeleteAssignment = async () => {
    if (!selectedAssignment) return;

    try {
      await stockAssignedService.deleteStockAssigned(
        selectedAssignment.sta_code,
      );
      loadAssignments();
      setShowDeleteConfirm(false);
      setSelectedAssignment(null);
    } catch (error) {
      console.error("Error deleting assignment:", error);
    }
  };

  const exportToCSV = () => {
    const headers = [
      t("Code"),
      t("Date"),
      t("Catégorie"),
      t("Destinataire"),
      t("Quantité"),
      t("Commentaire"),
    ];
    const data = filteredAssignments.map((a) => [
      a.sta_code,
      a.sta_date,
      a.sta_category,
      a.con_code,
      a.sta_qty,
      a.sta_comment || "",
    ]);

    const csvContent = [headers, ...data]
      .map((row) => row.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stock_assigned_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="text-2xl font-bold">{t("Assignations de Stock")}</h1>
        <Button asChild>
          <Link to="/inventory/stock-assigned/new">
            <Plus className="h-4 w-4 mr-2" />
            {t("Nouvelle Assignation")}
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Date Début")}</label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Date Fin")}</label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Catégorie")}</label>
            <Select
              value={filterCategory || "all"}
              onValueChange={(v) => setFilterCategory(v === "all" ? "" : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("Toutes les catégories")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("Toutes les catégories")}</SelectItem>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-end gap-2">
            <Button onClick={applyFilters} className="flex-1">
              {t("Filtrer")}
            </Button>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setStartDate("");
              setEndDate("");
              setFilterCategory("");
              setFilteredAssignments(assignments);
            }}
          >
            {t("Réinitialiser")}
          </Button>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={exportToCSV} disabled={isLoading}>
          <Download className="h-4 w-4 mr-2" />
          {t("Exporter CSV")}
        </Button>
      </div>

      {/* Table */}
      <Card>
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Code")}</TableHead>
                <TableHead>{t("Date")}</TableHead>
                <TableHead>{t("Catégorie")}</TableHead>
                <TableHead>{t("Référence")}</TableHead>
                <TableHead>{t("Destinataire")}</TableHead>
                <TableHead>{t("Quantité")}</TableHead>
                <TableHead>{t("Commentaire")}</TableHead>
                <TableHead className="text-right">{t("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssignments.length > 0 ? (
                filteredAssignments.map((assignment) => (
                  <TableRow key={assignment.sta_code}>
                    <TableCell className="font-medium">
                      {assignment.sta_code}
                    </TableCell>
                    <TableCell>
                      {new Date(assignment.sta_date).toLocaleDateString(
                        "fr-FR",
                      )}
                    </TableCell>
                    <TableCell>{assignment.sta_category}</TableCell>
                    <TableCell>
                      {assignment.wp_serie ||
                        assignment.eq_serie ||
                        assignment.vh_vin ||
                        assignment.mn_code ||
                        assignment.mat_code ||
                        "-"}
                    </TableCell>
                    <TableCell>{assignment.con_code}</TableCell>
                    <TableCell>{assignment.sta_qty}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {assignment.sta_comment || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedAssignment(assignment);
                              setShowDeleteConfirm(true);
                            }}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {t("Supprimer")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-gray-500"
                  >
                    {t("Aucune assignation trouvée")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && selectedAssignment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-sm">
            <h2 className="text-lg font-bold mb-4">{t("Confirmer la suppression")}</h2>
            <p className="mb-6 text-gray-600">
              {t("Êtes-vous sûr de vouloir supprimer cette assignation de stock ?")}
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                {t("Annuler")}
              </Button>
              <Button variant="destructive" onClick={handleDeleteAssignment}>
                {t("Supprimer")}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
