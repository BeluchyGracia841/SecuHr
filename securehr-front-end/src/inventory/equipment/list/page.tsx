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
  Edit2,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Equipment } from "@/types/inventory";
import { equipmentService } from "@/service/inventory-service";

const EQUIPMENT_TYPES = [
  "Téléphone",
  "Radio",
  "Ordinateur de bureau",
  "Laptop",
  "Imprimante",
  "Routeur",
  "Antenne",
];
const CONDITIONS = ["Acceptable", "Bon", "Excellent", "Endommagé"];
const STATUSES = ["En stock", "Assigné", "Détruit", "Rebut"];

export default function EquipmentList() {
  const { t } = useTranslation(["inventory", "common"]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [filteredEquipment, setFilteredEquipment] = useState<Equipment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEquip, setSelectedEquip] = useState<Equipment | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [searchValue, setSearchValue] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    loadEquipment();
  }, []);

  const loadEquipment = async () => {
    try {
      setIsLoading(true);
      const data = await equipmentService.listEquipment();
      setEquipment(data);
      setFilteredEquipment(data);
    } catch (error) {
      console.error("Error loading equipment:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...equipment];

    if (searchValue) {
      filtered = filtered.filter((eq) =>
        Object.values(eq).some((v) =>
          String(v).toLowerCase().includes(searchValue.toLowerCase()),
        ),
      );
    }

    if (filterType) {
      filtered = filtered.filter((eq) => eq.eq_type === filterType);
    }

    if (filterStatus) {
      filtered = filtered.filter((eq) => eq.eq_status === filterStatus);
    }

    setFilteredEquipment(filtered);
  };

  const handleDeleteEquipment = async () => {
    if (!selectedEquip) return;

    try {
      await equipmentService.deleteEquipment(selectedEquip.eq_série);
      loadEquipment();
      setShowDeleteConfirm(false);
      setSelectedEquip(null);
    } catch (error) {
      console.error("Error deleting equipment:", error);
    }
  };

  const exportToCSV = () => {
    const headers = [
      "Série",
      "Marque",
      "Modèle",
      "Type",
      "Référence",
      "État",
      "Statut",
    ];
    const data = filteredEquipment.map((eq) => [
      eq.eq_série,
      eq.eq_mark,
      eq.eq_model,
      eq.eq_type,
      eq.eq_ref || "",
      eq.ep_condition,
      eq.eq_status,
    ]);

    const csvContent = [headers, ...data]
      .map((row) => row.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `equipment_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">{t("Gestion des Équipements")}</h1>
        <Button asChild>
          <Link to="/inventory/equipment/new">
            <Plus className="h-4 w-4 mr-2" />
            {t("Ajouter un Équipement")}
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Recherche")}</label>
            <Input
              placeholder={t("Entrez votre recherche")}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Type")}</label>
            <Select
              value={filterType || "all"}
              onValueChange={(v) => setFilterType(v === "all" ? "" : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("Tous les types")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("Tous les types")}</SelectItem>
                {EQUIPMENT_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {t(type)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Statut")}</label>
            <Select
              value={filterStatus || "all"}
              onValueChange={(v) => setFilterStatus(v === "all" ? "" : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("Tous les statuts")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("Tous les statuts")}</SelectItem>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {t(status)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={applyFilters} className="flex-1">
            {t("Filtrer")}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setSearchValue("");
              setFilterType("");
              setFilterStatus("");
              setFilteredEquipment(equipment);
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
                <TableHead>{t("Série")}</TableHead>
                <TableHead>{t("Marque")}</TableHead>
                <TableHead>{t("Modèle")}</TableHead>
                <TableHead>{t("Type")}</TableHead>
                <TableHead>{t("Référence")}</TableHead>
                <TableHead>{t("État")}</TableHead>
                <TableHead>{t("Statut")}</TableHead>
                <TableHead className="text-right">{t("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEquipment.length > 0 ? (
                filteredEquipment.map((eq) => (
                  <TableRow key={eq.eq_série}>
                    <TableCell className="font-medium">{eq.eq_série}</TableCell>
                    <TableCell>{eq.eq_mark}</TableCell>
                    <TableCell>{eq.eq_model}</TableCell>
                    <TableCell>{eq.eq_type}</TableCell>
                    <TableCell>{eq.eq_ref || "-"}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                        {t(eq.ep_condition)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          eq.eq_status === "En stock"
                            ? "bg-green-100 text-green-800"
                            : eq.eq_status === "Assigné"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {t(eq.eq_status)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link
                              to={`/inventory/equipment/${eq.eq_série}`}
                              className="cursor-pointer"
                            >
                              <Edit2 className="h-4 w-4 mr-2" />
                              {t("Modifier")}
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedEquip(eq);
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
                    {t("Aucun équipement trouvé")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && selectedEquip && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-sm">
            <h2 className="text-lg font-bold mb-4">{t("Confirmer la suppression")}</h2>
            <p className="mb-6 text-gray-600">
              {t("Êtes-vous sûr de vouloir supprimer l'équipement")}{" "}
              <strong>{selectedEquip.eq_série}</strong> ?
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                {t("Annuler")}
              </Button>
              <Button variant="destructive" onClick={handleDeleteEquipment}>
                {t("Supprimer")}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
