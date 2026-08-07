import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function StockOutDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Détails de la sortie</h1>
        <p className="text-gray-600 max-w-2xl">
          Visualisez les informations de la sortie de stock sélectionnée. Les données détaillées seront chargées à partir de la référence sélectionnée.
        </p>
      </div>

      <Card className="p-6 max-w-3xl">
        <div className="grid gap-4 text-sm text-slate-700">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-slate-500">Référence de sortie</p>
            <p className="font-medium">{id}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-slate-500">Statut</p>
            <p className="font-medium">Chargement des détails...</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-slate-500">Catégorie</p>
            <p className="font-medium">Équipement</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-slate-500">Description</p>
            <p className="font-medium">Exemple de sortie de stock</p>
          </div>
        </div>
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
  )
}
