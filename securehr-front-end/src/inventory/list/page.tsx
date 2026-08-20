import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Card } from "@/components/ui/card"
import { Target, Zap, Cpu, Truck, LogIn, LogOut, Users, ClipboardList } from "lucide-react"

const listLinks = [
  {
    label: "Armes à Feu",
    description: "Consulter la liste des armes enregistrées",
    icon: <Target className="h-8 w-8" />,
    href: "/inventory/weapons/list",
    color: "bg-red-100 text-red-600",
  },
  {
    label: "Munitions",
    description: "Consulter la liste des munitions enregistrées",
    icon: <Zap className="h-8 w-8" />,
    href: "/inventory/ammunition/list",
    color: "bg-orange-100 text-orange-600",
  },
  {
    label: "Équipements",
    description: "Consulter la liste des équipements enregistrés",
    icon: <Cpu className="h-8 w-8" />,
    href: "/inventory/equipment/list",
    color: "bg-amber-100 text-amber-600",
  },
  {
    label: "Véhicules",
    description: "Consulter la liste des véhicules enregistrés",
    icon: <Truck className="h-8 w-8" />,
    href: "/inventory/vehicles/list",
    color: "bg-purple-100 text-purple-600",
  },
  {
    label: "Entrées de Stock",
    description: "Consulter le journal des entrées de stock",
    icon: <LogIn className="h-8 w-8" />,
    href: "/inventory/stock-in/list",
    color: "bg-green-100 text-green-600",
  },
  {
    label: "Assignations",
    description: "Consulter le journal des assignations",
    icon: <Users className="h-8 w-8" />,
    href: "/inventory/stock-assigned/list",
    color: "bg-amber-100 text-amber-600",
  },
  {
    label: "Sorties de Stock",
    description: "Consulter le journal des sorties de stock",
    icon: <LogOut className="h-8 w-8" />,
    href: "/inventory/stock-out/list",
    color: "bg-pink-100 text-pink-600",
  },
  {
    label: "Résumé des Statuts",
    description: "Consulter le journal des mises à jour de statut",
    icon: <ClipboardList className="h-8 w-8" />,
    href: "/inventory/status-sum/list",
    color: "bg-blue-100 text-blue-600",
  },
]

export default function InventoryListPage() {
  const { t } = useTranslation(["inventory", "common"])
  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="text-3xl font-bold">{t("Listes d'Inventaire")}</h1>
        <p className="text-gray-600 max-w-2xl">
          {t("Choisissez une catégorie pour consulter, filtrer et exporter les enregistrements correspondants.")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {listLinks.map((item) => (
          <Link key={item.href} to={item.href}>
            <Card className="h-full p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="space-y-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${item.color}`}>
                  {item.icon}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{t(item.label)}</h3>
                  <p className="text-gray-600 text-sm">{t(item.description)}</p>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
