import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function StatusSummaryDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Détails du statut</h1>
        <p className="text-gray-600 max-w-2xl">
          Affichez les données de mise à jour de statut pour l'entrée sélectionnée dans le journal.
        </p>
      </div>

      <Card className="p-6 max-w-3xl">
        <div className="grid gap-4 text-sm text-slate-700">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-slate-500">Identifiant de statut</p>
            <p className="font-medium">{id}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-slate-500">État actuel</p>
            <p className="font-medium">Chargement des détails...</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-slate-500">Catégorie</p>
            <p className="font-medium">A définir</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-slate-500">Quantité</p>
            <p className="font-medium">0</p>
          </div>
        </div>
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
  )
}
