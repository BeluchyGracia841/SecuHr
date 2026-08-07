import { useState, useEffect } from "react";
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
import type { StockOut } from "@/types/inventory";
import { stockOutService } from "@/service/inventory-service";

const CATEGORIES = [
  "Arme à feu",
  "Munition",
  "Équipement",
  "Véhicule",
  "Autres matériels",
];

export default function StockOutList() {
  const [stockOuts, setStockOuts] = useState<StockOut[]>([]);
  const [filteredStockOuts, setFilteredStockOuts] = useState<StockOut[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStockOut, setSelectedStockOut] = useState<StockOut | null>(
    null,
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [searchField, setSearchField] = useState("Date");
  const [criteria1, setCriteria1] = useState("égal à");
  const [criteria2, setCriteria2] = useState("égal à");
  const [search1, setSearch1] = useState("");
  const [search2, setSearch2] = useState("");
  const [operator, setOperator] = useState<"ET" | "OU">("ET");

  const applyFilters = () => {
    let filtered = [...stockOuts];

    if (startDate) {
      filtered = filtered.filter(
        (s) => new Date(s.sto_date) >= new Date(startDate),
      );
    }

    if (endDate) {
      filtered = filtered.filter(
        (s) => new Date(s.sto_date) <= new Date(endDate),
      );
    }

    if (filterCategory) {
      filtered = filtered.filter((s) => s.sto_category === filterCategory);
    }

    const getFieldValue = (stockOut: StockOut) => {
      if (searchField === "Date") return stockOut.sto_date;
      if (searchField === "Catégorie") return stockOut.sto_category;
      if (searchField === "Description") return stockOut.sto_description || "";
      if (searchField === "No. Série")
        return (
          stockOut.sto_serie ||
          stockOut.wp_serie ||
          stockOut.eq_serie ||
          stockOut.vh_vin ||
          ""
        );
      if (searchField === "Condition") return stockOut.sto_condition || "";
      if (searchField === "Raison") return stockOut.sto_reason || "";
      if (searchField === "Quantité")
        return String(stockOut.sto_quantity ?? stockOut.sto_qty);
      if (searchField === "Bénéficiaire") return stockOut.cons_type || "";
      if (searchField === "Nom Bénéficiaire") return stockOut.cons_name || "";
      return "";
    };

    const matchesCriteria = (
      value: string,
      criteria: string,
      filterValue: string,
    ) => {
      if (!filterValue) return true;
      if (criteria === "égal à") return value === filterValue;
      if (criteria === "contient")
        return value.toLowerCase().includes(filterValue.toLowerCase());
      if (criteria === "plus grand que")
        return Number(value) > Number(filterValue);
      if (criteria === "plus petit que")
        return Number(value) < Number(filterValue);
      if (criteria === "entre") {
        const [min, max] = filterValue.split(";");
        return min && max
          ? value >= min && value <= max
          : value === filterValue;
      }
      return true;
    };

    filtered = filtered.filter((stockOut) => {
      const fieldValue = String(getFieldValue(stockOut));
      const firstMatch = matchesCriteria(fieldValue, criteria1, search1);
      const secondMatch = matchesCriteria(fieldValue, criteria2, search2);
      return operator === "ET"
        ? firstMatch && secondMatch
        : firstMatch || secondMatch;
    });

    setFilteredStockOuts(filtered);
  };

  useEffect(() => {
    loadStockOut();
  }, []);

  const loadStockOut = async () => {
    try {
      setIsLoading(true);
      const data = await stockOutService.listStockOut();
      // Sort by date descending
      data.sort(
        (a, b) =>
          new Date(b.sto_date).getTime() - new Date(a.sto_date).getTime(),
      );
      setStockOuts(data);
      setFilteredStockOuts(data);
    } catch (error) {
      console.error("Error loading stock-out records:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteStockOut = async () => {
    if (!selectedStockOut) return;

    try {
      await stockOutService.deleteStockOut(selectedStockOut.sto_code);
      loadStockOut();
      setShowDeleteConfirm(false);
      setSelectedStockOut(null);
    } catch (error) {
      console.error("Error deleting stock-out:", error);
    }
  };

  const exportToCSV = () => {
    const headers = ["Code", "Date", "Catégorie", "Quantité"];
    const data = filteredStockOuts.map((s) => [
      s.sto_code,
      s.sto_date,
      s.sto_category,
      s.sto_qty,
    ]);

    const csvContent = [headers, ...data]
      .map((row) => row.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stock_out_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Sorties de Stock</h1>
        <Button asChild>
          <Link to="/inventory/stock-out/new">
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle Sortie
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Date Début</label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Date Fin</label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Catégorie</label>
            <Select
              value={filterCategory || "all"}
              onValueChange={(v) => setFilterCategory(v === "all" ? "" : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Toutes les catégories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les catégories</SelectItem>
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
              Filtrer
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">Par</label>
              <Select
                value={searchField || "all"}
                onValueChange={(v) => setSearchField(v === "all" ? "" : v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Date">Date</SelectItem>
                  <SelectItem value="Catégorie">Catégorie</SelectItem>
                  <SelectItem value="Description">Description</SelectItem>
                  <SelectItem value="No. Série">No. Série</SelectItem>
                  <SelectItem value="Condition">Condition</SelectItem>
                  <SelectItem value="Raison">Raison</SelectItem>
                  <SelectItem value="Quantité">Quantité</SelectItem>
                  <SelectItem value="Bénéficiaire">Bénéficiaire</SelectItem>
                  <SelectItem value="Nom Bénéficiaire">
                    Nom Bénéficiaire
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Critère</label>
              <Select
                value={criteria1 || "all"}
                onValueChange={(v) => setCriteria1(v === "all" ? "" : v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="égal à">égal à</SelectItem>
                  <SelectItem value="contient">contient</SelectItem>
                  <SelectItem value="plus grand que">plus grand que</SelectItem>
                  <SelectItem value="plus petit que">plus petit que</SelectItem>
                  <SelectItem value="entre">entre</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Recherche</label>
              <Input
                value={search1}
                onChange={(e) => setSearch1(e.target.value)}
                placeholder="Recherche"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">Opérateur</label>
              <Select
                value={operator}
                onValueChange={(value) => setOperator(value as "ET" | "OU")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ET">ET</SelectItem>
                  <SelectItem value="OU">OU</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Critère 2</label>
              <Select
                value={criteria2 || "all"}
                onValueChange={(v) => setCriteria2(v === "all" ? "" : v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="égal à">égal à</SelectItem>
                  <SelectItem value="contient">contient</SelectItem>
                  <SelectItem value="plus grand que">plus grand que</SelectItem>
                  <SelectItem value="plus petit que">plus petit que</SelectItem>
                  <SelectItem value="entre">entre</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Recherche 2</label>
              <Input
                value={search2}
                onChange={(e) => setSearch2(e.target.value)}
                placeholder="Recherche"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 justify-between items-center">
          <Button onClick={applyFilters} className="w-full sm:w-auto">
            Rechercher
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setStartDate("");
              setEndDate("");
              setFilterCategory("");
              setSearchField("Date");
              setCriteria1("égal à");
              setCriteria2("égal à");
              setSearch1("");
              setSearch2("");
              setOperator("ET");
              setFilteredStockOuts(stockOuts);
            }}
          >
            Réinitialiser
          </Button>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={exportToCSV} disabled={isLoading}>
          <Download className="h-4 w-4 mr-2" />
          Exporter CSV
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
                <TableHead>Code</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead>Référence</TableHead>
                <TableHead>Quantité</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStockOuts.length > 0 ? (
                filteredStockOuts.map((stockOut) => (
                  <TableRow key={stockOut.sto_code}>
                    <TableCell className="font-medium">
                      {stockOut.sto_code}
                    </TableCell>
                    <TableCell>
                      {new Date(stockOut.sto_date).toLocaleDateString("fr-FR")}
                    </TableCell>
                    <TableCell>{stockOut.sto_category}</TableCell>
                    <TableCell>
                      {stockOut.wp_serie ||
                        stockOut.eq_serie ||
                        stockOut.vh_vin ||
                        stockOut.mn_code ||
                        stockOut.mat_code ||
                        "-"}
                    </TableCell>
                    <TableCell>{stockOut.sto_qty}</TableCell>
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
                              setSelectedStockOut(stockOut);
                              setShowDeleteConfirm(true);
                            }}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Supprimer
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
                    Aucune sortie de stock trouvée
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && selectedStockOut && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-sm">
            <h2 className="text-lg font-bold mb-4">Confirmer la suppression</h2>
            <p className="mb-6 text-gray-600">
              Êtes-vous sûr de vouloir supprimer cette sortie de stock ?
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Annuler
              </Button>
              <Button variant="destructive" onClick={handleDeleteStockOut}>
                Supprimer
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
