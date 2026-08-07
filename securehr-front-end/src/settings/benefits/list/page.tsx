"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical, Edit } from "lucide-react"

interface Benefit {
    benefit_code: number
    benefit_name: string
    benefit_descrip: string
    benefit_eligibility: string
}

export default function BenefitsListPage() {
    const navigate = useNavigate()
    const [searchTerm, setSearchTerm] = useState("")

    // Mock data - replace with actual database query
    const [benefits] = useState<Benefit[]>([
        {
            benefit_code: 1,
            benefit_name: "Assurance santé",
            benefit_descrip: "Couverture médicale complète pour l'employé et sa famille",
            benefit_eligibility: "Employés permanents avec 3 mois d'ancienneté",
        },
        {
            benefit_code: 2,
            benefit_name: "Plan de retraite",
            benefit_descrip: "Contribution de l'employeur au plan de retraite",
            benefit_eligibility: "Tous les employés permanents",
        },
        {
            benefit_code: 3,
            benefit_name: "Jours de congé supplémentaires",
            benefit_descrip: "Jours de congé additionnels basés sur l'ancienneté",
            benefit_eligibility: "Employés avec plus de 5 ans d'ancienneté",
        },
    ])

    const filteredBenefits = benefits.filter(
        (benefit) =>
            benefit.benefit_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            benefit.benefit_descrip.toLowerCase().includes(searchTerm.toLowerCase()) ||
            benefit.benefit_eligibility.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    const handleEdit = (benefitId: number) => {
            navigate(`/settings/benefits/modify/${benefitId}`)
    }

    const handleNewBenefit = () => {
        navigate("/settings/benefits/new")
    }

    const handleExit = () => {
        navigate("/")
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* <SharedHeader title="Liste des Bénéfices et Avantages" userRole="admin" /> */}

            <main className="container mx-auto px-6 py-8">
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-4 flex-1">
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    type="text"
                                    placeholder="Rechercher un bénéfice..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <div className="text-sm text-muted-foreground">{filteredBenefits.length} bénéfice(s)</div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Button onClick={handleNewBenefit} className="bg-[#001f3f] hover:bg-[#001f3f]/90">
                                Nouveau
                            </Button>
                            <Button onClick={handleExit} variant="outline">
                                Sortie
                            </Button>
                        </div>
                    </div>

                    <div className="border rounded-lg">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Nom du Bénéfice</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Éligibilité</TableHead>
                                    <TableHead className="w-[100px]">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredBenefits.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                                            Aucun bénéfice trouvé
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredBenefits.map((benefit) => (
                                        <TableRow key={benefit.benefit_code}>
                                            <TableCell className="font-medium">{benefit.benefit_code}</TableCell>
                                            <TableCell>{benefit.benefit_name}</TableCell>
                                            <TableCell className="max-w-xs truncate">{benefit.benefit_descrip}</TableCell>
                                            <TableCell className="max-w-xs truncate">{benefit.benefit_eligibility}</TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <MoreVertical className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => handleEdit(benefit.benefit_code)}>
                                                            <Edit className="w-4 h-4 mr-2" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </main>
        </div>
    )
}
