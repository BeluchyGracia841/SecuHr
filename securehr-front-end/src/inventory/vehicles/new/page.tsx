import { useCallback, useEffect, useState } from "react";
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
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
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

type VehicleFormData = Omit<Vehicle, "created_at" | "updated_at">;

export default function VehicleForm() {
  const { t } = useTranslation(["inventory", "common"]);
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<VehicleFormData>({
    vh_vin: "",
    vh_engineserie: "",
    vh_mark: "",
    vh_model: "",
    vh_year: new Date().getFullYear(),
    vh_power: "",
    vh_type: "Voiture",
    vh_color: "",
    vh_condition: "Excellent",
    vh_status: "En stock",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEditing && id) {
      loadVehicle();
    }
  }, [id, isEditing]);

  const loadVehicle = async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      const vehicle = await vehicleService.getVehicle(id);
      setFormData(vehicle);
    } catch (error) {
      console.error("Error loading vehicle:", error);
      setErrors({ general: t("Erreur lors du chargement du véhicule") });
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.vh_vin.trim()) {
      newErrors.vh_vin = t("Le VIN est requis");
    } else if (formData.vh_vin.trim().length !== 17) {
      newErrors.vh_vin = t("Le VIN doit contenir exactement 17 caractères");
    }
    if (!formData.vh_engineserie.trim()) {
      newErrors.vh_engineserie = t("Le numéro de moteur est requis");
    } else if (formData.vh_engineserie.trim().length > 8) {
      newErrors.vh_engineserie =
        t("Le numéro de moteur ne peut pas dépasser 8 caractères");
    }
    if (!formData.vh_mark.trim()) {
      newErrors.vh_mark = t("La marque est requise");
    } else if (formData.vh_mark.trim().length > 20) {
      newErrors.vh_mark = t("La marque ne peut pas dépasser 20 caractères");
    }
    if (!formData.vh_model.trim()) {
      newErrors.vh_model = t("Le modèle est requis");
    } else if (formData.vh_model.trim().length > 20) {
      newErrors.vh_model = t("Le modèle ne peut pas dépasser 20 caractères");
    }
    if (!formData.vh_year) {
      newErrors.vh_year = t("L'année est requise");
    }
    if (!formData.vh_power.trim()) {
      newErrors.vh_power = t("La puissance est requise");
    } else if (formData.vh_power.trim().length > 10) {
      newErrors.vh_power = t("La puissance ne peut pas dépasser 10 caractères");
    }
    if (!formData.vh_color.trim()) {
      newErrors.vh_color = t("La couleur est requise");
    } else if (formData.vh_color.trim().length > 15) {
      newErrors.vh_color = t("La couleur ne peut pas dépasser 15 caractères");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setIsSaving(true);
      if (isEditing && id) {
        await vehicleService.updateVehicle(id, formData);
      } else {
        await vehicleService.createVehicle(formData);
      }
      navigate("/inventory/vehicles/list");
    } catch (error: unknown) {
      console.error("Error saving vehicle:", error);
      const responseData = (error as { response?: { data?: unknown } })
        ?.response?.data;
      let message: string | undefined;

      if (typeof responseData === "object" && responseData !== null) {
        const data = responseData as {
          message?: string;
          errors?: Record<string, string[] | string>;
        };
        message = data.message;

        if (!message && data.errors) {
          message = Object.values(data.errors)
            .flatMap((value) => (Array.isArray(value) ? value : [value]))
            .join(" ");
        }
      }

      setErrors({
        general: message || t("Erreur lors de la sauvegarde du véhicule"),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: keyof VehicleFormData, value: unknown) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">
          {isEditing ? t("Modifier le Véhicule") : t("Ajouter un Véhicule")}
        </h1>
        <p className="text-gray-600">
          {t("Remplissez tous les champs requis pour")}{" "}
          {isEditing ? t("mettre à jour") : t("créer")} {t("un véhicule")}
        </p>
      </div>

      <Card className="p-8 max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && (
            <div className="p-4 bg-red-100 text-red-800 rounded">
              {errors.general}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* VIN */}
            <div className="space-y-2">
              <Label htmlFor="vh_vin" className="required">
                VIN *
              </Label>
              <Input
                id="vh_vin"
                value={formData.vh_vin}
                onChange={(e) =>
                  handleInputChange("vh_vin", e.target.value.toUpperCase())
                }
                placeholder="Ex: 1HGCM82646A004352"
                maxLength={17}
                disabled={isEditing}
                className={errors.vh_vin ? "border-red-500" : ""}
              />
              <p className="text-xs text-gray-500">
                {formData.vh_vin.length}/17 {t("caractères")}
              </p>
              {errors.vh_vin && (
                <p className="text-sm text-red-500">{errors.vh_vin}</p>
              )}
            </div>

            {/* Numéro de Moteur */}
            <div className="space-y-2">
              <Label htmlFor="vh_engineserie" className="required">
                {t("Numéro de Moteur")} *
              </Label>
              <Input
                id="vh_engineserie"
                value={formData.vh_engineserie}
                onChange={(e) =>
                  handleInputChange("vh_engineserie", e.target.value)
                }
                placeholder="Ex: E04Z123456"
                maxLength={8}
                className={errors.vh_engineserie ? "border-red-500" : ""}
              />
              {errors.vh_engineserie && (
                <p className="text-sm text-red-500">{errors.vh_engineserie}</p>
              )}
            </div>

            {/* Marque */}
            <div className="space-y-2">
              <Label htmlFor="vh_mark" className="required">
                {t("Marque")} *
              </Label>
              <Input
                id="vh_mark"
                value={formData.vh_mark}
                onChange={(e) => handleInputChange("vh_mark", e.target.value)}
                placeholder="Ex: Honda"
                maxLength={20}
                className={errors.vh_mark ? "border-red-500" : ""}
              />
              {errors.vh_mark && (
                <p className="text-sm text-red-500">{errors.vh_mark}</p>
              )}
            </div>

            {/* Modèle */}
            <div className="space-y-2">
              <Label htmlFor="vh_model" className="required">
                {t("Modèle")} *
              </Label>
              <Input
                id="vh_model"
                value={formData.vh_model}
                onChange={(e) => handleInputChange("vh_model", e.target.value)}
                placeholder="Ex: Civic"
                maxLength={20}
                className={errors.vh_model ? "border-red-500" : ""}
              />
              {errors.vh_model && (
                <p className="text-sm text-red-500">{errors.vh_model}</p>
              )}
            </div>

            {/* Année */}
            <div className="space-y-2">
              <Label htmlFor="vh_year" className="required">
                {t("Année")} *
              </Label>
              <Input
                id="vh_year"
                type="number"
                value={formData.vh_year}
                onChange={(e) =>
                  handleInputChange("vh_year", parseInt(e.target.value))
                }
                min="1900"
                max={new Date().getFullYear() + 1}
                className={errors.vh_year ? "border-red-500" : ""}
              />
              {errors.vh_year && (
                <p className="text-sm text-red-500">{errors.vh_year}</p>
              )}
            </div>

            {/* Puissance */}
            <div className="space-y-2">
              <Label htmlFor="vh_power" className="required">
                {t("Puissance")} *
              </Label>
              <Input
                id="vh_power"
                value={formData.vh_power}
                onChange={(e) => handleInputChange("vh_power", e.target.value)}
                placeholder="Ex: 130 CV"
                maxLength={10}
                className={errors.vh_power ? "border-red-500" : ""}
              />
              {errors.vh_power && (
                <p className="text-sm text-red-500">{errors.vh_power}</p>
              )}
            </div>

            {/* Couleur */}
            <div className="space-y-2">
              <Label htmlFor="vh_color" className="required">
                {t("Couleur")} *
              </Label>
              <Input
                id="vh_color"
                value={formData.vh_color}
                onChange={(e) => handleInputChange("vh_color", e.target.value)}
                placeholder="Ex: Noir"
                maxLength={15}
                className={errors.vh_color ? "border-red-500" : ""}
              />
              {errors.vh_color && (
                <p className="text-sm text-red-500">{errors.vh_color}</p>
              )}
            </div>

            {/* Type */}
            <div className="space-y-2">
              <Label htmlFor="vh_type" className="required">
                {t("Type")} *
              </Label>
              <Select
                value={formData.vh_type}
                onValueChange={(value: any) =>
                  handleInputChange("vh_type", value)
                }
              >
                <SelectTrigger id="vh_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {VEHICLE_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {t(type)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* État */}
            <div className="space-y-2">
              <Label htmlFor="vh_condition">{t("État")}</Label>
              <Select
                value={formData.vh_condition}
                onValueChange={(value: any) =>
                  handleInputChange("vh_condition", value)
                }
              >
                <SelectTrigger id="vh_condition">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((cond) => (
                    <SelectItem key={cond} value={cond}>
                      {t(cond)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Statut */}
            <div className="space-y-2">
              <Label htmlFor="vh_status">{t("Statut")}</Label>
              <Select
                value={formData.vh_status}
                onValueChange={(value: any) =>
                  handleInputChange("vh_status", value)
                }
              >
                <SelectTrigger id="vh_status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {t(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-6">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t("Sauvegarde en cours...")}
                </>
              ) : (
                <>{isEditing ? t("Mettre à jour") : t("Créer")}</>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/inventory/vehicles/list")}
            >
              {t("Annuler")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
