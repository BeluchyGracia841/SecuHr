"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical, Plus, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface Leave {
  id: number
  code: string
  name: string
  description: string
  duration: number
  paymentTerm: "Payé" | "Non-payé"
}

export default function LeavesListPage() {

    const navigate = useNavigate()

  const [searchTerm, setSearchTerm] = useState("")

  // Mock data
  const [leaves, setLeaves] = useState<Leave[]>([
    {
      id: 1,
      code: "L001",
      name: "Congé annuel",
      description: "Congé annuel payé pour tous les employés",
      duration: 15,
      paymentTerm: "Payé",
    },
    {
      id: 2,
      code: "L002",
      name: "Congé maladie",
      description: "Congé pour raisons médicales",
      duration: 10,
      paymentTerm: "Payé",
    },
    {
      id: 3,
      code: "L003",
      name: "Congé sans solde",
      description: "Congé personnel non rémunéré",
      duration: 30,
      paymentTerm: "Non-payé",
    },
  ])

  const filteredLeaves = leaves.filter(
    (leave) =>
      leave.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      leave.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      leave.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleEdit = (id: number) => {
    navigate(`/settings/leaves/modify/${id}`)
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
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-bold text-[#001f3f]">
                Types de Congé ({filteredLeaves.length})
              </CardTitle>
              <div className="flex items-center space-x-2">
                <Button onClick={handleNew} className="bg-[#ff6600] hover:bg-[#ff6600]/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau
                </Button>
                <Button onClick={handleExit} variant="outline">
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
                  placeholder="Rechercher un type de congé..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#001f3f]">
                    <TableHead className="text-white">Code</TableHead>
                    <TableHead className="text-white">Nom du Congé</TableHead>
                    <TableHead className="text-white">Description</TableHead>
                    <TableHead className="text-white">Durée (jours/an)</TableHead>
                    <TableHead className="text-white">Couverture Salariale</TableHead>
                    <TableHead className="text-white text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeaves.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        Aucun type de congé trouvé
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredLeaves.map((leave) => (
                      <TableRow key={leave.id}>
                        <TableCell className="font-medium">{leave.code}</TableCell>
                        <TableCell>{leave.name}</TableCell>
                        <TableCell className="max-w-md truncate">{leave.description}</TableCell>
                        <TableCell>{leave.duration}</TableCell>
                        <TableCell>
                          <Badge
                            variant={leave.paymentTerm === "Payé" ? "default" : "secondary"}
                            className={
                              leave.paymentTerm === "Payé" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                            }
                          >
                            {leave.paymentTerm}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(leave.id)}>Edit</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
