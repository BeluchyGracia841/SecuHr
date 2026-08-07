"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Loader2, CheckCircle2, AlertCircle } from "lucide-react"
import { systemSettingsService, type SystemConfig } from "@/service/system-settings-service"

const TIMEZONES = [
  { value: "UTC", label: "UTC" },
  { value: "America/New_York", label: "America/New_York" },
  { value: "America/Toronto", label: "America/Toronto (Canada)" },
  { value: "America/Vancouver", label: "America/Vancouver (Canada)" },
  { value: "Europe/Paris", label: "Europe/Paris" },
  { value: "Europe/London", label: "Europe/London" },
]

const DATE_FORMATS = [
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
]

export default function SystemConfigPage() {
  const navigate = useNavigate()
  const [config, setConfig] = useState<SystemConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadConfig()
  }, [])

  const loadConfig = async () => {
    try {
      setLoading(true)
      const data = await systemSettingsService.getSystemConfig()
      setConfig(data)
      setError(null)
    } catch (err) {
      setError("Erreur lors du chargement de la configuration")
      console.error("Config load error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: unknown) => {
    if (!config) return

    setConfig((prev) => {
      if (!prev) return null

      if (field.includes(".")) {
        const [parent, child] = field.split(".")
        return {
          ...prev,
          [parent]: {
            ...(prev as any)[parent],
            [child]: value,
          },
        }
      }

      return {
        ...prev,
        [field]: value,
      }
    })
  }

  const handleSave = async () => {
    if (!config) return

    try {
      setSaving(true)
      setError(null)
      await systemSettingsService.updateSystemConfig(config)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError("Erreur lors de la sauvegarde des paramètres")
      console.error("Save error:", err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
          <p>Chargement...</p>
        </div>
      </div>
    )
  }

  if (!config) {
    return <div className="text-center text-red-600">Erreur: Configuration non chargée</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/settings/system-settings/list")}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Configuration Générale</h1>
          <p className="text-gray-600 mt-1">Paramètres généraux du système</p>
        </div>
      </div>

      {/* Messages */}
      {success && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <span className="text-green-800">Configuration sauvegardée avec succès</span>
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

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Informations Générales</CardTitle>
          <CardDescription>Paramètres de base du système</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="org-name">Nom de l'Organisation</Label>
            <Input
              id="org-name"
              value={config.organizationName}
              onChange={(e) => handleInputChange("organizationName", e.target.value)}
              placeholder="SecureHR Inc."
              className="mt-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="language">Langue Système</Label>
              <Select
                value={config.systemLanguage}
                onValueChange={(value) => handleInputChange("systemLanguage", value)}
              >
                <SelectTrigger id="language" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fr">Français</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="timezone">Fuseau Horaire</Label>
              <Select
                value={config.timezone}
                onValueChange={(value) => handleInputChange("timezone", value)}
              >
                <SelectTrigger id="timezone" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIMEZONES.map((tz) => (
                    <SelectItem key={tz.value} value={tz.value}>
                      {tz.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date-format">Format de Date</Label>
              <Select
                value={config.dateFormat}
                onValueChange={(value) => handleInputChange("dateFormat", value)}
              >
                <SelectTrigger id="date-format" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DATE_FORMATS.map((fmt) => (
                    <SelectItem key={fmt.value} value={fmt.value}>
                      {fmt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="currency">Symbole Devise</Label>
              <Input
                id="currency"
                value={config.currencySymbol}
                onChange={(e) => handleInputChange("currencySymbol", e.target.value)}
                placeholder="$"
                className="mt-2"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Session Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Paramètres de Session</CardTitle>
          <CardDescription>Configuration des sessions utilisateur</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="session-timeout">Délai d'Inactivité (minutes)</Label>
              <Input
                id="session-timeout"
                type="number"
                value={config.sessionTimeout}
                onChange={(e) => handleInputChange("sessionTimeout", parseInt(e.target.value))}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="max-attempts">Tentatives de Connexion Max</Label>
              <Input
                id="max-attempts"
                type="number"
                value={config.maxLoginAttempts}
                onChange={(e) => handleInputChange("maxLoginAttempts", parseInt(e.target.value))}
                className="mt-2"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Password Policy */}
      <Card>
        <CardHeader>
          <CardTitle>Politique de Mot de Passe</CardTitle>
          <CardDescription>Configuration de sécurité des mots de passe</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="pwd-min-length">Longueur Minimale</Label>
              <Input
                id="pwd-min-length"
                type="number"
                value={config.passwordPolicy.minLength}
                onChange={(e) => handleInputChange("passwordPolicy.minLength", parseInt(e.target.value))}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="pwd-expiry">Expiration (jours)</Label>
              <Input
                id="pwd-expiry"
                type="number"
                value={config.passwordPolicy.expiryDays}
                onChange={(e) => handleInputChange("passwordPolicy.expiryDays", parseInt(e.target.value))}
                className="mt-2"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="require-uppercase"
                checked={config.passwordPolicy.requireUppercase}
                onCheckedChange={(checked) => handleInputChange("passwordPolicy.requireUppercase", checked)}
              />
              <Label htmlFor="require-uppercase" className="cursor-pointer">
                Exiger des caractères majuscules
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="require-numbers"
                checked={config.passwordPolicy.requireNumbers}
                onCheckedChange={(checked) => handleInputChange("passwordPolicy.requireNumbers", checked)}
              />
              <Label htmlFor="require-numbers" className="cursor-pointer">
                Exiger des chiffres
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="require-special"
                checked={config.passwordPolicy.requireSpecialChars}
                onCheckedChange={(checked) => handleInputChange("passwordPolicy.requireSpecialChars", checked)}
              />
              <Label htmlFor="require-special" className="cursor-pointer">
                Exiger des caractères spéciaux
              </Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Backup Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Paramètres de Sauvegarde</CardTitle>
          <CardDescription>Configuration des sauvegardes automatiques</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="auto-backup"
              checked={config.autoBackupEnabled}
              onCheckedChange={(checked) => handleInputChange("autoBackupEnabled", checked)}
            />
            <Label htmlFor="auto-backup" className="cursor-pointer">
              Activer les sauvegardes automatiques
            </Label>
          </div>

          {config.autoBackupEnabled && (
            <div>
              <Label htmlFor="backup-interval">Intervalle de Sauvegarde (jours)</Label>
              <Input
                id="backup-interval"
                type="number"
                value={config.autoBackupInterval}
                onChange={(e) => handleInputChange("autoBackupInterval", parseInt(e.target.value))}
                className="mt-2"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Maintenance Mode */}
      <Card>
        <CardHeader>
          <CardTitle>Mode Maintenance</CardTitle>
          <CardDescription>Désactiver l'accès des utilisateurs pour maintenance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="maintenance-mode"
              checked={config.maintenanceMode}
              onCheckedChange={(checked) => handleInputChange("maintenanceMode", checked)}
            />
            <Label htmlFor="maintenance-mode" className="cursor-pointer">
              Activer le mode maintenance
            </Label>
          </div>

          {config.maintenanceMode && (
            <div>
              <Label htmlFor="maintenance-msg">Message de Maintenance</Label>
              <Textarea
                id="maintenance-msg"
                value={config.maintenanceMessage}
                onChange={(e) => handleInputChange("maintenanceMessage", e.target.value)}
                placeholder="Le système est actuellement en maintenance..."
                className="mt-2"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* System Info */}
      <Card>
        <CardHeader>
          <CardTitle>Informations Système</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Version:</span>
            <span className="font-semibold">{config.version}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Dernière mise à jour:</span>
            <span className="font-semibold">{new Date(config.lastUpdated).toLocaleString()}</span>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-3 justify-end">
        <Button
          variant="outline"
          onClick={() => navigate("/settings/system-settings/list")}
        >
          Annuler
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving}
        >
          {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Sauvegarder les paramètres
        </Button>
      </div>
    </div>
  )
}
