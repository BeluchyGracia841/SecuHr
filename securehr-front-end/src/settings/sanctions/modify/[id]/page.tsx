"use client"
import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getSanctionById, updateSanction } from "@/service/sanction-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function ModifySanctionPage() {
  const { t } = useTranslation(["settings", "common"]);
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const sancCode = id as string
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    sancName: "",
    sancDescrip: "",
    sancValue: 0,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  useEffect(() => {
    if (!sancCode) return
    getSanctionById(sancCode)
      .then((sanction) =>
        setFormData({
          sancName: sanction.sancName,
          sancDescrip: sanction.sancDescrip,
          sancValue: sanction.sancValue,
        }),
      )
      .catch((err) => setApiError(getApiErrorMessage(err, t("Erreur lors du chargement de la sanction"))))
      .finally(() => setLoading(false))
  }, [sancCode])

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleModify = () => {
    setIsEditing(true)
  }

  const handleSave = async () => {
    setSaving(true)
    setApiError(null)
    try {
      await updateSanction(sancCode, formData)
      setIsEditing(false)
      navigate("/settings/sanctions/list")
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la mise à jour de la sanction")))
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => {
    navigate("/settings/sanctions/list")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#111827]">
              {t("Modifier la Sanction")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {apiError && <p className="text-sm text-red-500">{apiError}</p>}
            {loading ? (
              <p className="text-sm text-muted-foreground">{t("Chargement...")}</p>
            ) : (
            <>
            <div className="space-y-2">
              <Label htmlFor="code" className="text-[#111827] font-semibold">
                {t("Code")} <span className="text-red-500">*</span>
              </Label>
              <Input id="code" value={sancCode} disabled className="bg-gray-100" />
              <p className="text-xs text-muted-foreground">
                {t("Le code ne peut pas être modifié")}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sancName" className="text-[#111827] font-semibold">
                {t("Nom")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="sancName"
                value={formData.sancName}
                onChange={(e) => handleChange("sancName", e.target.value)}
                maxLength={40}
                disabled={!isEditing}
                className={!isEditing ? "bg-gray-100" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sancDescrip" className="text-[#111827] font-semibold">
                {t("Description")} <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="sancDescrip"
                value={formData.sancDescrip}
                onChange={(e) => handleChange("sancDescrip", e.target.value)}
                maxLength={120}
                rows={4}
                disabled={!isEditing}
                className={!isEditing ? "bg-gray-100" : ""}
              />
              {isEditing && (
                <p className="text-xs text-muted-foreground">
                  {t("{{n}}/120 caractères", { n: formData.sancDescrip.length })}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button
                variant="outline"
                onClick={handleClose}
                className="border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-white bg-transparent"
              >
                {t("Fermer")}
              </Button>
              {!isEditing ? (
                <Button
                  onClick={handleModify}
                  className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                >
                  {t("Modifier")}
                </Button>
              ) : (
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                >
                  {saving ? t("Sauvegarde...") : t("Sauvegarder")}
                </Button>
              )}
            </div>
            </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
