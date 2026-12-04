import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, AlertCircle, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { payrollService } from "@/service/payroll-service";

interface NewPayrollState {
  payrollName: string;
  /** "Mensuel" ou "Quinzaine" : décide quels employés cette paie paie. */
  frequency: string;
  startDate: string;
  endDate: string;
  errors: { [key: string]: string };
  isLoading: boolean;
  isSuccess: boolean;
}

export default function NewPayrollPage() {
  const { t } = useTranslation(["hrPayroll", "common"]);
  const navigate = useNavigate();
  const [state, setState] = useState<NewPayrollState>({
    payrollName: "",
    frequency: "Mensuel",
    startDate: "",
    endDate: "",
    errors: {},
    isLoading: false,
    isSuccess: false,
  });

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!state.payrollName.trim()) {
      newErrors.payrollName = t("Le nom de la paie est requis");
    }

    if (!state.startDate) {
      newErrors.startDate = t("La date de début est requise");
    }

    if (!state.endDate) {
      newErrors.endDate = t("La date de fin est requise");
    }

    if (
      state.startDate &&
      state.endDate &&
      new Date(state.startDate) >= new Date(state.endDate)
    ) {
      newErrors.endDate = t("La date de fin doit être après la date de début");
    }

    const today = new Date().toISOString().split("T")[0];
    if (state.startDate && state.startDate > today) {
      newErrors.startDate = t("La date de début ne peut pas être dans le futur");
    }
    if (state.endDate && state.endDate > today) {
      newErrors.endDate = t("La date de fin ne peut pas être dans le futur");
    }

    setState((prev) => ({ ...prev, errors: newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const generatePyrCode = async (startDate: string): Promise<string> => {
    const [year, month] = startDate.split("-");
    const prefix = `${year}.${month}.`;
    try {
      const existing = await payrollService.getPayrolls();
      const sequences = existing
        .map((p) => p.pyr_code)
        .filter((code) => code.startsWith(prefix))
        .map((code) => Number(code.split(".")[2]))
        .filter((n) => !isNaN(n));
      const nextSeq = sequences.length > 0 ? Math.max(...sequences) + 1 : 1;
      return `${prefix}${String(nextSeq).padStart(2, "0")}`;
    } catch {
      return `${prefix}01`;
    }
  };

  const handleCreate = async () => {
    if (!validateForm()) {
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      const pyrCode = await generatePyrCode(state.startDate);
      await payrollService.generatePayroll({
        pyr_code: pyrCode,
        pyr_name: state.payrollName,
        pyr_startdate: state.startDate,
        pyr_endate: state.endDate,
        pyr_frequency: state.frequency,
      });

      setState((prev) => ({ ...prev, isLoading: false, isSuccess: true }));

      setTimeout(() => {
        navigate("/hr/payroll/list");
      }, 2000);
    } catch (err: unknown) {
      console.error("Erreur lors de la création de la paie:", err);
      const responseData = (err as { response?: { data?: unknown } })?.response
        ?.data as
        | { message?: string; errors?: Record<string, string[]> }
        | undefined;
      let message = responseData?.message;
      if (!message && responseData?.errors) {
        message = Object.values(responseData.errors)
          .flat()
          .join(" ");
      }
      setState((prev) => ({
        ...prev,
        isLoading: false,
        errors: {
          ...prev.errors,
          global: message || t("Erreur lors de la création de la paie."),
        },
      }));
    }
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 flex items-center gap-4">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            className="text-[#111827]"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t("Retour")}
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-[#111827]">
              {t("Créer Nouvelle Paie")}
            </h1>
            <p className="text-gray-600">
              {t("Générer une nouvelle feuille de paie")}
            </p>
          </div>
        </div>

        {/* Success Message */}
        {state.isSuccess && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <AlertCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-700">
              {t("La paie a été créée avec succès. Redirection en cours...")}
            </AlertDescription>
          </Alert>
        )}

        {/* Main Card */}
        <Card className="p-8 border-gray-300">
          <div className="space-y-6">
            {/* Payroll Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-[#111827] font-semibold">
                {t("Nom de la Paie")}
              </Label>
              <Input
                id="name"
                type="text"
                value={state.payrollName}
                onChange={(e) => {
                  setState((prev) => ({
                    ...prev,
                    payrollName: e.target.value,
                    errors: { ...prev.errors, payrollName: "" },
                  }));
                }}
                placeholder={t("Ex: Paie Avril 2026")}
                className={state.errors.payrollName ? "border-red-500" : ""}
              />
              {state.errors.payrollName && (
                <p className="text-red-600 text-sm">
                  {state.errors.payrollName}
                </p>
              )}
              <p className="text-gray-500 text-sm">
                {t("Donnez un nom significatif à la feuille de paie")}
              </p>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200" />

            {/* Dates Section */}
            <div>
              <h3 className="font-semibold text-[#111827] mb-4">
                {t("Période de la Paie")}
              </h3>
              <div className="grid grid-cols-2 gap-6">
                {/* Start Date */}
                <div className="space-y-2">
                  <Label htmlFor="startDate" className="text-[#111827]">
                    {t("Date de Début")}
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={state.startDate}
                    onChange={(e) => {
                      setState((prev) => ({
                        ...prev,
                        startDate: e.target.value,
                        errors: { ...prev.errors, startDate: "" },
                      }));
                    }}
                    max={today}
                    className={state.errors.startDate ? "border-red-500" : ""}
                  />
                  {state.errors.startDate && (
                    <p className="text-red-600 text-sm">
                      {state.errors.startDate}
                    </p>
                  )}
                </div>

                {/* End Date */}
                <div className="space-y-2">
                  <Label htmlFor="endDate" className="text-[#111827]">
                    {t("Date de Fin")}
                  </Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={state.endDate}
                    onChange={(e) => {
                      setState((prev) => ({
                        ...prev,
                        endDate: e.target.value,
                        errors: { ...prev.errors, endDate: "" },
                      }));
                    }}
                    min={state.startDate}
                    max={today}
                    className={state.errors.endDate ? "border-red-500" : ""}
                  />
                  {state.errors.endDate && (
                    <p className="text-red-600 text-sm">
                      {state.errors.endDate}
                    </p>
                  )}
                </div>

                {/* Fréquence : une paie ne paie que les employés dont le
                    salaire porte la même cadence. */}
                <div className="space-y-2">
                  <Label htmlFor="frequency" className="text-[#111827]">
                    {t("Type de Paiement")}
                  </Label>
                  <Select
                    value={state.frequency}
                    onValueChange={(value) =>
                      setState((prev) => ({ ...prev, frequency: value }))
                    }
                  >
                    <SelectTrigger id="frequency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Mensuel">{t("Mensuel")}</SelectItem>
                      <SelectItem value="Quinzaine">{t("Quinzaine")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-600">
                    {t(
                      "Seuls les employés payés à cette cadence figureront dans la paie.",
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Info Alert */}
            <Alert className="bg-amber-50 border-amber-200">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-700">
                {t(
                  'Une fois créée, la paie sera initialisée avec le statut "En cours". Les instances liées seront automatiquement créées.',
                )}
              </AlertDescription>
            </Alert>

            {state.errors.global && (
              <Alert className="bg-red-50 border-red-200">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-700">
                  {state.errors.global}
                </AlertDescription>
              </Alert>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4 justify-end pt-6 border-t border-gray-200">
              <Button
                onClick={() => navigate(-1)}
                variant="outline"
                className="text-[#111827]"
              >
                {t("Annuler")}
              </Button>
              <Button
                onClick={handleCreate}
                disabled={state.isLoading || state.isSuccess}
                className="bg-[#ff6600] hover:bg-[#e55a00] text-white"
              >
                {state.isLoading && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {state.isLoading ? t("Création en cours...") : t("Créer Paie")}
              </Button>
            </div>
          </div>
        </Card>

        {/* Notes */}
        <Card className="mt-6 p-4 bg-gray-50 border-gray-200">
          <h4 className="font-semibold text-[#111827] mb-2">
            {t("Règles de Création")}
          </h4>
          <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
            <li>{t("Chaque période ne peut être assignée qu'à une seule paie")}</li>
            <li>{t("La date de début doit être avant la date de fin")}</li>
            <li>
              {t(
                "La période doit correspondre à du temps déjà travaillé (pas de date future) : les heures/jours ne peuvent être calculés que pour une période écoulée",
              )}
            </li>
            <li>{t("Tous les champs sont obligatoires")}</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
