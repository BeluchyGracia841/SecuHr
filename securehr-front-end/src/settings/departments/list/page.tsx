"use client"

import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Search, MoreVertical, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getDepartments, type Department } from "@/service/department-service"
import { IfCanOpen } from "@/lib/allowed"

export default function DepartmentListPage() {
  const { t } = useTranslation(["settings", "common"])
  const [searchTerm, setSearchTerm] = useState("")
  const navigate = useNavigate()

  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getDepartments()
      .then(setDepartments)
      .catch((err) => setError(err.response?.data?.message ?? t("Erreur lors du chargement des départements")))
      .finally(() => setLoading(false))
  }, [])

  const filteredDepartments = departments.filter(
    (dept) =>
      dept.deptName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.deptDescrip.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dept.deptLead ?? "").toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <CardTitle className="text-2xl font-bold text-[#111827]">
                {t("Départements ({{n}})", { n: filteredDepartments.length })}
              </CardTitle>
              <div className="flex items-center gap-4">
                <div className="relative w-80">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder={t("Rechercher un département...")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <IfCanOpen path="/settings/departments/new">
                  <Button
                    onClick={() => navigate("/settings/departments/new")}
                    className="bg-[#ff6600] hover:bg-[#ff6600]/90"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {t("Nouveau")}
                  </Button>
                </IfCanOpen>
                <Button
                  variant="outline"
                  onClick={() => navigate("/")}
                  className="border-[#111827] text-[#111827]"
                >
                  <X className="w-4 h-4 mr-2" />
                  {t("Sortie")}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
            {loading ? (
              <p className="text-sm text-muted-foreground">{t("Chargement...")}</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("Code")}</TableHead>
                    <TableHead>{t("Nom du Département")}</TableHead>
                    <TableHead>{t("Description")}</TableHead>
                    <TableHead>{t("Chef de Département")}</TableHead>
                    <TableHead>{t("Statut")}</TableHead>
                    <TableHead className="text-right">{t("Action")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDepartments.map((dept) => (
                    <TableRow key={dept.deptCode}>
                      <TableCell className="font-medium">{dept.deptCode}</TableCell>
                      <TableCell className="font-semibold">{dept.deptName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{dept.deptDescrip}</TableCell>
                      <TableCell>{dept.deptLead || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={dept.deptStatus === "Actif" ? "default" : "secondary"}>
                          {dept.deptStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <IfCanOpen path="/settings/departments/new">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link to={`/settings/departments/modify/${dept.deptCode}`}>Edit</Link>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </IfCanOpen>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
