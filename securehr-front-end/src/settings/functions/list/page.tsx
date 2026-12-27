"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getFunctions, type FunctionItem } from "@/service/function-service"
import { IfCanOpen } from "@/lib/allowed"

export default function FunctionListPage() {
    const { t } = useTranslation(["settings", "common"])
    const navigate = useNavigate()
    const [searchTerm, setSearchTerm] = useState("")

    const [functions, setFunctions] = useState<FunctionItem[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        getFunctions()
            .then(setFunctions)
            .catch((err) => setError(err.response?.data?.message ?? t("Erreur lors du chargement des fonctions")))
            .finally(() => setLoading(false))
    }, [])

    const filteredFunctions = functions.filter(
        (func) =>
            func.funcName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            func.funcDescrip.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    const handleEdit = (id: number) => {
        navigate(`/settings/functions/modify/${id}`)
    }

    const handleNewFunction = () => {
        navigate("/settings/functions/new")
    }

    const handleExit = () => {
        navigate("/")
    }

    return (
        <div className="min-h-screen bg-gray-50">

            <main className="container mx-auto px-6 py-8">
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
                        <div className="flex items-center space-x-4 flex-1">
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    type="text"
                                    placeholder={t("Rechercher une fonction...")}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
                            <IfCanOpen path="/settings/functions/new">
                              <Button onClick={handleNewFunction} className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white">
                                  {t("Nouveau")}
                              </Button>
                            </IfCanOpen>
                            <Button onClick={handleExit} variant="outline" className="border-[#111827] text-[#111827] bg-transparent">
                                {t("Sortie")}
                            </Button>
                        </div>
                    </div>

                    {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-[#111827] hover:bg-[#111827]">
                                    <TableHead className="text-white">{t("Code")}</TableHead>
                                    <TableHead className="text-white">{t("Nom de la Fonction")}</TableHead>
                                    <TableHead className="text-white">{t("Description")}</TableHead>
                                    <TableHead className="text-white text-right">{t("Action")}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                            {t("Chargement...")}
                                        </TableCell>
                                    </TableRow>
                                ) : filteredFunctions.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                            {t("Aucune fonction trouvée")}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredFunctions.map((func) => (
                                        <TableRow key={func.funcCode}>
                                            <TableCell className="font-medium">{func.funcCode}</TableCell>
                                            <TableCell className="font-medium">{func.funcName}</TableCell>
                                            <TableCell className="text-sm text-muted-foreground">{func.funcDescrip}</TableCell>
                                            <TableCell className="text-right">
                                                <IfCanOpen path="/settings/functions/new">
                                                  <DropdownMenu>
                                                      <DropdownMenuTrigger asChild>
                                                          <Button variant="ghost" size="sm">
                                                              <MoreVertical className="w-4 h-4" />
                                                          </Button>
                                                      </DropdownMenuTrigger>
                                                      <DropdownMenuContent align="end">
                                                          <DropdownMenuItem onClick={() => handleEdit(func.funcCode)}>Edit</DropdownMenuItem>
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

                    <div className="mt-4 text-sm text-muted-foreground">{t("Total: {{n}} fonction(s)", { n: filteredFunctions.length })}</div>
                </div>
            </main>
        </div>
    )
}
