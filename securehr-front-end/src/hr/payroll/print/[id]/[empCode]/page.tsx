import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Printer, ArrowLeft, Download } from "lucide-react"
import type { EmployeePayroll, PayrollLine } from "@/types/payroll"
import { payrollService } from "@/service/payroll-service"

const EARNINGS: PayrollLine["kind"][] = ["HeureSup", "Bénéfice"]

function DetailRow({ line, sign }: { line: PayrollLine; sign: "" | "-" }) {
  return (
    <tr className="border-b border-gray-200 text-sm text-gray-700">
      <td className="py-2 pl-8 pr-3">{line.label}{line.quantity ? ` (${line.quantity.toLocaleString("fr-FR")} h)` : ""}</td>
      <td className="py-2 pr-3 text-right">{sign}{line.amount.toLocaleString("fr-FR")}</td>
    </tr>
  )
}

export default function EmployeePayrollSlipPrintPage() {
  const navigate = useNavigate()
  const { id, empCode } = useParams<{ id: string; empCode: string }>()
  const [employeePayroll, setEmployeePayroll] = useState<EmployeePayroll | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id || !empCode) return
    payrollService
      .getEmployeePayroll(id, empCode)
      .then((data) => {
        if (!data) {
          setError("Fiche de paie non trouvée")
        } else {
          setEmployeePayroll(data)
        }
      })
      .catch(() => setError("Erreur lors du chargement de la fiche de paie"))
      .finally(() => setLoading(false))
  }, [id, empCode])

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

  if (error || !employeePayroll) {
    return (
      <div className="min-h-screen bg-gray-100 p-8 flex items-center justify-center">
        <p className="text-sm text-red-500">{error ?? "Fiche de paie non trouvée"}</p>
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
            <h1 className="text-3xl font-bold text-[#111827]">FICHE DE PAIE</h1>
            <p className="text-gray-600 mt-2">{employeePayroll.empyr_name}</p>
          </div>

          {/* Employee Information */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-[#111827] mb-3">Employé</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Code:</span> {employeePayroll.emp_code}
                </p>
                <p>
                  <span className="font-medium">ID:</span> {employeePayroll.emp_id}
                </p>
                <p>
                  <span className="font-medium">Paie:</span> {employeePayroll.pry_code}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-[#111827] mb-3">Information Paie</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Nom Paie:</span> {employeePayroll.empyr_name}
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Salary Information */}
          <div className="mb-8">
            <h3 className="font-semibold text-[#111827] mb-4">Détail du Salaire</h3>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#f0f0f0] border-b-2 border-[#111827]">
                  <th className="p-3 text-left font-semibold text-[#111827]">Rubrique</th>
                  <th className="p-3 text-right font-semibold text-[#111827]">Montant</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-300 bg-gray-50">
                  <td className="p-3 font-medium">Salaire Brut</td>
                  <td className="p-3 text-right font-bold">
                    {employeePayroll.empyr_gsalary.toLocaleString("fr-FR")}
                  </td>
                </tr>

                {(employeePayroll.lines ?? []).filter((l) => EARNINGS.includes(l.kind)).map((line) => (
                  <DetailRow key={`${line.kind}-${line.reference}`} line={line} sign="" />
                ))}

                <tr className="bg-amber-50 border-t-2 border-b border-amber-200">
                  <td className="p-3 font-medium text-amber-900">Autres Revenus</td>
                  <td className="p-3 text-right font-bold text-amber-900">
                    {employeePayroll.empyr_othearnings.toLocaleString("fr-FR")}
                  </td>
                </tr>

                {(employeePayroll.lines ?? []).filter((l) => !EARNINGS.includes(l.kind)).map((line) => (
                  <DetailRow key={`${line.kind}-${line.reference}`} line={line} sign="-" />
                ))}

                <tr className="bg-red-50 border-t-2 border-b border-red-200">
                  <td className="p-3 font-medium text-red-900">Total Prélèvements</td>
                  <td className="p-3 text-right font-bold text-red-900">
                    -{employeePayroll.empyr_allwithdraws.toLocaleString("fr-FR")}
                  </td>
                </tr>

                {employeePayroll.empyr_backlog > 0 && (
                  <tr className="border-b border-gray-300">
                    <td className="p-3">Arriérés Payés</td>
                    <td className="p-3 text-right">
                      {employeePayroll.empyr_backlog.toLocaleString("fr-FR")}
                    </td>
                  </tr>
                )}

                <tr className="bg-green-50 border-t-2 border-b-2 border-green-600">
                  <td className="p-3 font-bold text-green-900">SALAIRE NET À PAYER</td>
                  <td className="p-3 text-right font-bold text-lg text-green-900">
                    {employeePayroll.empyr_nsalary.toLocaleString("fr-FR")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 bg-amber-50 rounded border border-amber-200">
              <p className="text-sm text-amber-600">Salaire Brut</p>
              <p className="text-2xl font-bold text-amber-900">
                {employeePayroll.empyr_gsalary.toLocaleString("fr-FR")}
              </p>
            </div>
            <div className="p-4 bg-red-50 rounded border border-red-200">
              <p className="text-sm text-red-600">Prélèvements</p>
              <p className="text-2xl font-bold text-red-900">
                {employeePayroll.empyr_allwithdraws.toLocaleString("fr-FR")}
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded border border-green-200">
              <p className="text-sm text-green-600">Salaire Net</p>
              <p className="text-2xl font-bold text-green-900">
                {employeePayroll.empyr_nsalary.toLocaleString("fr-FR")}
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
