"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { ArrowLeft, Loader2, Search, Activity } from "lucide-react"
import { systemSettingsService, type AuditLog } from "@/service/system-settings-service"
import { useTranslation } from "react-i18next"

// Journal système (tout sauf les accès, qui ont leur propre page) - réutilise
// l'infrastructure d'audit du backend (SystemSettingsController).
const CATEGORIES = [
  { value: "all", label: "Toutes les catégories" },
  { value: "settings", label: "Paramètres" },
  { value: "user", label: "Utilisateurs" },
  { value: "data", label: "Données" },
  { value: "security", label: "Sécurité" },
  { value: "system", label: "Système" },
]

export default function SystemLogPage() {
  const { t } = useTranslation(["communication", "common"])
  const navigate = useNavigate()
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")

  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await systemSettingsService.getAuditLogs({ limit: 1000 })
      setLogs(data.filter((log) => log.category !== "access"))
    } catch (err) {
      console.error("System log load error:", err)
      setError(t("Impossible de charger le journal système."))
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.performedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || log.category === selectedCategory
    return matchesSearch && matchesCategory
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

  const getCategoryLabel = (category: string) =>
    t(CATEGORIES.find((c) => c.value === category)?.label || category)

  const getStatusBadge = (status: string) =>
    status === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Activity className="w-7 h-7" />
            {t("Journal Système")}
          </h1>
          <p className="text-gray-600 mt-1">{t("Sauvegardes, maintenance, configuration et sécurité")}</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder={t("Action, utilisateur, détails...")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("Événements ({{count}})", { count: filteredLogs.length })}</CardTitle>
          <CardDescription>{t("Historique des actions système")}</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-600">{error}</div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>{t("Aucun événement système enregistré")}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("Horodatage")}</TableHead>
                    <TableHead>{t("Action")}</TableHead>
                    <TableHead>{t("Utilisateur")}</TableHead>
                    <TableHead>{t("Catégorie")}</TableHead>
                    <TableHead>{t("Détails", { ns: "common" })}</TableHead>
                    <TableHead>{t("Statut", { ns: "common" })}</TableHead>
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
                      <TableCell>
                        <Badge className={getStatusBadge(log.status)}>
                          {log.status === "success" ? t("Succès", { ns: "common" }) : t("Échec", { ns: "common" })}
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
    </div>
  )
}
