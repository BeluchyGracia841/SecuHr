"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AlertCircle, ArrowLeft, Loader2, Save } from "lucide-react"
import {
  APP_PARAMETERS,
  DEDUCT_BEARERS,
  DEDUCT_TYPES,
  createDeductible,
} from "@/service/deductible-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function NewDeductionPage() {
  const { t } = useTranslation(["settings", "common"])
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    deductName: "",
    deductAbrev: "",
    deductType: "Légale",
    deductBearer: "Employé",
    appParameter: "Un seul à la fois",
    deductComment: "",
  })

  const handleSave = async () => {
    if (!form.deductName.trim()) {
      setError(t("Le nom est requis"))
      return
    }
    if (!form.deductAbrev.trim()) {
      setError(t("L'abréviation est requise"))
      return
    }
    setError("")
    setSaving(true)
    try {
      const created = await createDeductible({
        deductName: form.deductName.trim(),
        deductAbrev: form.deductAbrev.trim(),
        deductType: form.deductType,
        deductBearer: form.deductBearer,
        appParameter: form.appParameter,
        deductComment: form.deductComment.trim() || undefined,
      })
      // On enchaîne sur les formules : une déduction sans formule ne retient rien.
      navigate(`/settings/deductions/modify/${created.deductCode}`)
    } catch (err) {
      setError(getApiErrorMessage(err, t("Erreur lors de la création de la déduction")))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8 max-w-3xl">
        <Button variant="ghost" onClick={() => navigate("/settings/deductions/list")} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t("Retour", { ns: "common" })}
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#111827]">
              {t("Créer une Nouvelle Déduction")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert className="bg-amber-50 border-amber-200">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-700">
                {t(
                  "Les tranches se définissent à l'étape suivante. Tant qu'aucune formule n'est ajoutée, la déduction ne retient rien.",
                )}
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t("Nom *")}</Label>
                <Input
                  id="name"
                  value={form.deductName}
                  maxLength={20}
                  onChange={(e) => setForm({ ...form, deductName: e.target.value })}
                  placeholder={t("Ex: ONA")}
                />
                <p className="text-xs text-gray-500">{form.deductName.length}/20</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="abrev">{t("Abréviation *")}</Label>
                <Input
                  id="abrev"
                  value={form.deductAbrev}
                  maxLength={8}
                  onChange={(e) => setForm({ ...form, deductAbrev: e.target.value })}
                  placeholder={t("Ex: ONA")}
                />
                <p className="text-xs text-gray-500">{form.deductAbrev.length}/8</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("Type *")}</Label>
                <Select
                  value={form.deductType}
                  onValueChange={(value) => setForm({ ...form, deductType: value })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DEDUCT_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>{t(type)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("À la charge de *")}</Label>
                <Select
                  value={form.deductBearer}
                  onValueChange={(value) => setForm({ ...form, deductBearer: value })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DEDUCT_BEARERS.map((bearer) => (
                      <SelectItem key={bearer} value={bearer}>{t(bearer)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500">
                  {t("Seule une déduction à la charge de l'employé est retenue sur sa paie.")}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t("Application des formules *")}</Label>
              <Select
                value={form.appParameter}
                onValueChange={(value) => setForm({ ...form, appParameter: value })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {APP_PARAMETERS.map((param) => (
                    <SelectItem key={param} value={param}>{t(param)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                {form.appParameter === "Un seul à la fois"
                  ? t("Barème par tranches : la première formule qui couvre le salaire s'applique, seule.")
                  : t("Toutes les formules qui couvrent le salaire s'additionnent.")}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="comment">{t("Commentaire")}</Label>
              <Textarea
                id="comment"
                value={form.deductComment}
                maxLength={80}
                onChange={(e) => setForm({ ...form, deductComment: e.target.value })}
              />
              <p className="text-xs text-gray-500">{form.deductComment.length}/80</p>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => navigate("/settings/deductions/list")}>
                {t("Annuler", { ns: "common" })}
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
              >
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                {t("Sauvegarder", { ns: "common" })}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
