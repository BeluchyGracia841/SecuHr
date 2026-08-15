import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import type { StockOut } from "@/types/inventory";
import { stockOutService } from "@/service/inventory-service";

export default function StockOutDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [stockOut, setStockOut] = useState<StockOut | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadStockOut(id);
    }
  }, [id]);

  const loadStockOut = async (stockOutId: string) => {
    try {
      setIsLoading(true);
      setLoadError(null);
      const data = await stockOutService.getStockOut(Number(stockOutId));
      setStockOut(data);
    } catch (error) {
      console.error("Error loading stock-out:", error);
      setLoadError("Erreur lors du chargement de la sortie de stock");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Détails de la sortie</h1>
        <p className="text-gray-600 max-w-2xl">
          Visualisez les informations de la sortie de stock sélectionnée.
        </p>
      </div>

      <Card className="p-6 max-w-3xl">
        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : loadError ? (
          <div className="text-red-600">{loadError}</div>
        ) : stockOut ? (
          <div className="grid gap-4 text-sm text-slate-700 md:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Référence de sortie
              </p>
              <p className="font-medium">{stockOut.sto_code}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Date
              </p>
              <p className="font-medium">
                {stockOut.sto_date
                  ? new Date(stockOut.sto_date).toLocaleDateString("fr-FR")
                  : "-"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Catégorie
              </p>
              <p className="font-medium">{stockOut.sto_category}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                No. Série
              </p>
              <p className="font-medium">
                {stockOut.sto_serie ||
                  stockOut.wp_serie ||
                  stockOut.eq_serie ||
                  stockOut.vh_vin ||
                  stockOut.mn_code ||
                  stockOut.mat_code ||
                  "-"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Description
              </p>
              <p className="font-medium">{stockOut.sto_description || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Condition
              </p>
              <p className="font-medium">{stockOut.sto_condition || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Raison
              </p>
              <p className="font-medium">{stockOut.sto_reason || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Quantité
              </p>
              <p className="font-medium">
                {stockOut.sto_quantity ?? stockOut.sto_qty}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Bénéficiaire
              </p>
              <p className="font-medium">{stockOut.cons_type || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Nom Bénéficiaire
              </p>
              <p className="font-medium">{stockOut.cons_name || "-"}</p>
            </div>
          </div>
        ) : null}
      </Card>

      <div className="flex gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>
          Retour
        </Button>
        <Button asChild>
          <a href="/inventory/stock-out/list">Retour au log des sorties</a>
        </Button>
      </div>
    </div>
  );
}
