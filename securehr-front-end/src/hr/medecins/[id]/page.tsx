"use client"

import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { getDoctorById, type Doctor } from "@/service/medecin-service"

export default function DoctorDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    getDoctorById(Number(id))
      .then(setDoctor)
      .catch(() => setError("Médecin introuvable"))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <div className="min-h-screen p-8">Chargement...</div>
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-[#001f3f] mb-6">Détails du Médecin</h1>
            <p className="text-sm text-gray-600 mb-6">{error ?? "Médecin introuvable"}</p>
            <Button onClick={() => navigate(-1)} variant="outline" className="text-[#001f3f] border-[#001f3f] bg-transparent">
              Sortie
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
              <h1 className="text-2xl font-bold text-[#001f3f]">Détails du Médecin</h1>
              <p className="text-sm text-gray-600">Consulter les informations enregistrées pour ce médecin.</p>
            </div>
            <Button onClick={() => navigate(-1)} variant="outline" className="text-[#001f3f] border-[#001f3f] bg-transparent">
              Sortie
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Médecin</p>
              <p className="text-base font-semibold text-[#001f3f]">{doctor.docName}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Code Employé</p>
              <p className="text-base font-semibold text-[#001f3f]">{doctor.empCode}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Téléphone</p>
              <p className="text-base font-semibold text-[#001f3f]">{doctor.docPhone}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Adresse</p>
              <p className="text-base font-semibold text-[#001f3f]">{doctor.address?.completeAddress ?? "-"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
