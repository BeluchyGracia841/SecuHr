"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, Plus, Eye, Edit3 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { getDoctors, type Doctor } from "@/service/medecin-service"
import { IfCanOpen } from "@/lib/allowed"

export default function DoctorListPage() {
  const navigate = useNavigate()
  const { t } = useTranslation(["hrPeople", "common"])

  const generateCSV = (doctors: Doctor[]): string => {
    const headers = [t("Code"), t("Employé"), t("Médecin"), t("Téléphone")]
    const rows = doctors.map((d) => [String(d.docCode), d.empCode, d.docName, d.docPhone])
    return [headers, ...rows].map((r) => r.join(",")).join("\n")
  }

  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    getDoctors()
      .then(setDoctors)
      .catch(() => setError(t("Erreur lors du chargement des médecins")))
      .finally(() => setLoading(false))
  }, [])

  const filteredDoctors = useMemo(() => {
    if (!searchTerm.trim()) return doctors
    const term = searchTerm.toLowerCase()
    return doctors.filter(
      (d) =>
        d.docName.toLowerCase().includes(term) ||
        d.docPhone.toLowerCase().includes(term) ||
        d.empCode.toLowerCase().includes(term),
    )
  }, [doctors, searchTerm])

  const csvBlob = useMemo(() => {
    const csv = generateCSV(filteredDoctors)
    return new Blob([csv], { type: "text/csv" })
  }, [filteredDoctors])

  const downloadCSV = useCallback(() => {
    const url = window.URL.createObjectURL(csvBlob)
    const a = document.createElement("a")
    a.href = url
    a.download = "medecins.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }, [csvBlob])

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow border p-6">
          <div className="flex justify-between mb-6">
            <h1 className="text-2xl font-bold text-[#111827]">{t("Médecins de Famille")}</h1>

            <div className="flex gap-2">
              <Button onClick={downloadCSV} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                {t("Téléchargement")}
              </Button>

              <IfCanOpen path="/hr/medecins/new">
                <Button onClick={() => navigate("/hr/medecins/new")} className="bg-[#ff6600]">
                  <Plus className="w-4 h-4 mr-2" />
                  {t("Nouveau")}
                </Button>
              </IfCanOpen>

              <Button variant="outline" onClick={() => navigate(-1)}>
                {t("Sortie")}
              </Button>
            </div>
          </div>

          <div className="mb-6">
            <Input
              placeholder={t("Rechercher un médecin, un téléphone ou un code employé...")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="text-center py-8">{t("Chargement...")}</div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">{error}</div>
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-8 text-gray-500">{t("Aucun médecin trouvé")}</div>
          ) : (
            <Table>
              <TableHeader className="bg-[#111827]">
                <TableRow>
                  <TableHead className="text-white">{t("Médecin")}</TableHead>
                  <TableHead className="text-white">{t("Employé")}</TableHead>
                  <TableHead className="text-white">{t("Téléphone")}</TableHead>
                  <TableHead className="text-white">{t("Adresse")}</TableHead>
                  <TableHead className="text-white text-right">{t("Actions")}</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredDoctors.map((doc) => (
                  <TableRow key={doc.docCode}>
                    <TableCell>{doc.docName}</TableCell>
                    <TableCell>{doc.empCode}</TableCell>
                    <TableCell>{doc.docPhone}</TableCell>
                    <TableCell>{doc.address?.completeAddress ?? "-"}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => navigate(`/hr/medecins/${doc.docCode}`)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <IfCanOpen path="/hr/medecins/modify">
                        <Button size="sm" variant="ghost" onClick={() => navigate(`/hr/medecins/modify/${doc.docCode}`)}>
                          <Edit3 className="w-4 h-4" />
                        </Button>
                      </IfCanOpen>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className="mt-4 text-sm text-gray-600">{t("{{count}} médecin(s) trouvé(s)", { count: filteredDoctors.length })}</div>
        </div>
      </div>
    </div>
  )
}
