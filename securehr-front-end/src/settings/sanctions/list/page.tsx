"use client"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical, Edit } from "lucide-react"
import { useNavigate, Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

export default function SanctionsListPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("")

  // Mock data for sanctions
  const [sanctions] = useState([
    {
      id: 1,
      code: "AVER",
      name: "Avertissement",
      description: "Avertissement écrit pour comportement inapproprié",
    },
    {
      id: 2,
      code: "SUSP",
      name: "Suspension",
      description: "Suspension temporaire sans salaire",
    },
    {
      id: 3,
      code: "RETR",
      name: "Rétrogradation",
      description: "Rétrogradation à un poste inférieur",
    },
    {
      id: 4,
      code: "LICE",
      name: "Licenciement",
      description: "Licenciement pour faute grave",
    },
  ])

  const filteredSanctions = sanctions.filter(
    (sanction) =>
      sanction.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sanction.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sanction.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-bold text-[#001f3f]">
                Sanctions ({filteredSanctions.length})
              </CardTitle>
              <div className="flex items-center gap-4">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button
                  onClick={() => navigate("/settings/sanctions/new")}
                  className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                >
                  Nouveau
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate("/")}
                  className="border-[#001f3f] text-[#001f3f] hover:bg-[#001f3f] hover:text-white"
                >
                  Sortie
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-semibold text-[#001f3f]">Code</TableHead>
                  <TableHead className="font-semibold text-[#001f3f]">Nom</TableHead>
                  <TableHead className="font-semibold text-[#001f3f]">Description</TableHead>
                  <TableHead className="font-semibold text-[#001f3f] text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSanctions.map((sanction) => (
                  <TableRow key={sanction.id}>
                    <TableCell className="font-medium">{sanction.code}</TableCell>
                    <TableCell>{sanction.name}</TableCell>
                    <TableCell className="max-w-md truncate">{sanction.description}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={`/settings/sanctions/modify/${sanction.id}`}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </Link>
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
