"use client"

import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"

interface DoctorDetail {
  id: string
  name: string
  specialty: string
  phone: string
  email: string
  address: string
  patients: string[]
}

export default function DoctorDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  const [doctor, setDoctor] = useState<DoctorDetail | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!id) return

    const stored = localStorage.getItem("employee_doctor_info")
    if (!stored) {
      setLoaded(true)
      return
    }

    const list = JSON.parse(stored) as DoctorDetail[]
    const found = list.find((item) => item.id === id)

    if (found) {
      setDoctor(found)
    }
    setLoaded(true)
  }, [id])

  if (!loaded) {
    return <div className="min-h-screen p-8">Chargement...</div>
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-[#001f3f] mb-6">Détails du Médecin</h1>
            <p className="text-sm text-gray-600 mb-6">Médecin introuvable dans la base locale.</p>
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              className="text-[#001f3f] border-[#001f3f] bg-transparent"
            >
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
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              className="text-[#001f3f] border-[#001f3f] bg-transparent"
            >
              Sortie
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Médecin</p>
              <p className="text-base font-semibold text-[#001f3f]">{doctor.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Spécialité</p>
              <p className="text-base font-semibold text-[#001f3f]">{doctor.specialty}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Téléphone</p>
              <p className="text-base font-semibold text-[#001f3f]">{doctor.phone}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Email</p>
              <p className="text-base font-semibold text-[#001f3f]">{doctor.email}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm font-medium text-gray-600">Adresse</p>
              <p className="text-base font-semibold text-[#001f3f]">{doctor.address}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm font-medium text-gray-600">Liste des patients</p>
              <ul className="list-disc list-inside text-[#001f3f]">
                {doctor.patients.length === 0 ? (
                  <li className="text-gray-600">Aucun patient enregistré</li>
                ) : (
                  doctor.patients.map((patient) => (
                    <li key={patient}>{patient}</li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
