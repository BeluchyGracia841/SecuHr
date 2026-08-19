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
import type { Vehicle } from "@/types/inventory";
import { vehicleService } from "@/service/inventory-service";

const VEHICLE_TYPES = [
  "Motocyclette",
  "Voiture",
  "SUV AWD",
  "SUV 4WV",
  "Pickup",
  "Poids Lourd",
];
const CONDITIONS = ["Acceptable", "Bon", "Excellent", "Endommagé"];
const STATUSES = ["En stock", "Assigné", "Détruit", "Rebut"];

export default function VehiclesList() {
  const { t } = useTranslation(["inventory", "common"]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [searchValue, setSearchValue] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    try {
      setIsLoading(true);
      const data = await vehicleService.listVehicles();
      setVehicles(data);
      setFilteredVehicles(data);
    } catch (error) {
      console.error("Error loading vehicles:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...vehicles];

    if (searchValue) {
      filtered = filtered.filter((v) =>
        Object.values(v).some((val) =>
          String(val).toLowerCase().includes(searchValue.toLowerCase()),
        ),
      );
    }

    if (filterType) {
      filtered = filtered.filter((v) => v.vh_type === filterType);
    }

    if (filterStatus) {
      filtered = filtered.filter((v) => v.vh_status === filterStatus);
    }

    setFilteredVehicles(filtered);
  };

  const handleDeleteVehicle = async () => {
    if (!selectedVehicle) return;

    try {
      await vehicleService.deleteVehicle(selectedVehicle.vh_vin);
      loadVehicles();
      setShowDeleteConfirm(false);
      setSelectedVehicle(null);
    } catch (error) {
      console.error("Error deleting vehicle:", error);
    }
  };

  const exportToCSV = () => {
    const headers = [
      "VIN",
      "Marque",
      "Modèle",
      "Année",
      "Type",
      "Couleur",
      "État",
      "Statut",
    ];
    const data = filteredVehicles.map((v) => [
      v.vh_vin,
      v.vh_mark,
      v.vh_model,
      v.vh_year,
      v.vh_type,
      v.vh_color,
      v.vh_condition,
      v.vh_status,
    ]);

    const csvContent = [headers, ...data]
      .map((row) => row.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vehicles_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">{t("Gestion des Véhicules")}</h1>
        <Button asChild>
          <Link to="/inventory/vehicles/new">
            <Plus className="h-4 w-4 mr-2" />
            {t("Ajouter un Véhicule")}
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
                {VEHICLE_TYPES.map((type) => (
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
              setFilteredVehicles(vehicles);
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
                <TableHead>VIN</TableHead>
                <TableHead>{t("Marque")}</TableHead>
                <TableHead>{t("Modèle")}</TableHead>
                <TableHead>{t("Année")}</TableHead>
                <TableHead>{t("Type")}</TableHead>
                <TableHead>{t("Couleur")}</TableHead>
                <TableHead>{t("État")}</TableHead>
                <TableHead>{t("Statut")}</TableHead>
                <TableHead className="text-right">{t("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVehicles.length > 0 ? (
                filteredVehicles.map((vehicle) => (
                  <TableRow key={vehicle.vh_vin}>
                    <TableCell className="font-medium">
                      {vehicle.vh_vin}
                    </TableCell>
                    <TableCell>{vehicle.vh_mark}</TableCell>
                    <TableCell>{vehicle.vh_model}</TableCell>
                    <TableCell>{vehicle.vh_year}</TableCell>
                    <TableCell>{vehicle.vh_type}</TableCell>
                    <TableCell>{vehicle.vh_color}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                        {t(vehicle.vh_condition)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          vehicle.vh_status === "En stock"
                            ? "bg-green-100 text-green-800"
                            : vehicle.vh_status === "Assigné"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {t(vehicle.vh_status)}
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
                              to={`/inventory/vehicles/${vehicle.vh_vin}`}
                              className="cursor-pointer"
                            >
                              <Edit2 className="h-4 w-4 mr-2" />
                              {t("Modifier")}
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedVehicle(vehicle);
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
                    colSpan={9}
                    className="text-center py-8 text-gray-500"
                  >
                    {t("Aucun véhicule trouvé")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && selectedVehicle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-sm">
            <h2 className="text-lg font-bold mb-4">{t("Confirmer la suppression")}</h2>
            <p className="mb-6 text-gray-600">
              {t("Êtes-vous sûr de vouloir supprimer le véhicule")}{" "}
              <strong>{selectedVehicle.vh_vin}</strong> ?
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                {t("Annuler")}
              </Button>
              <Button variant="destructive" onClick={handleDeleteVehicle}>
                {t("Supprimer")}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
