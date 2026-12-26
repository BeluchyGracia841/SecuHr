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
import {
  ChevronDown,
  Download,
  Plus,
  Loader2,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { StockIn } from "@/types/inventory";
import { stockInService } from "@/service/inventory-service";

const CATEGORIES = [
  "Arme à feu",
  "Munition",
  "Équipement",
  "Véhicule",
  "Autres matériels",
];

export default function StockInList() {
  const { t } = useTranslation(["inventory", "common"]);
  const [stockIns, setStockIns] = useState<StockIn[]>([]);
  const [filteredStockIns, setFilteredStockIns] = useState<StockIn[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStockIn, setSelectedStockIn] = useState<StockIn | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  useEffect(() => {
    loadStockIn();
  }, []);

  const loadStockIn = async () => {
    try {
      setIsLoading(true);
      const data = await stockInService.listStockIn();
      // Sort by date descending
      data.sort(
        (a, b) =>
          new Date(b.sti_date).getTime() - new Date(a.sti_date).getTime(),
      );
      setStockIns(data);
      setFilteredStockIns(data);
    } catch (error) {
      console.error("Error loading stock-in records:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...stockIns];

    if (startDate) {
      filtered = filtered.filter(
        (s) => new Date(s.sti_date) >= new Date(startDate),
      );
    }

    if (endDate) {
      filtered = filtered.filter(
        (s) => new Date(s.sti_date) <= new Date(endDate),
      );
    }

    if (filterCategory) {
      filtered = filtered.filter((s) => s.sti_category === filterCategory);
    }

    setFilteredStockIns(filtered);
  };

  const handleDeleteStockIn = async () => {
    if (!selectedStockIn) return;

    try {
      await stockInService.deleteStockIn(selectedStockIn.sti_code);
      loadStockIn();
      setShowDeleteConfirm(false);
      setSelectedStockIn(null);
    } catch (error) {
      console.error("Error deleting stock-in:", error);
    }
  };

  const exportToCSV = () => {
    const headers = ["Code", "Date", "Catégorie", "Quantité"];
    const data = filteredStockIns.map((s) => [
      s.sti_code,
      s.sti_date,
      s.sti_category,
      s.sti_qty,
    ]);

    const csvContent = [headers, ...data]
      .map((row) => row.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stock_in_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="text-2xl font-bold">{t("Entrées de Stock")}</h1>
        <Button asChild>
          <Link to="/inventory/stock-in/new">
            <Plus className="h-4 w-4 mr-2" />
            {t("Nouvelle Entrée")}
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
                    {t(cat)}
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
              setFilteredStockIns(stockIns);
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
                <TableHead>{t("Quantité")}</TableHead>
                <TableHead className="text-right">{t("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStockIns.length > 0 ? (
                filteredStockIns.map((stockIn) => (
                  <TableRow key={stockIn.sti_code}>
                    <TableCell className="font-medium">
                      {stockIn.sti_code}
                    </TableCell>
                    <TableCell>
                      {new Date(stockIn.sti_date).toLocaleDateString("fr-FR")}
                    </TableCell>
                    <TableCell>{stockIn.sti_category}</TableCell>
                    <TableCell>
                      {stockIn.wp_serie ||
                        stockIn.eq_serie ||
                        stockIn.vh_vin ||
                        stockIn.mn_code ||
                        stockIn.mat_code ||
                        "-"}
                    </TableCell>
                    <TableCell>{stockIn.sti_qty}</TableCell>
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
                              setSelectedStockIn(stockIn);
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
                    colSpan={6}
                    className="text-center py-8 text-gray-500"
                  >
                    {t("Aucune entrée de stock trouvée")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && selectedStockIn && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-sm">
            <h2 className="text-lg font-bold mb-4">{t("Confirmer la suppression")}</h2>
            <p className="mb-6 text-gray-600">
              {t("Êtes-vous sûr de vouloir supprimer cette entrée de stock ?")}
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                {t("Annuler")}
              </Button>
              <Button variant="destructive" onClick={handleDeleteStockIn}>
                {t("Supprimer")}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
