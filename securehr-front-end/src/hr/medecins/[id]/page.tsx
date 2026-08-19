"use client"

import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useTranslation } from "react-i18next"
import { getDoctorById, type Doctor } from "@/service/medecin-service"

export default function DoctorDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation(["hrPeople", "common"])

  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    getDoctorById(Number(id))
      .then(setDoctor)
      .catch(() => setError(t("Médecin introuvable")))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <div className="min-h-screen p-8">{t("Chargement...")}</div>
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-[#111827] mb-6">{t("Détails du Médecin")}</h1>
            <p className="text-sm text-gray-600 mb-6">{error ?? t("Médecin introuvable")}</p>
            <Button onClick={() => navigate(-1)} variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
              {t("Sortie")}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-[#111827]">{t("Détails du Médecin")}</h1>
              <p className="text-sm text-gray-600">{t("Consulter les informations enregistrées pour ce médecin.")}</p>
            </div>
            <Button onClick={() => navigate(-1)} variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
              {t("Sortie")}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-600">{t("Médecin")}</p>
              <p className="text-base font-semibold text-[#111827]">{doctor.docName}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">{t("Code Employé")}</p>
              <p className="text-base font-semibold text-[#111827]">{doctor.empCode}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">{t("Téléphone")}</p>
              <p className="text-base font-semibold text-[#111827]">{doctor.docPhone}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">{t("Adresse")}</p>
              <p className="text-base font-semibold text-[#111827]">{doctor.address?.completeAddress ?? "-"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
