"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical, Plus, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { getLeaves, type Leave } from "@/service/leave-service"
import { IfCanOpen } from "@/lib/allowed"

export default function LeavesListPage() {
    const { t } = useTranslation(["settings", "common"]);

    const navigate = useNavigate()

  const [searchTerm, setSearchTerm] = useState("")

  const [leaves, setLeaves] = useState<Leave[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getLeaves()
      .then(setLeaves)
      .catch((err) => setError(err.response?.data?.message ?? t("Erreur lors du chargement des types de congé")))
      .finally(() => setLoading(false))
  }, [])

  const filteredLeaves = leaves.filter(
    (leave) =>
      leave.lvName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      leave.lvCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      leave.lvDescrip.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleEdit = (code: string) => {
    navigate(`/settings/leaves/modify/${code}`)
  }

  const handleNew = () => {
    navigate("/settings/leaves/new")
  }

  const handleExit = () => {
    navigate("/")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <CardTitle className="text-2xl font-bold text-[#111827]">
                {t("Types de Congé ({{count}})", { count: filteredLeaves.length })}
              </CardTitle>
              <div className="flex items-center space-x-2">
                <IfCanOpen path="/settings/leaves/new">
                  <Button onClick={handleNew} className="bg-[#ff6600] hover:bg-[#ff6600]/90">
                    <Plus className="w-4 h-4 mr-2" />
                    {t("Nouveau")}
                  </Button>
                </IfCanOpen>
                <Button onClick={handleExit} variant="outline">
                  <X className="w-4 h-4 mr-2" />
                  {t("Sortie")}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder={t("Rechercher un type de congé...")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#111827]">
                    <TableHead className="text-white">{t("Code")}</TableHead>
                    <TableHead className="text-white">{t("Nom du Congé")}</TableHead>
                    <TableHead className="text-white">{t("Description")}</TableHead>
                    <TableHead className="text-white">{t("Durée (jours/an)")}</TableHead>
                    <TableHead className="text-white">{t("Couverture Salariale")}</TableHead>
                    <TableHead className="text-white text-right">{t("Action")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {t("Chargement...")}
                      </TableCell>
                    </TableRow>
                  ) : filteredLeaves.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {t("Aucun type de congé trouvé")}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredLeaves.map((leave) => (
                      <TableRow key={leave.lvCode}>
                        <TableCell className="font-medium">{leave.lvCode}</TableCell>
                        <TableCell>{leave.lvName}</TableCell>
                        <TableCell className="max-w-md truncate">{leave.lvDescrip}</TableCell>
                        <TableCell>{leave.lvDuration}</TableCell>
                        <TableCell>
                          <Badge
                            variant={leave.lvPmtTerm === "Payé" ? "default" : "secondary"}
                            className={
                              leave.lvPmtTerm === "Payé" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                            }
                          >
                            {leave.lvPmtTerm}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <IfCanOpen path="/settings/leaves/new">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(leave.lvCode)}>{t("Edit")}</DropdownMenuItem>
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
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
