"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Settings, Key, Database, FileText, Zap, BarChart3, Shield, ChevronRight, Loader2 } from "lucide-react"
import { systemSettingsService } from "@/service/system-settings-service"
import { useTranslation } from "react-i18next"

interface SettingsCategory {
  id: string
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  path: string
  color: string
  bgColor: string
}

const SETTINGS_CATEGORIES: SettingsCategory[] = [
  {
    id: "general",
    title: "Configuration Générale",
    description: "Paramètres généraux du système, langue, fuseau horaire",
    icon: Settings,
    path: "/settings/system-settings/system-config",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
  },
  {
    id: "api-keys",
    title: "Clés API",
    description: "Gérer les clés API et les intégrations externes",
    icon: Key,
    path: "/settings/system-settings/api-keys",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  {
    id: "backup",
    title: "Sauvegarde et Restauration",
    description: "Sauvegardes automatiques et récupération de données",
    icon: Database,
    path: "/settings/system-settings/backup-restore",
    color: "text-green-600",
    bgColor: "bg-green-50",
  },
  {
    id: "audit",
    title: "Journaux d'Audit",
    description: "Suivi de toutes les actions du système et des utilisateurs",
    icon: FileText,
    path: "/settings/system-settings/audit-logs",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
  },
  {
    id: "maintenance",
    title: "Maintenance Système",
    description: "Tâches de maintenance, vérifications de santé système",
    icon: Zap,
    path: "/settings/system-settings/maintenance",
    color: "text-red-600",
    bgColor: "bg-red-50",
  },
  {
    id: "health",
    title: "Santé du Système",
    description: "État du serveur, utilisation des ressources",
    icon: BarChart3,
    path: "/settings/system-settings/health",
    color: "text-teal-600",
    bgColor: "bg-teal-50",
  },
]

interface SystemHealth {
  status: "healthy" | "warning" | "critical"
  diskUsage: number
  memoryUsage: number
  databaseSize: string
  lastBackup: string
  activeConnections: number
}

export default function SystemSettingsListPage() {
  const { t } = useTranslation(["systemSettings", "common"])
  const navigate = useNavigate()
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadSystemHealth()
  }, [])

  const loadSystemHealth = async () => {
    try {
      setLoading(true)
      const health = await systemSettingsService.getSystemHealth()
      setSystemHealth(health)
      setError(null)
    } catch (err) {
      setError(t("Erreur lors du chargement de l'état du système"))
      console.error("System health error:", err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "healthy":
        return "bg-green-100 text-green-800"
      case "warning":
        return "bg-yellow-100 text-yellow-800"
      case "critical":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "healthy":
        return t("Sain")
      case "warning":
        return t("Avertissement")
      case "critical":
        return t("Critique")
      default:
        return t("Inconnu")
    }
  }

  const handleNavigate = (path: string) => {
    navigate(path)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t("Paramètres Système")}</h1>
          <p className="mt-2 text-gray-600">{t("Gérez les paramètres et configurations du système (Super Admin uniquement)")}</p>
        </div>
        <Shield className="w-10 h-10 text-red-600" />
      </div>

      {/* System Health Alert */}
      {loading && !systemHealth && (
        <Card>
          <CardContent className="pt-6 flex items-center justify-center gap-2 text-gray-500">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>{t("Chargement de l'état du système...")}</span>
          </CardContent>
        </Card>
      )}

      {systemHealth && (
        <Card className={error ? "border-red-200" : systemHealth.status === "critical" ? "border-red-200" : "border-green-200"}>
          <CardHeader>
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertCircle className={`w-6 h-6 ${systemHealth.status === "critical" ? "text-red-600" : systemHealth.status === "warning" ? "text-yellow-600" : "text-green-600"}`} />
                <div>
                  <CardTitle>{t("État du Système")}</CardTitle>
                  <CardDescription>{t("Informations de santé générale du système")}</CardDescription>
                </div>
              </div>
              <Badge className={getStatusColor(systemHealth.status)}>{getStatusLabel(systemHealth.status)}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">{t("Utilisation disque")}</p>
                <p className="text-lg font-semibold">{systemHealth.diskUsage}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("Utilisation mémoire")}</p>
                <p className="text-lg font-semibold">{systemHealth.memoryUsage}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("Taille BD")}</p>
                <p className="text-lg font-semibold">{systemHealth.databaseSize}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("Dernière sauvegarde")}</p>
                <p className="text-lg font-semibold">{systemHealth.lastBackup}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("Connexions actives")}</p>
                <p className="text-lg font-semibold">{systemHealth.activeConnections}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error Message */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-600">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Settings Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SETTINGS_CATEGORIES.map((category) => {
          const IconComponent = category.icon
          return (
            <Card
              key={category.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => handleNavigate(category.path)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className={`p-2 rounded-lg ${category.bgColor}`}>
                    <IconComponent className={`w-6 h-6 ${category.color}`} />
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="text-lg font-semibold text-gray-900">{t(category.title)}</h3>
                <p className="mt-2 text-sm text-gray-600">{t(category.description)}</p>
                <div className="mt-4 flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleNavigate(category.path)
                    }}
                  >
                    {t("Accéder")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{t("Actions Rapides")}</CardTitle>
          <CardDescription>{t("Accès rapide aux tâches courantes")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() => navigate("/settings/system-settings/system-config")}
            >
              {t("Configuration générale")}
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/settings/system-settings/backup-restore")}
            >
              {t("Sauvegarder")}
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/settings/system-settings/audit-logs")}
            >
              {t("Voir audit logs")}
            </Button>
            <Button
              variant="outline"
              onClick={loadSystemHealth}
            >
              {t("Rafraîchir santé système")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
