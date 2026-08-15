import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import type { StatusSummary } from "@/types/inventory";
import { statusSummaryService } from "@/service/inventory-service";

export default function StatusSummaryDetailsPage() {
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

  const loadStatusSummary = async (statusId: string) => {
    try {
      setIsLoading(true);
      setLoadError(null);
      const data = await statusSummaryService.getStatusSummary(
        Number(statusId),
      );
      setStatusSummary(data);
    } catch (error) {
      console.error("Error loading status summary:", error);
      setLoadError("Erreur lors du chargement du statut");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Détails du statut</h1>
        <p className="text-gray-600 max-w-2xl">
          Affichez les données de mise à jour de statut pour l'entrée
          sélectionnée dans le journal.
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
          <div className="grid gap-4 text-sm text-slate-700">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Identifiant de statut
              </p>
              <p className="font-medium">{statusSummary.ss_code}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Date
              </p>
              <p className="font-medium">
                {statusSummary.ss_date
                  ? new Date(statusSummary.ss_date).toLocaleDateString("fr-FR")
                  : "-"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                État actuel
              </p>
              <p className="font-medium">{statusSummary.ss_current_state}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Catégorie
              </p>
              <p className="font-medium">{statusSummary.ss_category}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Description
              </p>
              <p className="font-medium">
                {statusSummary.ss_description || "-"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Quantité
              </p>
              <p className="font-medium">{statusSummary.ss_qty}</p>
            </div>
          </div>
        ) : null}
      </Card>

      <div className="flex gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>
          Retour
        </Button>
        <Button asChild>
          <a href="/inventory/status-sum/list">Retour au log des statuts</a>
        </Button>
      </div>
    </div>
  );
}
