"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Loader2, Plus, Download, Trash2, RotateCcw, CheckCircle2, AlertCircle, AlertTriangle } from "lucide-react"
import { systemSettingsService, type BackupRecord } from "@/service/system-settings-service"
import { authService } from "@/service/auth-service"
import { useTranslation } from "react-i18next"

export default function BackupRestorePage() {
  const { t } = useTranslation(["systemSettings", "common"])
  const navigate = useNavigate()
  const [backups, setBackups] = useState<BackupRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showBackupDialog, setShowBackupDialog] = useState(false)
  const [backupForm, setBackupForm] = useState({ name: "", notes: "" })
  const [restoreTarget, setRestoreTarget] = useState<BackupRecord | null>(null)
  const canManage = authService.getCurrentUser()?.userRole === "super_admin"

  useEffect(() => {
    loadBackups()
  }, [])

  const loadBackups = async () => {
    try {
      setLoading(true)
      const backupList = await systemSettingsService.getBackups()
      setBackups(backupList)
      setError(null)
    } catch (err) {
      setError(t("Erreur lors du chargement des sauvegardes"))
      console.error("Backups load error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateBackup = async () => {
    if (!backupForm.name.trim()) {
      setError(t("Veuillez entrer un nom pour la sauvegarde"))
      return
    }

    try {
      setSaving(true)
      setError(null)
      const newBackup = await systemSettingsService.createBackup(backupForm.name, backupForm.notes)
      setBackups([newBackup, ...backups])
      setShowBackupDialog(false)
      setBackupForm({ name: "", notes: "" })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(t("Erreur lors de la création de la sauvegarde"))
      console.error("Create backup error:", err)
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmRestore = async () => {
    if (!restoreTarget) return

    try {
      setSaving(true)
      setError(null)
      await systemSettingsService.restoreBackup(restoreTarget.id)
      setRestoreTarget(null)
      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        loadBackups()
      }, 3000)
    } catch (err) {
      setError(t("Erreur lors de la restauration de la sauvegarde"))
      console.error("Restore backup error:", err)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteBackup = async (backupId: number) => {
    if (!window.confirm(t("Êtes-vous sûr de vouloir supprimer cette sauvegarde? Cette action est irréversible."))) {
      return
    }

    try {
      setSaving(true)
      setError(null)
      await systemSettingsService.deleteBackup(backupId)
      setBackups(backups.filter((backup) => backup.id !== backupId))
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(t("Erreur lors de la suppression de la sauvegarde"))
      console.error("Delete backup error:", err)
    } finally {
      setSaving(false)
    }
  }

  const handleDownloadBackup = async (backupId: number, backupName: string) => {
    try {
      setSaving(true)
      setError(null)
      const blob = await systemSettingsService.downloadBackup(backupId)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${backupName}-${new Date().toISOString().split("T")[0]}.zip`
      a.click()
      URL.revokeObjectURL(url)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2000)
    } catch (err) {
      setError(t("Erreur lors du téléchargement de la sauvegarde"))
      console.error("Download backup error:", err)
    } finally {
      setSaving(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800">{t("Complétée")}</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">{t("En attente")}</Badge>
      case "running":
        return <Badge className="bg-amber-100 text-amber-800">{t("En cours")}</Badge>
      case "failed":
        return <Badge className="bg-red-100 text-red-800">{t("Échec")}</Badge>
      default:
        return <Badge>{status}</Badge>
    }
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
            <h1 className="text-3xl font-bold text-gray-900">{t("Sauvegarde et Restauration")}</h1>
            <p className="text-gray-600 mt-1">{t("Gérer les sauvegardes du système")}</p>
          </div>
        </div>
        <Dialog open={showBackupDialog} onOpenChange={setShowBackupDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              {t("Nouvelle Sauvegarde")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("Créer une Sauvegarde")}</DialogTitle>
              <DialogDescription>
                {t("Entrez les détails de la sauvegarde")}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="backup-name">{t("Nom de la Sauvegarde")}</Label>
                <Input
                  id="backup-name"
                  value={backupForm.name}
                  onChange={(e) => setBackupForm({ ...backupForm, name: e.target.value })}
                  placeholder={t("Ex: Sauvegarde Juin 2024")}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="backup-notes">{t("Notes (optionnel)")}</Label>
                <Textarea
                  id="backup-notes"
                  value={backupForm.notes}
                  onChange={(e) => setBackupForm({ ...backupForm, notes: e.target.value })}
                  placeholder={t("Ex: Sauvegarde avant mise à jour majeure")}
                  className="mt-2"
                />
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowBackupDialog(false)}
                >
                  {t("Annuler")}
                </Button>
                <Button
                  onClick={handleCreateBackup}
                  disabled={saving}
                >
                  {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {t("Sauvegarder")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Messages */}
      {success && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <span className="text-green-800">{t("Opération réussie")}</span>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-red-800">{error}</span>
          </CardContent>
        </Card>
      )}

      {/* Backup Info Card */}
      <Card className="border-amber-200 bg-amber-50">
        <CardHeader>
          <CardTitle className="text-amber-900">{t("Bonnes Pratiques")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-amber-800">
          <p>{t("• Effectuez des sauvegardes régulières du système")}</p>
          <p>{t("• Conservez les sauvegardes de la sauvegarde en lieu sûr")}</p>
          <p>{t("• Testez régulièrement la restauration des sauvegardes")}</p>
          <p>{t("• Documentez le motif de chaque sauvegarde manuelle")}</p>
        </CardContent>
      </Card>

      {/* Backups List */}
      <Card>
        <CardHeader>
          <CardTitle>{t("Sauvegardes Disponibles")}</CardTitle>
          <CardDescription>{t("Liste de toutes les sauvegardes du système")}</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : backups.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>{t("Aucune sauvegarde disponible")}</p>
              <Button
                variant="link"
                onClick={() => setShowBackupDialog(true)}
                className="mt-2"
              >
                {t("Créer votre première sauvegarde")}
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("Nom")}</TableHead>
                    <TableHead>{t("Type")}</TableHead>
                    <TableHead>{t("Taille")}</TableHead>
                    <TableHead>{t("Date de Création")}</TableHead>
                    <TableHead>{t("Créée par")}</TableHead>
                    <TableHead>{t("Statut")}</TableHead>
                    <TableHead>{t("Notes")}</TableHead>
                    <TableHead>{t("Actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {backups.map((backup) => (
                    <TableRow key={backup.id}>
                      <TableCell className="font-semibold">{backup.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {backup.type === "manual" ? t("Manuelle") : t("Automatique")}
                        </Badge>
                      </TableCell>
                      <TableCell>{backup.size}</TableCell>
                      <TableCell className="text-sm">
                        {new Date(backup.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-sm">{backup.createdBy}</TableCell>
                      <TableCell>{getStatusColor(backup.status)}</TableCell>
                      <TableCell className="text-sm text-gray-600">{backup.notes}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {backup.status === "completed" && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDownloadBackup(backup.id, backup.name)}
                                disabled={saving}
                                title={t("Télécharger")}
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                              {canManage && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setRestoreTarget(backup)}
                                  disabled={saving}
                                  title={t("Restaurer")}
                                  className="text-amber-600 hover:text-amber-700"
                                >
                                  <RotateCcw className="w-4 h-4" />
                                </Button>
                              )}
                            </>
                          )}
                          {canManage && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteBackup(backup.id)}
                              disabled={saving}
                              title={t("Supprimer")}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Restore Confirmation Dialog */}
      <Dialog open={!!restoreTarget} onOpenChange={(open) => !open && setRestoreTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-5 h-5" />
              {t("Confirmer la restauration")}
            </DialogTitle>
            <DialogDescription>
              {t("Cette action est irréversible. La restauration de la sauvegarde")}{" "}
              <strong>{restoreTarget?.name}</strong>{" "}
              {t(
                "va écraser la base de données actuelle avec les données de cette sauvegarde. Toutes les modifications effectuées depuis sa création seront définitivement perdues.",
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end pt-4">
            <Button
              variant="outline"
              onClick={() => setRestoreTarget(null)}
              disabled={saving}
            >
              {t("Annuler")}
            </Button>
            <Button
              onClick={handleConfirmRestore}
              disabled={saving}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {t("Oui, restaurer et écraser les données actuelles")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
