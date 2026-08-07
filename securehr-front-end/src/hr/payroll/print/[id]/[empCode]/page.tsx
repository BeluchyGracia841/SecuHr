import { useParams, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Printer, ArrowLeft, Download } from "lucide-react"
import type { EmployeePayroll } from "@/types/payroll"

const MOCK_EMPLOYEE_PAYROLL: EmployeePayroll = {
  pry_code: "2026.04.01",
  emp_code: "EMP001",
  empyr_name: "Paie Avril 2026",
  emp_id: "ID001",
  empyr_gsalary: 3000,
  empyr_othearnings: 500,
  empyr_backlog: 0,
  empyr_allwithdraws: 800,
  empyr_nsalary: 2700,
  empyr_tovertime: 300,
  empyr_tbenefit: 200,
  empyr_tdeductible: 600,
  empyr_tsloan: 200,
  empyr_tsanc: 0,
}

export default function EmployeePayrollSlipPrintPage() {
  const navigate = useNavigate()
  const { id, empCode } = useParams<{ id: string; empCode: string }>()

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = () => {
    alert("Téléchargement en PDF simulé pour: " + empCode)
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
            <h1 className="text-3xl font-bold text-[#001f3f]">FICHE DE PAIE</h1>
            <p className="text-gray-600 mt-2">{MOCK_EMPLOYEE_PAYROLL.empyr_name}</p>
          </div>

          {/* Employee Information */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-[#001f3f] mb-3">Employé</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Code:</span> {MOCK_EMPLOYEE_PAYROLL.emp_code}
                </p>
                <p>
                  <span className="font-medium">ID:</span> {MOCK_EMPLOYEE_PAYROLL.emp_id}
                </p>
                <p>
                  <span className="font-medium">Paie:</span> {MOCK_EMPLOYEE_PAYROLL.pry_code}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-[#001f3f] mb-3">Information Paie</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Nom Paie:</span> {MOCK_EMPLOYEE_PAYROLL.empyr_name}
                </p>
                <p>
                  <span className="font-medium">Période:</span> Avril 2026
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Salary Information */}
          <div className="mb-8">
            <h3 className="font-semibold text-[#001f3f] mb-4">Détail du Salaire</h3>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#f0f0f0] border-b-2 border-[#001f3f]">
                  <th className="p-3 text-left font-semibold text-[#001f3f]">Rubrique</th>
                  <th className="p-3 text-right font-semibold text-[#001f3f]">Montant</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-300 bg-gray-50">
                  <td className="p-3 font-medium">Salaire Brut</td>
                  <td className="p-3 text-right font-bold">
                    {MOCK_EMPLOYEE_PAYROLL.empyr_gsalary.toLocaleString("fr-FR")} €
                  </td>
                </tr>
                <tr className="border-b border-gray-300">
                  <td className="p-3">Heures Supplémentaires</td>
                  <td className="p-3 text-right">
                    {MOCK_EMPLOYEE_PAYROLL.empyr_tovertime?.toLocaleString("fr-FR") || 0} €
                  </td>
                </tr>
                <tr className="border-b border-gray-300">
                  <td className="p-3">Bénéfices</td>
                  <td className="p-3 text-right">
                    {MOCK_EMPLOYEE_PAYROLL.empyr_tbenefit?.toLocaleString("fr-FR") || 0} €
                  </td>
                </tr>

                <tr className="bg-blue-50 border-t-2 border-b border-blue-200">
                  <td className="p-3 font-medium text-blue-900">Autres Revenus Total</td>
                  <td className="p-3 text-right font-bold text-blue-900">
                    {MOCK_EMPLOYEE_PAYROLL.empyr_othearnings.toLocaleString("fr-FR")} €
                  </td>
                </tr>

                <tr className="border-b border-gray-300 mt-4">
                  <td className="p-3">Déductibles/Taxes</td>
                  <td className="p-3 text-right">
                    -{MOCK_EMPLOYEE_PAYROLL.empyr_tdeductible?.toLocaleString("fr-FR") || 0} €
                  </td>
                </tr>
                <tr className="border-b border-gray-300">
                  <td className="p-3">Remboursement Prêts</td>
                  <td className="p-3 text-right">
                    -{MOCK_EMPLOYEE_PAYROLL.empyr_tsloan?.toLocaleString("fr-FR") || 0} €
                  </td>
                </tr>
                <tr className="border-b border-gray-300">
                  <td className="p-3">Sanctions</td>
                  <td className="p-3 text-right">
                    -{MOCK_EMPLOYEE_PAYROLL.empyr_tsanc?.toLocaleString("fr-FR") || 0} €
                  </td>
                </tr>

                <tr className="bg-red-50 border-t-2 border-b border-red-200">
                  <td className="p-3 font-medium text-red-900">Total Prélèvements</td>
                  <td className="p-3 text-right font-bold text-red-900">
                    -{MOCK_EMPLOYEE_PAYROLL.empyr_allwithdraws.toLocaleString("fr-FR")} €
                  </td>
                </tr>

                {MOCK_EMPLOYEE_PAYROLL.empyr_backlog > 0 && (
                  <tr className="border-b border-gray-300">
                    <td className="p-3">Arriérés Payés</td>
                    <td className="p-3 text-right">
                      {MOCK_EMPLOYEE_PAYROLL.empyr_backlog.toLocaleString("fr-FR")} €
                    </td>
                  </tr>
                )}

                <tr className="bg-green-50 border-t-2 border-b-2 border-green-600">
                  <td className="p-3 font-bold text-green-900">SALAIRE NET À PAYER</td>
                  <td className="p-3 text-right font-bold text-lg text-green-900">
                    {MOCK_EMPLOYEE_PAYROLL.empyr_nsalary.toLocaleString("fr-FR")} €
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 bg-blue-50 rounded border border-blue-200">
              <p className="text-sm text-blue-600">Salaire Brut</p>
              <p className="text-2xl font-bold text-blue-900">
                {MOCK_EMPLOYEE_PAYROLL.empyr_gsalary.toLocaleString("fr-FR")} €
              </p>
            </div>
            <div className="p-4 bg-red-50 rounded border border-red-200">
              <p className="text-sm text-red-600">Prélèvements</p>
              <p className="text-2xl font-bold text-red-900">
                {MOCK_EMPLOYEE_PAYROLL.empyr_allwithdraws.toLocaleString("fr-FR")} €
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded border border-green-200">
              <p className="text-sm text-green-600">Salaire Net</p>
              <p className="text-2xl font-bold text-green-900">
                {MOCK_EMPLOYEE_PAYROLL.empyr_nsalary.toLocaleString("fr-FR")} €
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-12 pt-6 border-t border-gray-300 text-sm text-gray-600 text-center">
            <p>Ce document a été généré automatiquement par le système de gestion de paie.</p>
            <p className="mt-2">
              Généré le {new Date().toLocaleDateString("fr-FR")} à{" "}
              {new Date().toLocaleTimeString("fr-FR")}
            </p>
            <p className="mt-4 text-gray-500">
              Veuillez conserver ce document à titre justificatif.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
