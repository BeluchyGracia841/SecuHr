import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Printer, ArrowLeft, Download } from "lucide-react"
import type { Payroll } from "@/types/payroll"
import { payrollService } from "@/service/payroll-service"

export default function PayrollPrintPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [payroll, setPayroll] = useState<Payroll | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    payrollService
      .getPayrollByCode(id)
      .then((data) => {
        if (!data) {
          setError("Paie non trouvée")
        } else {
          setPayroll(data)
        }
      })
      .catch(() => setError("Erreur lors du chargement de la paie"))
      .finally(() => setLoading(false))
  }, [id])

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = () => {
    alert("Le téléchargement PDF n'est pas encore disponible (fonctionnalité à venir côté serveur).")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8 flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Chargement...</p>
      </div>
    )
  }

  if (error || !payroll) {
    return (
      <div className="min-h-screen bg-gray-100 p-8 flex items-center justify-center">
        <p className="text-sm text-red-500">{error ?? "Paie non trouvée"}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Toolbar */}
        <div className="flex gap-2 mb-6 print:hidden">
          <Button onClick={() => navigate(-1)} variant="outline" className="text-[#111827]">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
          <Button onClick={handlePrint} className="bg-[#ff6600] hover:bg-[#e55a00] text-white">
            <Printer className="w-4 h-4 mr-2" />
            Imprimer
          </Button>
          <Button onClick={handleDownloadPDF} variant="outline" className="text-[#111827]">
            <Download className="w-4 h-4 mr-2" />
            PDF
          </Button>
        </div>

        {/* Print Content */}
        <div className="bg-white p-12 print:p-0">
          {/* Header */}
          <div className="text-center mb-8 pb-6 border-b-2 border-[#111827]">
            <h1 className="text-3xl font-bold text-[#111827]">FEUILLE DE PAIE</h1>
            <p className="text-gray-600 mt-2">{payroll.pyr_name}</p>
          </div>

          {/* Information Section */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-[#111827] mb-3">Information de Paie</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Code:</span> {payroll.pyr_code}
                </p>
                <p>
                  <span className="font-medium">Date:</span>{" "}
                  {new Date(payroll.pyr_date).toLocaleDateString("fr-FR")}
                </p>
                <p>
                  <span className="font-medium">Statut:</span>{" "}
                  <span className="font-semibold">{payroll.pyr_status}</span>
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-[#111827] mb-3">Période</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Du:</span>{" "}
                  {new Date(payroll.pyr_startdate).toLocaleDateString("fr-FR")}
                </p>
                <p>
                  <span className="font-medium">Au:</span>{" "}
                  {new Date(payroll.pyr_endate).toLocaleDateString("fr-FR")}
                </p>
              </div>
            </div>
          </div>

          {/* Summary Table */}
          <div className="mb-8">
            <h3 className="font-semibold text-[#111827] mb-4">Résumé Paie</h3>
            <table className="w-full border-collapse">
              <tbody>
                <tr className="bg-gray-100 border-t-2 border-b-2 border-[#111827]">
                  <td className="p-3 font-semibold text-[#111827]">Salaire Brut Total</td>
                  <td className="p-3 text-right font-bold">
                    {payroll.pyr_tgsalary.toLocaleString("fr-FR")} €
                  </td>
                </tr>
                <tr className="border-b border-gray-300">
                  <td className="p-3">Autres Revenus</td>
                  <td className="p-3 text-right">
                    {payroll.other_tearnings.toLocaleString("fr-FR")} €
                  </td>
                </tr>
                <tr className="border-b border-gray-300">
                  <td className="p-3">Prélèvements</td>
                  <td className="p-3 text-right">
                    -{payroll.pyr_twithdraw.toLocaleString("fr-FR")} €
                  </td>
                </tr>
                <tr className="bg-green-50 border-t-2 border-b-2 border-green-600">
                  <td className="p-3 font-semibold text-green-900">Salaire Net Total</td>
                  <td className="p-3 text-right font-bold text-green-900">
                    {payroll.pyr_tnsalary.toLocaleString("fr-FR")} €
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="mt-12 pt-6 border-t border-gray-300 text-sm text-gray-600 text-center">
            <p>Ce document a été généré automatiquement par le système de gestion de paie.</p>
            <p className="mt-2">
              Généré le {new Date().toLocaleDateString("fr-FR")} à{" "}
              {new Date().toLocaleTimeString("fr-FR")}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
