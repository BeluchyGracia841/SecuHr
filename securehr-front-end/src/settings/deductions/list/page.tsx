"use client"

import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Search, MoreVertical, Plus, X, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getDeductibles, type Deductible } from "@/service/deductible-service"
import { getApiErrorMessage } from "@/lib/api-error"
import { IfCanOpen } from "@/lib/allowed"

export default function DeductionsListPage() {
  const { t } = useTranslation(["settings", "common"])
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState("")
  const [deductibles, setDeductibles] = useState<Deductible[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getDeductibles()
      .then(setDeductibles)
      .catch((err) => setError(getApiErrorMessage(err, t("Erreur lors du chargement des déductions"))))
      .finally(() => setLoading(false))
    // t is stable in react-i18next; listing it keeps the lint rule satisfied
    // without re-running the fetch.
  }, [t])

  const term = searchTerm.toLowerCase()
  const filtered = deductibles.filter(
    (d) =>
      d.deductName.toLowerCase().includes(term) ||
      d.deductAbrev.toLowerCase().includes(term) ||
      (d.deductType ?? "").toLowerCase().includes(term),
  )

  // Une déduction sans formule ne retient rien : c'est le piège à signaler.
  const withoutFormula = deductibles.filter((d) => (d.formulas?.length ?? 0) === 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <CardTitle className="text-2xl font-bold text-[#111827]">
                {t("Liste des Déductions")}
              </CardTitle>
              <div className="flex items-center space-x-2">
                <IfCanOpen path="/settings/deductions/new">
                  <Link to="/settings/deductions/new">
                    <Button className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white">
                      <Plus className="w-4 h-4 mr-2" />
                      {t("Nouveau")}
                    </Button>
                  </Link>
                </IfCanOpen>
                <Button
                  variant="outline"
                  onClick={() => navigate("/")}
                  className="text-[#111827] border-[#111827] bg-transparent"
                >
                  <X className="w-4 h-4 mr-2" />
                  {t("Sortie")}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

            <Alert className="mb-6 bg-amber-50 border-amber-200">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-700">
                {t(
                  "Chaque déduction supportée par l'employé est retenue automatiquement sur sa paie, selon ses formules. Une déduction sans formule ne retient rien.",
                )}
              </AlertDescription>
            </Alert>

            {!loading && withoutFormula.length > 0 && (
              <Alert className="mb-6 bg-red-50 border-red-200">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-700">
                  {t("{{n}} déduction(s) n'ont aucune formule et ne retiennent donc rien :", {
                    n: withoutFormula.length,
                  })}{" "}
                  {withoutFormula.map((d) => d.deductName).join(", ")}
                </AlertDescription>
              </Alert>
            )}

            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder={t("Rechercher une déduction...")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#111827] hover:bg-[#111827]">
                    <TableHead className="text-white">{t("Code")}</TableHead>
                    <TableHead className="text-white">{t("Nom")}</TableHead>
                    <TableHead className="text-white">{t("Abréviation")}</TableHead>
                    <TableHead className="text-white">{t("Type")}</TableHead>
                    <TableHead className="text-white">{t("À la charge de")}</TableHead>
                    <TableHead className="text-white">{t("Formules")}</TableHead>
                    <TableHead className="text-white text-right">{t("Action")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        {t("Chargement...")}
                      </TableCell>
                    </TableRow>
                  ) : filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        {t("Aucune déduction trouvée")}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((d) => {
                      const count = d.formulas?.length ?? 0
                      return (
                        <TableRow key={d.deductCode}>
                          <TableCell className="font-medium">{d.deductCode}</TableCell>
                          <TableCell>{d.deductName}</TableCell>
                          <TableCell>{d.deductAbrev}</TableCell>
                          <TableCell>{d.deductType}</TableCell>
                          <TableCell>
                            <Badge variant={d.deductBearer?.startsWith("Employeur") ? "secondary" : "default"}>
                              {d.deductBearer}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {count === 0 ? (
                              <span className="text-red-600">{t("aucune")}</span>
                            ) : (
                              t("{{n}} formule(s)", { n: count })
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <IfCanOpen path="/settings/deductions/new">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={() => navigate(`/settings/deductions/modify/${d.deductCode}`)}
                                  >
                                    {t("Modifier", { ns: "common" })}
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </IfCanOpen>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 text-sm text-gray-600">
              {t("Total: {{n}} déduction(s)", { n: filtered.length })}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
