"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical, Edit } from "lucide-react"
import { getBenefits, type Benefit } from "@/service/benefit-service"
import { IfCanOpen } from "@/lib/allowed"

export default function BenefitsListPage() {
    const { t } = useTranslation(["settings", "common"])
    const navigate = useNavigate()
    const [searchTerm, setSearchTerm] = useState("")

    const [benefits, setBenefits] = useState<Benefit[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        getBenefits()
            .then(setBenefits)
            .catch((err) => setError(err.response?.data?.message ?? t("Erreur lors du chargement des bénéfices")))
            .finally(() => setLoading(false))
    }, [])

    const filteredBenefits = benefits.filter(
        (benefit) =>
            benefit.benefitName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            benefit.benefitDescrip.toLowerCase().includes(searchTerm.toLowerCase()) ||
            benefit.benefitEligibility.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    const handleEdit = (benefitId: number) => {
            navigate(`/settings/benefits/modify/${benefitId}`)
    }

    const handleNewBenefit = () => {
        navigate("/settings/benefits/new")
    }

    const handleExit = () => {
        navigate("/")
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* <SharedHeader title="Liste des Bénéfices et Avantages" userRole="admin" /> */}

            <main className="container mx-auto px-6 py-8">
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
                        <div className="flex items-center space-x-4 flex-1">
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    type="text"
                                    placeholder={t("Rechercher un bénéfice...")}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <div className="text-sm text-muted-foreground">{t("{{n}} bénéfice(s)", { n: filteredBenefits.length })}</div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <IfCanOpen path="/settings/benefits/new">
                              <Button onClick={handleNewBenefit} className="bg-[#111827] hover:bg-[#111827]/90">
                                  {t("Nouveau")}
                              </Button>
                            </IfCanOpen>
                            <Button onClick={handleExit} variant="outline">
                                {t("Sortie")}
                            </Button>
                        </div>
                    </div>

                    {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

                    <div className="border rounded-lg">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t("Code")}</TableHead>
                                    <TableHead>{t("Nom du Bénéfice")}</TableHead>
                                    <TableHead>{t("Description")}</TableHead>
                                    <TableHead>{t("Éligibilité")}</TableHead>
                                    <TableHead className="w-[100px]">{t("Action")}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                                            {t("Chargement...")}
                                        </TableCell>
                                    </TableRow>
                                ) : filteredBenefits.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                                            {t("Aucun bénéfice trouvé")}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredBenefits.map((benefit) => (
                                        <TableRow key={benefit.benefitCode}>
                                            <TableCell className="font-medium">{benefit.benefitCode}</TableCell>
                                            <TableCell>{benefit.benefitName}</TableCell>
                                            <TableCell className="max-w-xs truncate">{benefit.benefitDescrip}</TableCell>
                                            <TableCell className="max-w-xs truncate">{benefit.benefitEligibility}</TableCell>
                                            <TableCell>
                                                <IfCanOpen path="/settings/benefits/new">
                                                  <DropdownMenu>
                                                      <DropdownMenuTrigger asChild>
                                                          <Button variant="ghost" size="sm">
                                                              <MoreVertical className="w-4 h-4" />
                                                          </Button>
                                                      </DropdownMenuTrigger>
                                                      <DropdownMenuContent align="end">
                                                          <DropdownMenuItem onClick={() => handleEdit(benefit.benefitCode)}>
                                                              <Edit className="w-4 h-4 mr-2" />
                                                              {t("Edit")}
                                                          </DropdownMenuItem>
                                                      </DropdownMenuContent>
                                                  </DropdownMenu>
                                                </IfCanOpen>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </main>
        </div>
    )
}
