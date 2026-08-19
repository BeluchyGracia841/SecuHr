import { Link } from "react-router-dom"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BarChart3, FileText, FolderOpen } from "lucide-react"

const reportLinks = [
  { label: "Rapport des stockages", href: "/inventory/stock-in/list" },
  { label: "Rapport des sorties", href: "/inventory/stock-out/list" },
  { label: "Rapport des statuts", href: "/inventory/status-sum/list" },
  { label: "Rapport des assignations", href: "/inventory/stock-assigned/list" },
]

export default function InventoryReportPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Rapports d'Inventaire</h1>
        <p className="text-gray-600 max-w-2xl">
          Consultez les rapports et exportez les données d'inventaire pour audit, contrôle ou suivi opérationnel.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3 text-amber-600">
            <BarChart3 className="h-6 w-6" />
            <h2 className="font-semibold text-lg">Résumé</h2>
          </div>
          <p className="text-sm text-gray-600">Les rapports résument les entrées, sorties et assignations de matériel.</p>
        </Card>
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3 text-green-600">
            <FolderOpen className="h-6 w-6" />
            <h2 className="font-semibold text-lg">Accès rapide</h2>
          </div>
          <p className="text-sm text-gray-600">Ouvrez les listes existantes pour filtrer et exporter des données.</p>
        </Card>
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3 text-amber-600">
            <FileText className="h-6 w-6" />
            <h2 className="font-semibold text-lg">Export</h2>
          </div>
          <p className="text-sm text-gray-600">Exportez les résultats vers CSV ou PDF depuis les listes de stock.</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reportLinks.map((item) => (
          <Link key={item.href} to={item.href}>
            <Button variant="outline" className="w-full justify-start">
              {item.label}
            </Button>
          </Link>
        ))}
      </div>
    </div>
  )
}
