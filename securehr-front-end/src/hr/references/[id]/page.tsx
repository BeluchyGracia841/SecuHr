"use client"

import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { getReferenceById, type Reference } from "@/service/reference-service"

export default function ReferenceDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation(["hrPeople", "common"])
  const [loaded, setLoaded] = useState(false)
  const [reference, setReference] = useState<Reference | null>(null)

  useEffect(() => {
    if (!id) return
    getReferenceById(id)
      .then(setReference)
      .catch(() => setReference(null))
      .finally(() => setLoaded(true))
  }, [id])

  if (!loaded) return <div className="min-h-screen p-8">{t("Chargement...")}</div>

  if (!reference) {
    return (
      <div className="min-h-screen p-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-[#111827] mb-4">{t("Référent non trouvé")}</h1>
          <p className="text-sm text-gray-600 mb-6">{t("Aucun référent externe n’a été trouvé avec cet identifiant.")}</p>
          <Button onClick={() => navigate(-1)} variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
            {t("Retour")}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-[#111827] mb-4">{t("Détails du Référent")}</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-600">{t("Référent")}</p>
              <p className="text-lg font-medium">{reference.referent}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600">{t("Fonction")}</p>
              <p className="text-lg font-medium">{reference.role}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600">{t("Employeur")}</p>
              <p className="text-lg font-medium">{reference.employer}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600">{t("Téléphone")}</p>
              <p className="text-lg font-medium">{reference.phone}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600">{t("Email")}</p>
              <p className="text-lg font-medium">{reference.email}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600">{t("Adresse")}</p>
              <p className="text-lg font-medium">{reference.address}</p>
            </div>
            {typeof reference.referenceCount === "number" && (
              <div className="md:col-span-2">
                <p className="text-sm font-semibold text-gray-600">{t("Nombre de personnes référencées")}</p>
                <p className="text-lg font-medium">{reference.referenceCount}</p>
              </div>
            )}
          </div>

          <div className="mt-6 flex gap-3">
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              className="text-[#111827] border-[#111827] bg-transparent"
            >
              {t("Sortie")}
            </Button>
            <Button
              onClick={() => navigate(`/hr/references/modify/${reference.id}`)}
              className="bg-[#ff6600] hover:bg-[#ff5500] text-white"
            >
              {t("Modifier")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
