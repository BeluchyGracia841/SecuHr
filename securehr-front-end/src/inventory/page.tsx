import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Card } from "@/components/ui/card"
import {
  Target,
  Zap,
  Cpu,
  Truck,
  LogIn,
  LogOut,
  Users,
  BarChart3,
  PlusCircle,
  ListChecks,
  FileText,
} from "lucide-react"

interface MenuItem {
  label: string
  description: string
  icon: React.ReactNode
  href: string
  color: string
}

const submenuItems: MenuItem[] = [
  {
    label: "Nouveau",
    description: "Créer une nouvelle opération d'inventaire",
    icon: <PlusCircle className="h-8 w-8" />,
    href: "/inventory/new",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    label: "Liste",
    description: "Consulter les listes d'inventaire",
    icon: <ListChecks className="h-8 w-8" />,
    href: "/inventory/list",
    color: "bg-amber-100 text-amber-600",
  },
  {
    label: "Rapport",
    description: "Accéder aux rapports et exports",
    icon: <FileText className="h-8 w-8" />,
    href: "/inventory/report",
    color: "bg-purple-100 text-purple-600",
  },
]

const menuItems: MenuItem[] = [
  {
    label: "Armes à Feu",
    description: "Gérer les armes et leurs références",
    icon: <Target className="h-8 w-8" />,
    href: "/inventory/weapons/list",
    color: "bg-red-100 text-red-600",
  },
  {
    label: "Munitions",
    description: "Gérer les types de munitions",
    icon: <Zap className="h-8 w-8" />,
    href: "/inventory/ammunition/list",
    color: "bg-orange-100 text-orange-600",
  },
  {
    label: "Équipements",
    description: "Gérer les équipements et appareils",
    icon: <Cpu className="h-8 w-8" />,
    href: "/inventory/equipment/list",
    color: "bg-amber-100 text-amber-600",
  },
  {
    label: "Véhicules",
    description: "Gérer la flotte de véhicules",
    icon: <Truck className="h-8 w-8" />,
    href: "/inventory/vehicles/list",
    color: "bg-purple-100 text-purple-600",
  },
  {
    label: "Entrées de Stock",
    description: "Enregistrer les arrivages",
    icon: <LogIn className="h-8 w-8" />,
    href: "/inventory/stock-in/list",
    color: "bg-green-100 text-green-600",
  },
  {
    label: "Assignations",
    description: "Assigner des articles aux agents",
    icon: <Users className="h-8 w-8" />,
    href: "/inventory/stock-assigned/list",
    color: "bg-amber-100 text-amber-600",
  },
  {
    label: "Sorties de Stock",
    description: "Enregistrer les sorties",
    icon: <LogOut className="h-8 w-8" />,
    href: "/inventory/stock-out/list",
    color: "bg-pink-100 text-pink-600",
  },
]

export default function InventoryDashboard() {
  const { t } = useTranslation(["inventory", "common"])
  return (
    <div className="space-y-8 p-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold">{t("Gestion de l'Inventaire")}</h1>
        <p className="text-gray-600 text-lg">
          {t("Gérez facilement les armes, équipements, véhicules et matériels de l'agence")}
        </p>
      </div>

      {/* Sous-menus Inventory */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {submenuItems.map((item) => (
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

      <div className="border-t border-slate-200" />

      {/* Menu Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.map((item) => (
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

      {/* Quick Stats */}
      <Card className="p-6 bg-gradient-to-r from-amber-50 to-amber-50">
        <div className="flex items-center gap-4">
          <BarChart3 className="h-12 w-12 text-amber-600" />
          <div>
            <h3 className="font-bold text-lg">{t("Tableau de Bord")}</h3>
            <p className="text-gray-600">
              {t("Consultez les statistiques détaillées d'inventaire et les rapports")}
            </p>
          </div>
        </div>
      </Card>

      {/* Instructions */}
      <Card className="p-6 bg-amber-50 border-l-4 border-amber-400">
        <h3 className="font-bold mb-3">{t("Instructions de Gestion")}</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>✓ {t("Créez d'abord les références d'articles (armes, équipements, véhicules)")}</li>
          <li>✓ {t("Enregistrez les entrées de stock lors de la réception d'articles")}</li>
          <li>✓ {t("Assignez les articles aux employés ou postes d'affectation")}</li>
          <li>✓ {t("Enregistrez les sorties lors du retrait d'articles du stock")}</li>
          <li>✓ {t("Consultez les rapports pour les audits d'inventaire")}</li>
        </ul>
      </Card>
    </div>
  )
}
