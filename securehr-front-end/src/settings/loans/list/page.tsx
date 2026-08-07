"use client"

import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Loan {
  id: number
  code: string
  name: string
  description: string
  maxAmount: number
  interestRate: number
  maxDuration: number
}

export default function LoansListPage() {
 const navigate = useNavigate() 
  const [searchTerm, setSearchTerm] = useState("")

  // Mock data - replace with actual database query
  const [loans] = useState<Loan[]>([
    {
      id: 1,
      code: "LOAN001",
      name: "Prêt Personnel",
      description: "Prêt personnel pour les employés permanents",
      maxAmount: 5000,
      interestRate: 5.5,
      maxDuration: 24,
    },
    {
      id: 2,
      code: "LOAN002",
      name: "Avance sur Salaire",
      description: "Avance sur salaire mensuel",
      maxAmount: 2000,
      interestRate: 0,
      maxDuration: 3,
    },
    {
      id: 3,
      code: "LOAN003",
      name: "Prêt Urgence",
      description: "Prêt d'urgence pour situations exceptionnelles",
      maxAmount: 3000,
      interestRate: 3.0,
      maxDuration: 12,
    },
  ])

  const filteredLoans = loans.filter(
    (loan) =>
      loan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.description.toLowerCase().includes(searchTerm.toLowerCase()),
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
                    <TableHead className="text-white">Montant Max</TableHead>
                    <TableHead className="text-white">Taux d'Intérêt</TableHead>
                    <TableHead className="text-white">Durée Max (mois)</TableHead>
                    <TableHead className="text-white text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLoans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        Aucun prêt ou avance trouvé
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredLoans.map((loan) => (
                      <TableRow key={loan.id}>
                        <TableCell className="font-medium">{loan.code}</TableCell>
                        <TableCell>{loan.name}</TableCell>
                        <TableCell className="max-w-xs truncate">{loan.description}</TableCell>
                        <TableCell>{loan.maxAmount.toLocaleString()} $</TableCell>
                        <TableCell>{loan.interestRate}%</TableCell>
                        <TableCell>{loan.maxDuration}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(loan.id)}>Edit</DropdownMenuItem>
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
