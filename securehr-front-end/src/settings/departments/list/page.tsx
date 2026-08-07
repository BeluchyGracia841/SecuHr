"use client"

import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Search, MoreVertical, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function DepartmentListPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const navigate = useNavigate()

  const [departments] = useState([
    {
      id: 1,
      dept_code: 1001,
      dept_name: "Sécurité Résidentielle",
      dept_descrip: "Gestion de la sécurité des zones résidentielles",
      dept_status: "Actif",
      dept_lead: "Marie Tremblay",
    },
    {
      id: 2,
      dept_code: 1002,
      dept_name: "Sécurité Commerciale",
      dept_descrip: "Protection des établissements commerciaux",
      dept_status: "Actif",
      dept_lead: "Pierre Dubois",
    },
    {
      id: 3,
      dept_code: 1003,
      dept_name: "Surveillance Événementielle",
      dept_descrip: "Sécurité lors d'événements spéciaux",
      dept_status: "Actif",
      dept_lead: "",
    },
    {
      id: 4,
      dept_code: 1004,
      dept_name: "Patrouille Mobile",
      dept_descrip: "Services de patrouille et intervention rapide",
      dept_status: "Fermé",
      dept_lead: "Jean Lavoie",
    },
  ])

  const filteredDepartments = departments.filter(
    (dept) =>
      dept.dept_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.dept_descrip.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.dept_lead.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-bold text-[#001f3f]">
                Départements ({filteredDepartments.length})
              </CardTitle>
              <div className="flex items-center gap-4">
                <div className="relative w-80">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="Rechercher un département..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button
                  onClick={() => navigate("/settings/departments/new")}
                  className="bg-[#ff6600] hover:bg-[#ff6600]/90"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate("/")}
                  className="border-[#001f3f] text-[#001f3f]"
                >
                  <X className="w-4 h-4 mr-2" />
                  Sortie
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Nom du Département</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Chef de Département</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDepartments.map((dept) => (
                  <TableRow key={dept.id}>
                    <TableCell className="font-medium">{dept.dept_code}</TableCell>
                    <TableCell className="font-semibold">{dept.dept_name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{dept.dept_descrip}</TableCell>
                    <TableCell>{dept.dept_lead || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={dept.dept_status === "Actif" ? "default" : "secondary"}>
                        {dept.dept_status}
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
                          <DropdownMenuItem asChild>
                            <Link to={`/settings/departments/modify/${dept.id}`}>Edit</Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
