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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { payrollService, type WorktimeWeek } from "@/service/payroll-service";
import type { Payroll } from "@/types/payroll";
import { getApiErrorMessage } from "@/lib/api-error"

interface ActivationState {
  activationType: "Aucun" | "Présence" | "Paie";
  selectedItem: string;
  isLoading: boolean;
  message: string;
  error: string;
}

export default function ActivationPage() {
  const { t } = useTranslation(["hrPayroll", "common"]);
  const navigate = useNavigate();
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [weeks, setWeeks] = useState<WorktimeWeek[]>([]);
  const [loadingPayrolls, setLoadingPayrolls] = useState(true);
  const [state, setState] = useState<ActivationState>({
    activationType: "Aucun",
    selectedItem: "",
    isLoading: false,
    message: "",
    error: "",
  });

  useEffect(() => {
    payrollService
      .getPayrolls()
      .then(setPayrolls)
      .catch(() => setState((prev) => ({ ...prev, error: t("Erreur lors du chargement des paies") })))
      .finally(() => setLoadingPayrolls(false));
    payrollService
      .getWorktimeWeeks()
      .then(setWeeks)
      .catch((err) => setState((prev) => ({ ...prev, error: getApiErrorMessage(err, t("Impossible de charger les semaines", { ns: "modules" })) })));
  }, []);

  const selectedPayroll = payrolls.find((p) => p.pyr_code === state.selectedItem) ?? null;

  const availableItems =
    state.activationType === "Présence"
      ? weeks.filter((w) => !w.reopened).map((w) => ({ value: w.startDate, label: w.display }))
      : payrolls.map((p) => ({ value: p.pyr_code, label: p.pyr_name }));

  const canActivate = () => {
    if (state.activationType === "Paie") {
      return selectedPayroll?.pyr_status === "Finalisée";
    }
    return state.selectedItem !== "";
  };

  const canDeactivate = () => {
    if (state.activationType === "Paie") {
      return selectedPayroll?.pyr_status === "En cours";
    }
    return state.selectedItem !== "";
  };

  const reopenWeek = async () => {
    const week = weeks.find((w) => w.startDate === state.selectedItem);
    if (!week) return;
    setState((prev) => ({ ...prev, isLoading: true, message: "", error: "" }));
    try {
      await payrollService.reopenWeek(week.startDate);
      setWeeks(await payrollService.getWorktimeWeeks());
      setState((prev) => ({
        ...prev,
        isLoading: false,
        selectedItem: "",
        message: t("Les horaires de la semaine {{name}} sont de nouveau modifiables. Générez ensuite le temps de travail, puis la paie.", { ns: "modules", name: week.display }),
      }));
    } catch (err) {
      setState((prev) => ({ ...prev, isLoading: false, error: getApiErrorMessage(err, t("Erreur lors de la réactivation")) }));
    }
  };

  const handleActivate = async () => {
    if (state.activationType === "Présence") return reopenWeek();
    if (state.activationType !== "Paie" || !selectedPayroll) return;

    setState((prev) => ({ ...prev, isLoading: true, message: "", error: "" }));
    try {
      await payrollService.reactivatePayroll(selectedPayroll.pyr_code);
      const updated = await payrollService.getPayrolls();
      setPayrolls(updated);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        message: t("{{name}} a été réactivée avec succès.", {
          name: selectedPayroll.pyr_name,
        }),
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: getApiErrorMessage(err, t("Erreur lors de la réactivation")),
      }));
    }
  };

  const handleDeactivate = async () => {
    if (state.activationType !== "Paie" || !selectedPayroll) return;

    setState((prev) => ({ ...prev, isLoading: true, message: "", error: "" }));
    try {
      await payrollService.postPayroll(selectedPayroll.pyr_code);
      const updated = await payrollService.getPayrolls();
      setPayrolls(updated);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        message: t("{{name}} a été désactivée/postée avec succès.", {
          name: selectedPayroll.pyr_name,
        }),
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: getApiErrorMessage(err, t("Erreur lors de la finalisation")),
      }));
    }
  };

  const handleTypeChange = (value: string) => {
    setState((prev) => ({
      ...prev,
      activationType: value as "Aucun" | "Présence" | "Paie",
      selectedItem: "",
      message: "",
      error: "",
    }));
  };

  const handleSelectionChange = (value: string) => {
    setState((prev) => ({
      ...prev,
      selectedItem: value,
      message: "",
      error: "",
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#111827] to-[#003366] p-8 flex items-center justify-center">
      <Card className="w-full max-w-lg border-gray-300">
        <div className="p-8">
          <h1 className="text-2xl font-bold text-[#111827] mb-2">
            {t("Activation d'Horaire ou de Paie")}
          </h1>
          <p className="text-gray-600 mb-6">
            {t("Gérez l'activation et la désactivation des paies et des horaires de travail")}
          </p>

          <div className="space-y-6">
            {/* Type Selection */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#111827]">
                {t("Type à activer/désactiver")}
              </label>
              <Select
                value={state.activationType}
                onValueChange={handleTypeChange}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aucun">{t("Aucun")}</SelectItem>
                  <SelectItem value="Présence">{t("Présence")}</SelectItem>
                  <SelectItem value="Paie">{t("Paie")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Item Selection */}
            {state.activationType !== "Aucun" && (
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#111827]">
                  {t("Sélectionner")}{" "}
                  {state.activationType === "Présence"
                    ? t("un horaire")
                    : t("une paie")}
                </label>
                <Select
                  value={state.selectedItem || "none"}
                  onValueChange={(v) =>
                    handleSelectionChange(v === "none" ? "" : v)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t("Spécifier")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t("Spécifier")}</SelectItem>
                    {availableItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {state.activationType === "Présence" && weeks.every((w) => w.reopened) && (
                  <p className="text-sm text-muted-foreground">
                    {t("Aucune semaine à réactiver : seules celles de la dernière paie, tant qu'elle est en cours, peuvent l'être.", { ns: "modules" })}
                  </p>
                )}
                {state.activationType === "Paie" && loadingPayrolls && (
                  <p className="text-sm text-muted-foreground">{t("Chargement des paies...")}</p>
                )}
              </div>
            )}

            {/* Message Display */}
            {state.message && (
              <Alert className="bg-green-50 border-green-200">
                <AlertCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-700">
                  {state.message}
                </AlertDescription>
              </Alert>
            )}
            {state.error && (
              <Alert className="bg-red-50 border-red-200">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-700">
                  {state.error}
                </AlertDescription>
              </Alert>
            )}

            {/* Current Status Info */}
            {state.activationType === "Paie" && selectedPayroll && (
              <div className="p-4 bg-amber-50 rounded border border-amber-200">
                <h4 className="font-semibold text-amber-900 mb-2">
                  {t("Statut Actuel")}
                </h4>
                <div className="space-y-2 text-sm text-amber-800">
                  <p>
                    <span className="font-medium">{t("Paie:")}</span>{" "}
                    {selectedPayroll.pyr_name}
                  </p>
                  <p>
                    <span className="font-medium">{t("Code:")}</span>{" "}
                    {selectedPayroll.pyr_code}
                  </p>
                  <p>
                    <span className="font-medium">{t("Statut:")}</span>{" "}
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        selectedPayroll.pyr_status === "En cours"
                          ? "bg-amber-200 text-amber-900"
                          : "bg-green-200 text-green-900"
                      }`}
                    >
                      {selectedPayroll.pyr_status}
                    </span>
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end pt-4">
              <Button
                onClick={() => navigate(-1)}
                variant="outline"
                className="text-[#111827]"
              >
                {t("Ignore")}
              </Button>
              <Button
                onClick={handleActivate}
                disabled={!canActivate() || state.isLoading}
                className={`${canActivate() ? "bg-green-600 hover:bg-green-700" : "bg-gray-400"} text-white`}
              >
                {state.isLoading && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {t("Active")}
              </Button>
              <Button
                onClick={handleDeactivate}
                disabled={
                  !canDeactivate() ||
                  state.isLoading ||
                  state.activationType !== "Paie"
                }
                className={`${canDeactivate() ? "bg-red-600 hover:bg-red-700" : "bg-gray-400"} text-white`}
              >
                {state.isLoading && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {t("Désactive")}
              </Button>
            </div>
          </div>

          {/* Information Section */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h4 className="font-semibold text-[#111827] mb-3">{t("Information")}</h4>
            <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
              <li>
                <strong>{t("Présence:")}</strong>{" "}
                {t("Réactive les horaires d'une semaine de la dernière paie pour les modifier", { ns: "modules" })}
              </li>
              <li>
                <strong>{t("Paie:")}</strong>{" "}
                {t('Bascule le statut entre "En cours" et "Finalisée"')}
              </li>
              <li>{t("L'activation rendra les données modifiables")}</li>
              <li>{t("La désactivation finalisera et verrouillera les données")}</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
