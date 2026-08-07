"use client"
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"

import { Input } from "../../../components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../../components/ui/dropdown-menu"
import { Users, Search, Plus, Download, MoreVertical, Edit, RotateCcw } from "lucide-react"
import { Button } from "../../../components/ui/button"

// --- Mock Data ---
const mockUsers = [
  {
    id: 1,
    username: "jdupont",
    firstName: "Jean",
    lastName: "Dupont",
    email: "jean.dupont@example.com",
    function: "Gestionnaire",
    rights: "admin",
    status: "actif",
  },
  {
    id: 2,
    username: "mmartin",
    firstName: "Marie",
    lastName: "Martin",
    email: "marie.martin@example.com",
    function: "Ressources Humaines",
    rights: "gestion",
    status: "actif",
  },
  {
    id: 3,
    username: "pdurand",
    firstName: "Pierre",
    lastName: "Durand",
    email: "pierre.durand@example.com",
    function: "Comptable",
    rights: "lecture",
    status: "inactif",
  },
  {
    id: 4,
    username: "sleblanc",
    firstName: "Sophie",
    lastName: "Leblanc",
    email: "sophie.leblanc@example.com",
    function: "Employé",
    rights: "lecture",
    status: "actif",
  },
]

export default function UserListPage() {
  const navigate = useNavigate()
  const [users, setUsers] = useState(mockUsers)
  const [filteredUsers, setFilteredUsers] = useState(mockUsers)
  const [searchTerm, setSearchTerm] = useState("")
  const [searchField, setSearchField] = useState("all")

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users)
      return
    }

    const term = searchTerm.toLowerCase()
    const filtered = users.filter((user) => {
      switch (searchField) {
        case "username":
          return user.username.toLowerCase().includes(term)
        case "name":
          return user.firstName.toLowerCase().includes(term) || user.lastName.toLowerCase().includes(term)
        case "function":
          return user.function.toLowerCase().includes(term)
        case "email":
          return user.email.toLowerCase().includes(term)
        case "rights":
          return user.rights.toLowerCase().includes(term)
        case "status":
          return user.status.toLowerCase().includes(term)
        default:
          return (
            user.username.toLowerCase().includes(term) ||
            user.firstName.toLowerCase().includes(term) ||
            user.lastName.toLowerCase().includes(term) ||
            user.email.toLowerCase().includes(term) ||
            user.function.toLowerCase().includes(term) ||
            user.rights.toLowerCase().includes(term) ||
            user.status.toLowerCase().includes(term)
          )
      }
    })

    setFilteredUsers(filtered)
  }, [searchTerm, searchField, users])

  // ✅ Use navigate instead of window.location.href
  const handleNewUser = () => {
    navigate("/settings/users/new")
  }

  const handleModifyUser = (userId: number) => {
    navigate(`/settings/users/modify/${userId}`)
  }

  const handleExport = () => {
    console.log("Exporting user list to Excel...")

    const headers = ["Code Utilisateur", "Nom", "Prénom", "Email", "Fonction", "Droits", "Statut"]
    const csvContent = [
      headers.join(","),
      ...filteredUsers.map((user) =>
        [user.username, user.lastName, user.firstName, user.email, user.function, user.rights, user.status].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.setAttribute("download", "liste_utilisateurs.csv")
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleResetPassword = async (user: any) => {
    try {
      console.log("Resetting password for user:", user.email)
      const generatePassword = () => {
        const chars = "abcdefghijklmnopqrstuvwxyz"
        const upperChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        const numbers = "0123456789"
        const symbols = "!@#$%^&*"
        let password = ""
        password += numbers[Math.floor(Math.random() * numbers.length)]
        password += numbers[Math.floor(Math.random() * numbers.length)]
        password += upperChars[Math.floor(Math.random() * upperChars.length)]
        password += symbols[Math.floor(Math.random() * symbols.length)]
        password += symbols[Math.floor(Math.random() * symbols.length)]
        const allChars = chars + upperChars + numbers + symbols
        for (let i = 0; i < 10; i++) {
          password += allChars[Math.floor(Math.random() * allChars.length)]
        }
        return password.split("").sort(() => Math.random() - 0.5).join("")
      }
      const newPassword = generatePassword()
      await new Promise((resolve) => setTimeout(resolve, 1000))
      const emailContent = `Votre mot de passe a été réinitialisé. Cliquez sur le lien suivant afin de le mettre à jour : ${window.location.origin}/auth/reset-password?token=${btoa(user.email)}&temp=${btoa(newPassword)}`
      console.log("Password reset email sent:", emailContent)
      alert("Le mot de passe a été réinitialisé et un email a été envoyé à l'utilisateur.")
    } catch (error) {
      console.error("Error resetting password:", error)
      alert("Erreur lors de la réinitialisation du mot de passe.")
    }
  }

  const getRightsLabel = (rights: string) => {
    const labels: Record<string, string> = {
      proprio: "Propriétaire",
      admin: "Administrateur",
      gestion: "Gestion",
      lecture: "Lecture",
    }
    return labels[rights] || rights
  }

  const getStatusBadge = (status: string) => {
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          status === "actif" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}
      >
        {status === "actif" ? "Actif" : "Inactif"}
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <div className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#001f3f]">
              <Users className="w-5 h-5 text-[#ff6600]" />
              Utilisateurs ({filteredUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Search + Actions */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleNewUser} className="bg-[#001f3f] hover:bg-[#001f3f]/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau
                </Button>
                <Button onClick={handleExport} variant="outline" className="text-gray-400">
                  <Download className="w-4 h-4 mr-2" />
                  Exporte
                </Button>
              </div>
            </div>

            {/* Table */}
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead>Code Utilisateur</TableHead>
                    <TableHead>Nom</TableHead>
                    <TableHead>Prénom</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Fonction</TableHead>
                    <TableHead>Droits</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="w-20">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">{user.username}</TableCell>
                      <TableCell>{user.lastName}</TableCell>
                      <TableCell>{user.firstName}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.function}</TableCell>
                      <TableCell>{getRightsLabel(user.rights)}</TableCell>
                      <TableCell>{getStatusBadge(user.status)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleModifyUser(user.id)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Modifie
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleResetPassword(user)}>
                              <RotateCcw className="w-4 h-4 mr-2" />
                              Réinitialise
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {filteredUsers.length === 0 && (
              <div className="text-center py-8 text-gray-500">Aucun utilisateur trouvé pour cette recherche.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
