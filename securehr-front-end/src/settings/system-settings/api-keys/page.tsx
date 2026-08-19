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
import { ArrowLeft, Loader2, Plus, Copy, Trash2, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react"
import { systemSettingsService, type APIKey } from "@/service/system-settings-service"
import { authService } from "@/service/auth-service"
import { useTranslation } from "react-i18next"

export default function APIKeysPage() {
  const { t } = useTranslation(["systemSettings", "common"])
  const navigate = useNavigate()
  const [apiKeys, setApiKeys] = useState<APIKey[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showNewKeyDialog, setShowNewKeyDialog] = useState(false)
  const [showKey, setShowKey] = useState<number | null>(null)
  const [newKeyForm, setNewKeyForm] = useState({ name: "", description: "" })
  const canRevoke = authService.getCurrentUser()?.userRole === "super_admin"

  useEffect(() => {
    loadAPIKeys()
  }, [])

  const loadAPIKeys = async () => {
    try {
      setLoading(true)
      const keys = await systemSettingsService.getAPIKeys()
      setApiKeys(keys)
      setError(null)
    } catch (err) {
      setError(t("Erreur lors du chargement des clés API"))
      console.error("API keys load error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateKey = async () => {
    if (!newKeyForm.name.trim()) {
      setError(t("Veuillez entrer un nom pour la clé API"))
      return
    }

    try {
      setSaving(true)
      setError(null)
      const newKey = await systemSettingsService.createAPIKey(newKeyForm.name, newKeyForm.description)
      setApiKeys([...apiKeys, newKey])
      setShowNewKeyDialog(false)
      setNewKeyForm({ name: "", description: "" })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
      setShowKey(newKey.id)
    } catch (err) {
      setError(t("Erreur lors de la création de la clé API"))
      console.error("Create key error:", err)
    } finally {
      setSaving(false)
    }
  }

  const handleRevokeKey = async (keyId: number) => {
    if (!window.confirm(t("Êtes-vous sûr de vouloir révoquer cette clé API?"))) {
      return
    }

    try {
      setSaving(true)
      setError(null)
      await systemSettingsService.revokeAPIKey(keyId)
      setApiKeys(apiKeys.filter((key) => key.id !== keyId))
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(t("Erreur lors de la révocation de la clé API"))
      console.error("Revoke key error:", err)
    } finally {
      setSaving(false)
    }
  }

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key)
    setSuccess(true)
    setTimeout(() => setSuccess(false), 2000)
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
            <h1 className="text-3xl font-bold text-gray-900">{t("Clés API")}</h1>
            <p className="text-gray-600 mt-1">{t("Gérer les clés API pour les intégrations externes")}</p>
          </div>
        </div>
        <Dialog open={showNewKeyDialog} onOpenChange={setShowNewKeyDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              {t("Nouvelle Clé")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("Créer une Nouvelle Clé API")}</DialogTitle>
              <DialogDescription>
                {t("Entrez les détails de la nouvelle clé API")}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="key-name">{t("Nom de la Clé")}</Label>
                <Input
                  id="key-name"
                  value={newKeyForm.name}
                  onChange={(e) => setNewKeyForm({ ...newKeyForm, name: e.target.value })}
                  placeholder={t("Ex: Integration Paie")}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="key-description">{t("Description")}</Label>
                <Textarea
                  id="key-description"
                  value={newKeyForm.description}
                  onChange={(e) => setNewKeyForm({ ...newKeyForm, description: e.target.value })}
                  placeholder={t("Ex: Clé pour l'intégration du système de paie")}
                  className="mt-2"
                />
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowNewKeyDialog(false)}
                >
                  {t("Annuler")}
                </Button>
                <Button
                  onClick={handleCreateKey}
                  disabled={saving}
                >
                  {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {t("Créer")}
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

      {/* API Keys Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t("Clés API Actives")}</CardTitle>
          <CardDescription>{t("Liste de toutes les clés API configurées")}</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : apiKeys.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>{t("Aucune clé API créée")}</p>
              <Button
                variant="link"
                onClick={() => setShowNewKeyDialog(true)}
                className="mt-2"
              >
                {t("Créer votre première clé")}
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("Nom")}</TableHead>
                    <TableHead>{t("Clé")}</TableHead>
                    <TableHead>{t("Description")}</TableHead>
                    <TableHead>{t("Créée")}</TableHead>
                    <TableHead>{t("Dernière utilisation")}</TableHead>
                    <TableHead>{t("Statut")}</TableHead>
                    <TableHead>{t("Actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {apiKeys.map((key) => (
                    <TableRow key={key.id}>
                      <TableCell className="font-semibold">{key.name}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 font-mono text-sm">
                          {showKey === key.id ? (
                            <>
                              <span>{key.key}</span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-4 h-4"
                                onClick={() => setShowKey(null)}
                              >
                                <EyeOff className="w-4 h-4" />
                              </Button>
                            </>
                          ) : (
                            <>
                              <span>••••••••{key.key.slice(-8)}</span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-4 h-4"
                                onClick={() => setShowKey(key.id)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-4 h-4"
                            onClick={() => handleCopyKey(key.key)}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">{key.description}</TableCell>
                      <TableCell className="text-sm">
                        {new Date(key.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-sm">
                        {key.lastUsed ? new Date(key.lastUsed).toLocaleDateString() : t("Jamais")}
                      </TableCell>
                      <TableCell>
                        {key.isActive ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {t("Actif")}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            {t("Inactif")}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {canRevoke ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRevokeKey(key.id)}
                            disabled={saving}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            {t("Révoquer")}
                          </Button>
                        ) : (
                          <span className="text-xs text-gray-400">{t("Super admin requis")}</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Important Info */}
      <Card className="border-amber-200 bg-amber-50">
        <CardHeader>
          <CardTitle className="text-amber-900">{t("Important")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-amber-800">
          <p>{t("• Gardez vos clés API secrètes et sécurisées")}</p>
          <p>{t("• Révoquez les clés inutilisées")}</p>
          <p>{t("• Régénérez régulièrement vos clés pour la sécurité")}</p>
          <p>{t("• Utilisez les clés API uniquement depuis le backend, jamais depuis le client")}</p>
        </CardContent>
      </Card>
    </div>
  )
}
