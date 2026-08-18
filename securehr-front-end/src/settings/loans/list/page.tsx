"use client"

import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getLoans, type Loan } from "@/service/loan-service"

export default function LoansListPage() {
 const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState("")

  const [loans, setLoans] = useState<Loan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getLoans()
      .then(setLoans)
      .catch((err) => setError(err.response?.data?.message ?? "Erreur lors du chargement des prêts et avances"))
      .finally(() => setLoading(false))
  }, [])

  const filteredLoans = loans.filter(
    (loan) =>
      loan.slName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.slDescrip.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.slCategory.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleEdit = (id: number) => {
    navigate(`/settings/loans/modify/${id}`)
  }

  const handleClose = () => {
    navigate("/")
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-bold text-[#001f3f]">
                Liste des Prêts et Avances sur Salaire
              </CardTitle>
              <div className="flex items-center space-x-2">
                <Link to="/settings/loans/new">
                  <Button className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Nouveau
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  onClick={handleClose}
                  className="text-[#001f3f] border-[#001f3f] bg-transparent"
                >
                  <X className="w-4 h-4 mr-2" />
                  Sortie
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
                  placeholder="Rechercher un prêt ou avance..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#001f3f] hover:bg-[#001f3f]">
                    <TableHead className="text-white">Code</TableHead>
                    <TableHead className="text-white">Nom</TableHead>
                    <TableHead className="text-white">Description</TableHead>
                    <TableHead className="text-white">Catégorie</TableHead>
                    <TableHead className="text-white">Éligibilité</TableHead>
                    <TableHead className="text-white text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        Chargement...
                      </TableCell>
                    </TableRow>
                  ) : filteredLoans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        Aucun prêt ou avance trouvé
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredLoans.map((loan) => (
                      <TableRow key={loan.slCode}>
                        <TableCell className="font-medium">{loan.slCode}</TableCell>
                        <TableCell>{loan.slName}</TableCell>
                        <TableCell className="max-w-xs truncate">{loan.slDescrip}</TableCell>
                        <TableCell>
                          <Badge variant={loan.slCategory === "Prêt Interne" ? "default" : "secondary"}>
                            {loan.slCategory}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{loan.slEligibility}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(loan.slCode)}>Edit</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 text-sm text-gray-600">Total: {filteredLoans.length} prêt(s) et avance(s)</div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
