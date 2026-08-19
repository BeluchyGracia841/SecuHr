import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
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
import { Link, useNavigate } from "react-router-dom";
import type { Ammunition } from "@/types/inventory";
import { ammunitionService } from "@/service/inventory-service";

const CALIBERS = ["9mm", "12ga", "38mm", "357 magnum", "380 ACP", "40 S&W"];

export default function AmmunitionList() {
  const { t } = useTranslation(["inventory", "common"]);
  const navigate = useNavigate();
  const [ammunition, setAmmunition] = useState<Ammunition[]>([]);
  const [filteredAmmunition, setFilteredAmmunition] = useState<Ammunition[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAmmo, setSelectedAmmo] = useState<Ammunition | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [filterCaliber, setFilterCaliber] = useState("");

  useEffect(() => {
    loadAmmunition();
  }, []);

  const loadAmmunition = async () => {
    try {
      setIsLoading(true);
      const data = await ammunitionService.listAmmunition();
      setAmmunition(data);
      setFilteredAmmunition(data);
    } catch (error) {
      console.error("Error loading ammunition:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...ammunition];

    if (filterCaliber) {
      filtered = filtered.filter((a) => a.mnt_caliber === filterCaliber);
    }

    setFilteredAmmunition(filtered);
  };

  const handleDeleteAmmo = async () => {
    if (!selectedAmmo) return;

    try {
      await ammunitionService.deleteAmmunition(selectedAmmo.mnt_code);
      loadAmmunition();
      setShowDeleteConfirm(false);
      setSelectedAmmo(null);
    } catch (error) {
      console.error("Error deleting ammunition:", error);
    }
  };

  const exportToCSV = () => {
    const headers = ["Code", "Calibre"];
    const data = filteredAmmunition.map((a) => [a.mnt_code, a.mnt_caliber]);

    const csvContent = [headers, ...data]
      .map((row) => row.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ammunition_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">{t("Gestion des Munitions")}</h1>
        <Button asChild>
          <Link to="/inventory/ammunition/new">
            <Plus className="h-4 w-4 mr-2" />
            {t("Ajouter une Munition")}
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Calibre")}</label>
            <Select
              value={filterCaliber || "all"}
              onValueChange={(v) => setFilterCaliber(v === "all" ? "" : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("Tous les calibres")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("Tous les calibres")}</SelectItem>
                {CALIBERS.map((caliber) => (
                  <SelectItem key={caliber} value={caliber}>
                    {t(caliber)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-end gap-2">
            <Button onClick={applyFilters} className="flex-1">
              {t("Filtrer")}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setFilterCaliber("");
                setFilteredAmmunition(ammunition);
              }}
            >
              {t("Réinitialiser")}
            </Button>
          </div>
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
                <TableHead>{t("Calibre")}</TableHead>
                <TableHead className="text-right">{t("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAmmunition.length > 0 ? (
                filteredAmmunition.map((ammo) => (
                  <TableRow key={ammo.mnt_code}>
                    <TableCell className="font-medium">
                      {ammo.mnt_code}
                    </TableCell>
                    <TableCell>{ammo.mnt_caliber}</TableCell>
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
                              to={`/inventory/ammunition/${ammo.mnt_code}`}
                              className="cursor-pointer"
                            >
                              <Edit2 className="h-4 w-4 mr-2" />
                              {t("Modifier")}
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedAmmo(ammo);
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
                    colSpan={3}
                    className="text-center py-8 text-gray-500"
                  >
                    {t("Aucune munition trouvée")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && selectedAmmo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-sm">
            <h2 className="text-lg font-bold mb-4">{t("Confirmer la suppression")}</h2>
            <p className="mb-6 text-gray-600">
              {t("Êtes-vous sûr de vouloir supprimer la munition")}{" "}
              <strong>{selectedAmmo.mnt_caliber}</strong> ?
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                {t("Annuler")}
              </Button>
              <Button variant="destructive" onClick={handleDeleteAmmo}>
                {t("Supprimer")}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
