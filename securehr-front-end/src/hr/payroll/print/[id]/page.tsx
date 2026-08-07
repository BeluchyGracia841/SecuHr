import { useParams, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Printer, ArrowLeft, Download } from "lucide-react"
import type { Payroll } from "@/types/payroll"

const MOCK_PAYROLL: Payroll = {
  pyr_code: "2026.04.01",
  pyr_date: "2026-04-01",
  pyr_name: "Paie Avril 2026",
  pyr_startdate: "2026-04-01",
  pyr_endate: "2026-04-30",
  pyr_status: "Finalisée",
  pyr_tgsalary: 125000,
  other_tearnings: 8500,
  pyr_twithdraw: 28750,
  pyr_tnsalary: 104750,
}

export default function PayrollPrintPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = () => {
    alert("Téléchargement en PDF simulé pour: " + MOCK_PAYROLL.pyr_name)
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Toolbar */}
        <div className="flex gap-2 mb-6 print:hidden">
          <Button onClick={() => navigate(-1)} variant="outline" className="text-[#001f3f]">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
          <Button onClick={handlePrint} className="bg-[#ff6600] hover:bg-[#e55a00] text-white">
            <Printer className="w-4 h-4 mr-2" />
            Imprimer
          </Button>
          <Button onClick={handleDownloadPDF} variant="outline" className="text-[#001f3f]">
            <Download className="w-4 h-4 mr-2" />
            PDF
          </Button>
        </div>

        {/* Print Content */}
        <div className="bg-white p-12 print:p-0">
          {/* Header */}
          <div className="text-center mb-8 pb-6 border-b-2 border-[#001f3f]">
            <h1 className="text-3xl font-bold text-[#001f3f]">FEUILLE DE PAIE</h1>
            <p className="text-gray-600 mt-2">{MOCK_PAYROLL.pyr_name}</p>
          </div>

          {/* Information Section */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-[#001f3f] mb-3">Information de Paie</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Code:</span> {MOCK_PAYROLL.pyr_code}
                </p>
                <p>
                  <span className="font-medium">Date:</span>{" "}
                  {new Date(MOCK_PAYROLL.pyr_date).toLocaleDateString("fr-FR")}
                </p>
                <p>
                  <span className="font-medium">Statut:</span>{" "}
                  <span className="font-semibold">{MOCK_PAYROLL.pyr_status}</span>
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-[#001f3f] mb-3">Période</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Du:</span>{" "}
                  {new Date(MOCK_PAYROLL.pyr_startdate).toLocaleDateString("fr-FR")}
                </p>
                <p>
                  <span className="font-medium">Au:</span>{" "}
                  {new Date(MOCK_PAYROLL.pyr_endate).toLocaleDateString("fr-FR")}
                </p>
              </div>
            </div>
          </div>

          {/* Summary Table */}
          <div className="mb-8">
            <h3 className="font-semibold text-[#001f3f] mb-4">Résumé Paie</h3>
            <table className="w-full border-collapse">
              <tbody>
                <tr className="bg-gray-100 border-t-2 border-b-2 border-[#001f3f]">
                  <td className="p-3 font-semibold text-[#001f3f]">Salaire Brut Total</td>
                  <td className="p-3 text-right font-bold">
                    {MOCK_PAYROLL.pyr_tgsalary.toLocaleString("fr-FR")} €
                  </td>
                </tr>
                <tr className="border-b border-gray-300">
                  <td className="p-3">Autres Revenus</td>
                  <td className="p-3 text-right">
                    {MOCK_PAYROLL.other_tearnings.toLocaleString("fr-FR")} €
                  </td>
                </tr>
                <tr className="border-b border-gray-300">
                  <td className="p-3">Prélèvements</td>
                  <td className="p-3 text-right">
                    -{MOCK_PAYROLL.pyr_twithdraw.toLocaleString("fr-FR")} €
                  </td>
                </tr>
                <tr className="bg-green-50 border-t-2 border-b-2 border-green-600">
                  <td className="p-3 font-semibold text-green-900">Salaire Net Total</td>
                  <td className="p-3 text-right font-bold text-green-900">
                    {MOCK_PAYROLL.pyr_tnsalary.toLocaleString("fr-FR")} €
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
