import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import type { StatusSummary } from "@/types/inventory";
import { statusSummaryService } from "@/service/inventory-service";

export default function StatusSummaryDetailsPage() {
  const { t } = useTranslation(["inventory", "common"]);
  const { id } = useParams();
  const navigate = useNavigate();

  const [statusSummary, setStatusSummary] = useState<StatusSummary | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadStatusSummary(id);
    }
  }, [id]);

  const loadStatusSummary = async (ssCode: string) => {
    try {
      setIsLoading(true);
      setLoadError(null);
      const data = await statusSummaryService.getStatusSummary(Number(ssCode));
      setStatusSummary(data);
    } catch (error) {
      console.error("Error loading status summary:", error);
      setLoadError(t("Erreur lors du chargement du statut"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">{t("Détails du statut")}</h1>
        <p className="text-gray-600 max-w-2xl">
          {t("Visualisez les informations du résumé de statut sélectionné.")}
        </p>
      </div>

      <Card className="p-6 max-w-3xl">
        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : loadError ? (
          <div className="text-red-600">{loadError}</div>
        ) : statusSummary ? (
          <div className="grid gap-4 text-sm text-slate-700 md:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {t("Code")}
              </p>
              <p className="font-medium">{statusSummary.ss_code}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {t("Date")}
              </p>
              <p className="font-medium">
                {statusSummary.ss_date
                  ? new Date(statusSummary.ss_date).toLocaleDateString("fr-FR")
                  : "-"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {t("Catégorie")}
              </p>
              <p className="font-medium">{statusSummary.ss_category}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {t("Etat actuel")}
              </p>
              <p className="font-medium">{statusSummary.ss_current_state}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {t("Description")}
              </p>
              <p className="font-medium">{statusSummary.ss_description || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {t("Quantité")}
              </p>
              <p className="font-medium">{statusSummary.ss_qty}</p>
            </div>
          </div>
        ) : null}
      </Card>

      <div className="flex gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>
          {t("Retour")}
        </Button>
        <Button asChild>
          <a href="/inventory/status-sum/list">{t("Retour au log des statuts")}</a>
        </Button>
      </div>
    </div>
  );
}
