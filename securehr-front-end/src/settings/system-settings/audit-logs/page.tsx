"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Loader2, Download, Search, AlertCircle } from "lucide-react"
import { systemSettingsService, type AuditLog } from "@/service/system-settings-service"
import { useTranslation } from "react-i18next"

const CATEGORIES = [
  { value: "all", label: "Toutes les catégories" },
  { value: "settings", label: "Paramètres" },
  { value: "user", label: "Utilisateurs" },
  { value: "data", label: "Données" },
  { value: "security", label: "Sécurité" },
  { value: "system", label: "Système" },
]

const STATUSES = [
  { value: "all", label: "Tous les statuts" },
  { value: "success", label: "Succès" },
  { value: "failed", label: "Échec" },
]

export default function AuditLogsPage() {
  const { t } = useTranslation(["systemSettings", "common"])
  const navigate = useNavigate()
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")

  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = async () => {
    try {
      setLoading(true)
      setError(null)
      const auditLogs = await systemSettingsService.getAuditLogs({
        category: selectedCategory !== "all" ? selectedCategory : undefined,
        limit: 1000,
      })
      setLogs(auditLogs)
    } catch (err) {
      setError(t("Erreur lors du chargement des journaux d'audit"))
      console.error("Audit logs load error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async () => {
    try {
      setExporting(true)
      setError(null)
      const blob = await systemSettingsService.exportAuditLogs()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `audit-logs-${new Date().toISOString().split("T")[0]}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(t("Erreur lors de l'export des journaux d'audit"))
      console.error("Export error:", err)
    } finally {
      setExporting(false)
    }
  }

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.performedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = selectedCategory === "all" || log.category === selectedCategory
    const matchesStatus = selectedStatus === "all" || log.status === selectedStatus

    return matchesSearch && matchesCategory && matchesStatus
  })

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      settings: "bg-amber-100 text-amber-800",
      user: "bg-purple-100 text-purple-800",
      data: "bg-green-100 text-green-800",
      security: "bg-red-100 text-red-800",
      system: "bg-gray-100 text-gray-800",
    }
    return colors[category] || "bg-gray-100 text-gray-800"
  }

  const getStatusBadge = (status: string) => {
    return status === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
  }

  const getCategoryLabel = (category: string) => {
    const label = CATEGORIES.find((c) => c.value === category)?.label
    return label ? t(label) : category
  }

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
            <h1 className="text-3xl font-bold text-gray-900">{t("Journaux d'Audit")}</h1>
            <p className="text-gray-600 mt-1">{t("Suivi de toutes les actions du système")}</p>
          </div>
        </div>
        <Button
          onClick={handleExport}
          disabled={exporting}
        >
          {exporting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          <Download className="w-4 h-4 mr-2" />
          {t("Exporter")}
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

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>{t("Filtrer les Journaux")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">{t("Rechercher")}</Label>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="search"
                  placeholder={t("Action, utilisateur, détails...")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="category">{t("Catégorie")}</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger id="category" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {t(cat.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="status">{t("Statut")}</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger id="status" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((stat) => (
                    <SelectItem key={stat.value} value={stat.value}>
                      {t(stat.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={loadLogs}
                className="w-full"
              >
                {t("Rafraîchir")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t("Journaux")} ({filteredLogs.length})</CardTitle>
          <CardDescription>{t("Résultats de la recherche et du filtrage")}</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>{t("Aucun journal correspondant aux critères")}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("Timestamp")}</TableHead>
                    <TableHead>{t("Action")}</TableHead>
                    <TableHead>{t("Utilisateur")}</TableHead>
                    <TableHead>{t("Catégorie")}</TableHead>
                    <TableHead>{t("Détails")}</TableHead>
                    <TableHead>IP</TableHead>
                    <TableHead>{t("Statut")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-sm whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </TableCell>
                      <TableCell className="font-semibold">{log.action}</TableCell>
                      <TableCell className="text-sm">{log.performedBy}</TableCell>
                      <TableCell>
                        <Badge className={getCategoryBadge(log.category)}>
                          {getCategoryLabel(log.category)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600 max-w-xs truncate">
                        {log.details}
                      </TableCell>
                      <TableCell className="text-sm font-mono">{log.ipAddress}</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(log.status)}>
                          {log.status === "success" ? t("Succès") : t("Échec")}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info */}
      <Card className="border-amber-200 bg-amber-50">
        <CardHeader>
          <CardTitle className="text-amber-900">{t("À Propos des Journaux d'Audit")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-amber-800">
          <p>{t("• Les journaux d'audit enregistrent toutes les actions importantes du système")}</p>
          <p>{t("• Conservez les journaux pour des raisons de conformité et de sécurité")}</p>
          <p>{t("• Consultez régulièrement les journaux pour détecter les activités suspectes")}</p>
          <p>{t("• Les journaux sont conservés selon la politique de rétention du système")}</p>
        </CardContent>
      </Card>
    </div>
  )
}
