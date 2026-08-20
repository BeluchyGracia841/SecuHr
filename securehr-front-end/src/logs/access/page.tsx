"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Loader2, Search, UserCog } from "lucide-react"
import { systemSettingsService, type AuditLog } from "@/service/system-settings-service"
import { useTranslation } from "react-i18next"

// Journal d'accès (connexions/déconnexions) - réutilise l'infrastructure
// d'audit du backend (SystemSettingsController), filtrée sur category=access.
export default function AccessLogPage() {
  const { t } = useTranslation(["communication", "common"])
  const navigate = useNavigate()
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await systemSettingsService.getAuditLogs({ category: "access", limit: 500 })
      setLogs(data)
    } catch (err) {
      console.error("Access log load error:", err)
      setError(t("Impossible de charger le journal d'accès."))
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = logs.filter(
    (log) =>
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.performedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.ipAddress.toLowerCase().includes(searchTerm.toLowerCase()),
  )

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
            <UserCog className="w-7 h-7" />
            {t("Journal d'Accès")}
          </h1>
          <p className="text-gray-600 mt-1">{t("Connexions, échecs d'authentification et déconnexions")}</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder={t("Utilisateur, action, adresse IP...")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline" onClick={loadLogs}>
              {t("Rafraîchir")}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("Événements ({{count}})", { count: filteredLogs.length })}</CardTitle>
          <CardDescription>{t("Historique des tentatives de connexion et déconnexion")}</CardDescription>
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
              <p>{t("Aucun événement d'accès enregistré")}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("Horodatage")}</TableHead>
                    <TableHead>{t("Action")}</TableHead>
                    <TableHead>{t("Utilisateur")}</TableHead>
                    <TableHead>{t("Adresse IP")}</TableHead>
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
                      <TableCell className="text-sm font-mono">{log.ipAddress}</TableCell>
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
