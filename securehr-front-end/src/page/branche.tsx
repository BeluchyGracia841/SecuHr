"use client"

import { useState } from "react"

import { Building2, Plus, X, MoreVertical, Edit, Network } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface Branch {
  id: number
  name: string
  location: string
  address: string
  phone: string
  manager: string
  employees: number
  status: "active" | "inactive"
  type: "headquarters" | "branch"
}

export default function BranchesPage() {
  const router = useRouter()
  const [branches] = useState<Branch[]>([
    {
      id: 1,
      name: "Siège Social",
      location: "Montreal",
      address: "123 Rue Principal, Montreal, QC H1A 1A1",
      phone: "+1 (514) 123-4567",
      manager: "Jean Dupont",
      employees: 45,
      status: "active",
      type: "headquarters",
    },
    {
      id: 2,
      name: "Branche Nord",
      location: "Quebec",
      address: "456 Avenue Nord, Quebec, QC G1A 1A1",
      phone: "+1 (418) 234-5678",
      manager: "Marie Tremblay",
      employees: 28,
      status: "active",
      type: "branch",
    },
    {
      id: 3,
      name: "Branche Sud",
      location: "Sherbrooke",
      address: "789 Boulevard Sud, Sherbrooke, QC J1A 1A1",
      phone: "+1 (819) 345-6789",
      manager: "Pierre Leblanc",
      employees: 22,
      status: "active",
      type: "branch",
    },
    {
      id: 4,
      name: "Branche Est",
      location: "Trois-Rivières",
      address: "321 Rue Est, Trois-Rivières, QC G8A 1A1",
      phone: "+1 (819) 456-7890",
      manager: "Sophie Martin",
      employees: 18,
      status: "inactive",
      type: "branch",
    },
  ])

  const handleConnectToBranch = (branchId: number) => {
    // Redirect to branch main menu
    router.push(`/branch/${branchId}`)
  }

  const handleEditBranch = (branchId: number) => {
    router.push(`/branches/edit/${branchId}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Building2 className="h-6 w-6 text-[#001f3f]" />
            <h1 className="text-2xl font-bold text-[#001f3f]">Liste des Branches</h1>
          </div>
          <div className="flex items-center space-x-2">
            <Button asChild className="bg-[#ff6600] hover:bg-[#ff8533] text-white font-semibold">
              <Link href="/branches/new">
                <Plus className="w-4 h-4 mr-2" />
                Nouveau
              </Link>
            </Button>
            <Button variant="outline" asChild className="text-[#001f3f] font-semibold hover:text-[#ff6600]">
              <Link href="/dashboard">
                <X className="w-4 h-4 mr-2 text-[#ff6600]" />
                Sortie
              </Link>
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-[#001f3f]">
              <Building2 className="w-5 h-5 mr-2 text-[#ff6600]" />
              Branches et Siège Social
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead>Localisation</TableHead>
                  <TableHead>Adresse</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Gestionnaire</TableHead>
                  <TableHead>Employés</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {branches.map((branch) => (
                  <TableRow key={branch.id}>
                    <TableCell>
                      <Badge variant={branch.type === "headquarters" ? "default" : "secondary"}>
                        {branch.type === "headquarters" ? "Siège" : "Branche"}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{branch.name}</TableCell>
                    <TableCell>{branch.location}</TableCell>
                    <TableCell className="max-w-xs truncate">{branch.address}</TableCell>
                    <TableCell>{branch.phone}</TableCell>
                    <TableCell>{branch.manager}</TableCell>
                    <TableCell>{branch.employees}</TableCell>
                    <TableCell>
                      <Badge variant={branch.status === "active" ? "default" : "destructive"}>
                        {branch.status === "active" ? "Actif" : "Inactif"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-[#001f3f] hover:text-[#ff6600]">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleEditBranch(branch.id)}
                            className="text-[#001f3f] font-semibold hover:text-[#ff6600]"
                          >
                            <Edit className="w-4 h-4 mr-2 text-[#ff6600]" />
                            Modifie
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleConnectToBranch(branch.id)}
                            className="text-[#001f3f] font-semibold hover:text-[#ff6600]"
                          >
                            <Network className="w-4 h-4 mr-2 text-[#ff6600]" />
                            Connecte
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
