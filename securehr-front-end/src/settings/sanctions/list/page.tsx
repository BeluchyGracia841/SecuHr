"use client"
import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical, Edit } from "lucide-react"
import { useNavigate, Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { getSanctions, type Sanction } from "@/service/sanction-service"
import { IfCanOpen } from "@/lib/allowed"

export default function SanctionsListPage() {
  const { t } = useTranslation(["settings", "common"]);
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("")

  const [sanctions, setSanctions] = useState<Sanction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getSanctions()
      .then(setSanctions)
      .catch((err) => setError(err.response?.data?.message ?? t("Erreur lors du chargement des sanctions")))
      .finally(() => setLoading(false))
  }, [])

  const filteredSanctions = sanctions.filter(
    (sanction) =>
      sanction.sancCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sanction.sancName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sanction.sancDescrip.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <CardTitle className="text-2xl font-bold text-[#111827]">
                {t("Sanctions ({{count}})", { count: filteredSanctions.length })}
              </CardTitle>
              <div className="flex items-center gap-4">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder={t("Rechercher...")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <IfCanOpen path="/settings/sanctions/new">
                  <Button
                    onClick={() => navigate("/settings/sanctions/new")}
                    className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                  >
                    {t("Nouveau")}
                  </Button>
                </IfCanOpen>
                <Button
                  variant="outline"
                  onClick={() => navigate("/")}
                  className="border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-white"
                >
                  {t("Sortie")}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-semibold text-[#111827]">{t("Code")}</TableHead>
                  <TableHead className="font-semibold text-[#111827]">{t("Nom")}</TableHead>
                  <TableHead className="font-semibold text-[#111827]">{t("Description")}</TableHead>
                  <TableHead className="font-semibold text-[#111827] text-right">{t("Action")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      {t("Chargement...")}
                    </TableCell>
                  </TableRow>
                ) : filteredSanctions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      {t("Aucune sanction trouvée")}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSanctions.map((sanction) => (
                    <TableRow key={sanction.sancCode}>
                      <TableCell className="font-medium">{sanction.sancCode}</TableCell>
                      <TableCell>{sanction.sancName}</TableCell>
                      <TableCell className="max-w-md truncate">{sanction.sancDescrip}</TableCell>
                      <TableCell className="text-right">
                        <IfCanOpen path="/settings/sanctions/new">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link to={`/settings/sanctions/modify/${sanction.sancCode}`}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  {t("Edit")}
                                </Link>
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
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
