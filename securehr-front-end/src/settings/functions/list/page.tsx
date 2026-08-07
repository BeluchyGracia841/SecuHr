"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"

interface FunctionData {
    funct_code: number
    funct_name: string
    funct_descrip: string
}

export default function FunctionListPage() {
    const navigate = useNavigate()
    const [searchTerm, setSearchTerm] = useState("")

    const [functions] = useState<FunctionData[]>([
        {
            funct_code: 1,
            funct_name: "Agent de Sécurité",
            funct_descrip: "Assurer la sécurité des locaux et des personnes, effectuer des rondes de surveillance",
        },
        {
            funct_code: 2,
            funct_name: "Superviseur",
            funct_descrip: "Superviser les équipes d'agents, gérer les plannings et assurer la qualité du service",
        },
        {
            funct_code: 3,
            funct_name: "Gestionnaire RH",
            funct_descrip: "Gérer les ressources humaines, recrutement, formation et administration du personnel",
        },
    ])

    const filteredFunctions = functions.filter(
        (func) =>
            func.funct_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            func.funct_descrip.toLowerCase().includes(searchTerm.toLowerCase()),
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
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-4 flex-1">
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    type="text"
                                    placeholder="Rechercher une fonction..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
                            <Button onClick={handleNewFunction} className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white">
                                Nouveau
                            </Button>
                            <Button onClick={handleExit} variant="outline" className="border-[#001f3f] text-[#001f3f] bg-transparent">
                                Sortie
                            </Button>
                        </div>
                    </div>

                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-[#001f3f] hover:bg-[#001f3f]">
                                    <TableHead className="text-white">Code</TableHead>
                                    <TableHead className="text-white">Nom de la Fonction</TableHead>
                                    <TableHead className="text-white">Description</TableHead>
                                    <TableHead className="text-white text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredFunctions.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                            Aucune fonction trouvée
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredFunctions.map((func) => (
                                        <TableRow key={func.funct_code}>
                                            <TableCell className="font-medium">{func.funct_code}</TableCell>
                                            <TableCell className="font-medium">{func.funct_name}</TableCell>
                                            <TableCell className="text-sm text-muted-foreground">{func.funct_descrip}</TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <MoreVertical className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => handleEdit(func.funct_code)}>Edit</DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="mt-4 text-sm text-muted-foreground">Total: {filteredFunctions.length} fonction(s)</div>
                </div>
            </main>
        </div>
    )
}
