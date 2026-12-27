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
import type { Weapon } from "@/types/inventory";
import { weaponService } from "@/service/inventory-service";
import { IfCanOpen } from "@/lib/allowed"

const WEAPON_TYPES = [
  "Pistolet",
  "Revolver",
  "Fusil de chasse",
  "Fusil d'assaut",
  "Fusil de précision",
];
const CONDITIONS = ["Acceptable", "Bon", "Excellent", "Endommagé"];
const STATUSES = ["En stock", "Assigné", "Détruit", "Rebut"];

export default function WeaponsList() {
  const { t } = useTranslation(["inventory", "common"]);
  const [weapons, setWeapons] = useState<Weapon[]>([]);
  const [filteredWeapons, setFilteredWeapons] = useState<Weapon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedWeapon, setSelectedWeapon] = useState<Weapon | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Search fields
  const [searchField, setSearchField] = useState<keyof Weapon>("wp_serie");
  const [searchValue, setSearchValue] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCondition, setFilterCondition] = useState("");

  useEffect(() => {
    loadWeapons();
  }, []);

  const loadWeapons = async () => {
    try {
      setIsLoading(true);
      const data = await weaponService.listWeapons();
      setWeapons(data);
      setFilteredWeapons(data);
    } catch (error) {
      console.error("Error loading weapons:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...weapons];

    if (searchValue) {
      filtered = filtered.filter((weapon) => {
        const value = String(weapon[searchField]).toLowerCase();
        return value.includes(searchValue.toLowerCase());
      });
    }

    if (filterType) {
      filtered = filtered.filter((w) => w.wp_type === filterType);
    }

    if (filterStatus) {
      filtered = filtered.filter((w) => w.wp_status === filterStatus);
    }

    if (filterCondition) {
      filtered = filtered.filter((w) => w.wp_condition === filterCondition);
    }

    setFilteredWeapons(filtered);
  };

  const handleDeleteWeapon = async () => {
    if (!selectedWeapon) return;

    try {
      await weaponService.deleteWeapon(selectedWeapon.wp_serie);
      loadWeapons();
      setShowDeleteConfirm(false);
      setSelectedWeapon(null);
    } catch (error) {
      console.error("Error deleting weapon:", error);
    }
  };

  const exportToCSV = () => {
    const headers = [
      "Série",
      "Marque",
      "Modèle",
      "Calibre",
      "Type",
      "État",
      "Statut",
    ];
    const data = filteredWeapons.map((w) => [
      w.wp_serie,
      w.wp_mark,
      w.wp_model,
      w.wp_caliber,
      w.wp_type,
      w.wp_condition,
      w.wp_status,
    ]);

    const csvContent = [headers, ...data]
      .map((row) => row.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `weapons_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="text-2xl font-bold">{t("Gestion des Armes à Feu")}</h1>
        <IfCanOpen path="/inventory/weapons/new">
          <Button asChild>
            <Link to="/inventory/weapons/new">
              <Plus className="h-4 w-4 mr-2" />
              {t("Ajouter une Arme")}
            </Link>
          </Button>
        </IfCanOpen>
      </div>

      {/* Filters */}
      <Card className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Rechercher par")}</label>
            <Select
              value={searchField}
              onValueChange={(value) => setSearchField(value as keyof Weapon)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="wp_serie">{t("Numéro de Série")}</SelectItem>
                <SelectItem value="wp_mark">{t("Marque")}</SelectItem>
                <SelectItem value="wp_model">{t("Modèle")}</SelectItem>
                <SelectItem value="wp_caliber">{t("Calibre")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Valeur")}</label>
            <Input
              placeholder={t("Entrez votre recherche")}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && applyFilters()}
            />
          </div>

          <div className="flex items-end gap-2">
            <Button onClick={applyFilters} className="flex-1">
              {t("Rechercher")}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setSearchValue("");
                setFilterType("");
                setFilterStatus("");
                setFilterCondition("");
                setFilteredWeapons(weapons);
              }}
            >
              {t("Réinitialiser")}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                {WEAPON_TYPES.map((type) => (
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

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("État")}</label>
            <Select
              value={filterCondition || "all"}
              onValueChange={(v) => setFilterCondition(v === "all" ? "" : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("Tous les états")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("Tous les états")}</SelectItem>
                {CONDITIONS.map((cond) => (
                  <SelectItem key={cond} value={cond}>
                    {t(cond)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                <TableHead>{t("Numéro de Série")}</TableHead>
                <TableHead>{t("Marque")}</TableHead>
                <TableHead>{t("Modèle")}</TableHead>
                <TableHead>{t("Calibre")}</TableHead>
                <TableHead>{t("Type")}</TableHead>
                <TableHead>{t("État")}</TableHead>
                <TableHead>{t("Statut")}</TableHead>
                <TableHead className="text-right">{t("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredWeapons.length > 0 ? (
                filteredWeapons.map((weapon) => (
                  <TableRow key={weapon.wp_serie}>
                    <TableCell className="font-medium">
                      {weapon.wp_serie}
                    </TableCell>
                    <TableCell>{weapon.wp_mark}</TableCell>
                    <TableCell>{weapon.wp_model}</TableCell>
                    <TableCell>{weapon.wp_caliber}</TableCell>
                    <TableCell>{weapon.wp_type}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                        {t(weapon.wp_condition)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          weapon.wp_status === "En stock"
                            ? "bg-green-100 text-green-800"
                            : weapon.wp_status === "Assigné"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {t(weapon.wp_status)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <IfCanOpen path="/inventory/weapons/new">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <ChevronDown className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link
                                to={`/inventory/weapons/${weapon.wp_serie}`}
                                className="cursor-pointer"
                              >
                                <Edit2 className="h-4 w-4 mr-2" />
                                {t("Modifier")}
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedWeapon(weapon);
                                setShowDeleteConfirm(true);
                              }}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              {t("Supprimer")}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </IfCanOpen>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-gray-500"
                  >
                    {t("Aucune arme trouvée")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && selectedWeapon && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-sm">
            <h2 className="text-lg font-bold mb-4">{t("Confirmer la suppression")}</h2>
            <p className="mb-6 text-gray-600">
              {t("Êtes-vous sûr de vouloir supprimer l'arme")}{" "}
              <strong>{selectedWeapon.wp_serie}</strong> ?
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                {t("Annuler")}
              </Button>
              <Button variant="destructive" onClick={handleDeleteWeapon}>
                {t("Supprimer")}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
