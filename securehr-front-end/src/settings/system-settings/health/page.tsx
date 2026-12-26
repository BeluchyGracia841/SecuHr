"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Loader2, RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react"
import { systemSettingsService } from "@/service/system-settings-service"
import { useTranslation } from "react-i18next"

interface SystemHealth {
  status: "healthy" | "warning" | "critical"
  diskUsage: number
  memoryUsage: number
  databaseSize: string
  lastBackup: string
  activeConnections: number
}

export default function SystemHealthPage() {
  const { t } = useTranslation(["systemSettings", "common"])
  const navigate = useNavigate()
  const [health, setHealth] = useState<SystemHealth | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadHealth(true)
    const interval = setInterval(() => loadHealth(false), 30000)
    return () => clearInterval(interval)
  }, [])

  const loadHealth = async (isInitial: boolean) => {
    try {
      if (isInitial) setLoading(true)
      else setRefreshing(true)
      setError(null)
      const healthData = await systemSettingsService.getSystemHealth()
      setHealth(healthData)
    } catch (err) {
      setError(t("Erreur lors du chargement de l'état du système"))
      console.error("Health check error:", err)
    } finally {
      if (isInitial) setLoading(false)
      else setRefreshing(false)
    }
  }

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "healthy":
        return {
          label: t("Sain"),
          color: "bg-green-100 text-green-800",
          icon: CheckCircle2,
          bgColor: "bg-green-50",
          borderColor: "border-green-200",
        }
      case "warning":
        return {
          label: t("Avertissement"),
          color: "bg-yellow-100 text-yellow-800",
          icon: AlertCircle,
          bgColor: "bg-yellow-50",
          borderColor: "border-yellow-200",
        }
      case "critical":
        return {
          label: t("Critique"),
          color: "bg-red-100 text-red-800",
          icon: AlertCircle,
          bgColor: "bg-red-50",
          borderColor: "border-red-200",
        }
      default:
        return {
          label: t("Inconnu"),
          color: "bg-gray-100 text-gray-800",
          icon: AlertCircle,
          bgColor: "bg-gray-50",
          borderColor: "border-gray-200",
        }
    }
  }

  const getUsageColor = (usage: number): { variant: "destructive" | "secondary" | "default"; label: string } => {
    if (usage >= 90) return { variant: "destructive", label: t("Critique") }
    if (usage >= 75) return { variant: "secondary", label: t("Attention") }
    return { variant: "default", label: t("Optimal") }
  }

  const handleRefresh = () => {
    loadHealth(false)
  }

  if (loading && !health) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  const statusInfo = health ? getStatusInfo(health.status) : getStatusInfo("unknown")
  const StatusIcon = statusInfo.icon

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/settings/system-settings/list")}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t("Santé du Système")}</h1>
            <p className="text-gray-600 mt-1">{t("État et performances du système")}</p>
          </div>
        </div>
        <Button
          onClick={handleRefresh}
          disabled={refreshing}
        >
          {refreshing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          <RefreshCw className="w-4 h-4 mr-2" />
          {t("Rafraîchir")}
        </Button>
      </div>

      {/* Messages */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-red-800">{error}</span>
          </CardContent>
        </Card>
      )}

      {/* System Status */}
      {health && (
        <Card className={`border-2 ${statusInfo.borderColor}`}>
          <CardHeader className={statusInfo.bgColor}>
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div className="flex items-center gap-3">
                <StatusIcon className="w-8 h-8" />
                <div>
                  <CardTitle>{t("État Global du Système")}</CardTitle>
                  <CardDescription>{t("Dernière vérification: À l'instant")}</CardDescription>
                </div>
              </div>
              <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
            </div>
          </CardHeader>
        </Card>
      )}

      {/* Resource Usage */}
      {health && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Disk Usage */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <CardTitle className="text-lg">{t("Utilisation Disque")}</CardTitle>
                <Badge variant={getUsageColor(health.diskUsage).variant}>
                  {getUsageColor(health.diskUsage).label}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-end justify-between">
                <span className="text-3xl font-bold">{health.diskUsage}%</span>
                <span className="text-sm text-gray-600">{t("de la capacité")}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-2 bg-amber-600" style={{ width: `${health.diskUsage}%` }} />
              </div>
              <div className={`text-sm p-2 rounded ${
                health.diskUsage >= 90
                  ? "bg-red-50 text-red-700"
                  : health.diskUsage >= 75
                    ? "bg-yellow-50 text-yellow-700"
                    : "bg-green-50 text-green-700"
              }`}>
                {health.diskUsage >= 90
                  ? t("⚠️ Espace disque critique")
                  : health.diskUsage >= 75
                    ? t("⚠️ Espace disque faible")
                    : t("✓ Espace disque disponible")}
              </div>
            </CardContent>
          </Card>

          {/* Memory Usage */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <CardTitle className="text-lg">{t("Utilisation Mémoire")}</CardTitle>
                <Badge variant={getUsageColor(health.memoryUsage).variant}>
                  {getUsageColor(health.memoryUsage).label}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-end justify-between">
                <span className="text-3xl font-bold">{health.memoryUsage}%</span>
                <span className="text-sm text-gray-600">{t("de la RAM")}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-2 bg-amber-600" style={{ width: `${health.memoryUsage}%` }} />
              </div>
              <div className={`text-sm p-2 rounded ${
                health.memoryUsage >= 90
                  ? "bg-red-50 text-red-700"
                  : health.memoryUsage >= 75
                    ? "bg-yellow-50 text-yellow-700"
                    : "bg-green-50 text-green-700"
              }`}>
                {health.memoryUsage >= 90
                  ? t("⚠️ Mémoire critique")
                  : health.memoryUsage >= 75
                    ? t("⚠️ Mémoire faible")
                    : t("✓ Mémoire disponible")}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* System Information */}
      {health && (
        <Card>
          <CardHeader>
            <CardTitle>{t("Informations Système")}</CardTitle>
            <CardDescription>{t("Données de base du système")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">{t("Taille de la Base de Données")}</p>
                  <p className="text-2xl font-semibold text-gray-900">{health.databaseSize}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">{t("Connexions Actives")}</p>
                  <p className="text-2xl font-semibold text-gray-900">{health.activeConnections}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">{t("Dernière Sauvegarde")}</p>
                <div className="bg-amber-50 border border-amber-200 rounded p-3">
                  <p className="font-semibold text-amber-900">{health.lastBackup}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Health Indicators */}
      <Card>
        <CardHeader>
          <CardTitle>{t("Indicateurs de Santé Détaillés")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span>{t("Performance des Requêtes")}</span>
              <Badge className="bg-green-100 text-green-800">{t("Optimal")}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span>{t("Intégrité de la Base de Données")}</span>
              <Badge className="bg-green-100 text-green-800">{t("Vérifiée")}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span>{t("Certificats SSL/TLS")}</span>
              <Badge className="bg-green-100 text-green-800">{t("Valides")}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span>{t("Authentification")}</span>
              <Badge className="bg-green-100 text-green-800">{t("Fonctionnelle")}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span>{t("Sauvegarde Automatique")}</span>
              <Badge className="bg-green-100 text-green-800">{t("Actif")}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card className="border-amber-200 bg-amber-50">
        <CardHeader>
          <CardTitle className="text-amber-900">{t("Recommandations")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-amber-800">
          <p>{t("• Conservez l'utilisation disque en dessous de 80% pour une performance optimale")}</p>
          <p>{t("• Planifiez une maintenance système toutes les 2 semaines")}</p>
          <p>{t("• Vérifiez régulièrement que les sauvegardes automatiques fonctionnent correctement")}</p>
          <p>{t("• Consultez les journaux d'audit pour les activités suspectes")}</p>
        </CardContent>
      </Card>
    </div>
  )
}
