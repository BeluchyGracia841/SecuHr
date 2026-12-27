"use client"
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"

import { Input } from "../../../components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../../components/ui/dropdown-menu"
import { Users, Search, Plus, Download, MoreVertical, Edit, RotateCcw } from "lucide-react"
import { Button } from "../../../components/ui/button"
import { getUsers, resetUserPassword, type UserInfo } from "@/service/user-service"
import { getApiErrorMessage } from "@/lib/api-error"
import { isUserRole, ROLE_LABELS } from "@/lib/access-control"
import { IfCanOpen } from "@/lib/allowed"

export default function UserListPage() {
  const navigate = useNavigate()
  const { t } = useTranslation(["settings", "common"])
  const [users, setUsers] = useState<UserInfo[]>([])
  const [filteredUsers, setFilteredUsers] = useState<UserInfo[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getUsers()
      .then((data) => {
        setUsers(data)
        setFilteredUsers(data)
      })
      .catch((err) => setError(getApiErrorMessage(err, t("Erreur lors du chargement des utilisateurs"))))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users)
      return
    }

    const term = searchTerm.toLowerCase()
    const filtered = users.filter(
      (user) =>
        user.username.toLowerCase().includes(term) ||
        user.firstName.toLowerCase().includes(term) ||
        user.lastName.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.fonction.toLowerCase().includes(term) ||
        user.userRole.toLowerCase().includes(term) ||
        user.userStatus.toLowerCase().includes(term),
    )
    setFilteredUsers(filtered)
  }, [searchTerm, users])

  const handleNewUser = () => {
    navigate("/settings/users/new")
  }

  const handleModifyUser = (username: string) => {
    navigate(`/settings/users/modify/${username}`)
  }

  const handleExport = () => {
    const headers = [
      t("Code Utilisateur"),
      t("Nom"),
      t("Prénom"),
      t("Email"),
      t("Fonction"),
      t("Droits"),
      t("Statut"),
    ]
    const csvContent = [
      headers.join(","),
      ...filteredUsers.map((user) =>
        [user.username, user.lastName, user.firstName, user.email, user.fonction, user.userRole, user.userStatus].join(","),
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

  const handleResetPassword = async (user: UserInfo) => {
    try {
      const result = await resetUserPassword(user.username)
      if (result.temporaryPassword) {
        // prompt() rather than alert(): the password can be copied from it.
        window.prompt(t("L'email n'a pas pu partir. Transmettez vous-même ce mot de passe temporaire :", { ns: "modules" }), result.temporaryPassword)
      } else {
        alert(t("Le mot de passe a été réinitialisé et un email a été envoyé à l'utilisateur."))
      }
    } catch (error) {
      alert(getApiErrorMessage(error, t("Erreur lors de la réinitialisation du mot de passe.")))
    }
  }

  const getRightsLabel = (role: string) => {
    return isUserRole(role) ? t(ROLE_LABELS[role]) : role
  }

  const getStatusBadge = (status: string) => {
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          status === "actif" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}
      >
        {status === "actif" ? t("Actif") : t("Inactif")}
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <div className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#111827]">
              <Users className="w-5 h-5 text-[#ff6600]" />
              {t("Utilisateurs ({{count}})", { count: filteredUsers.length })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Search + Actions */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder={t("Rechercher...")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <IfCanOpen path="/settings/users/new">
                  <Button onClick={handleNewUser} className="bg-[#111827] hover:bg-[#111827]/90">
                    <Plus className="w-4 h-4 mr-2" />
                    {t("Nouveau")}
                  </Button>
                </IfCanOpen>
                <Button onClick={handleExport} variant="outline" className="text-gray-400">
                  <Download className="w-4 h-4 mr-2" />
                  {t("Exporte")}
                </Button>
              </div>
            </div>

            {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

            {/* Table */}
            {loading ? (
              <p className="text-sm text-muted-foreground">{t("Chargement...")}</p>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead>{t("Code Utilisateur")}</TableHead>
                      <TableHead>{t("Nom")}</TableHead>
                      <TableHead>{t("Prénom")}</TableHead>
                      <TableHead>{t("Email")}</TableHead>
                      <TableHead>{t("Fonction")}</TableHead>
                      <TableHead>{t("Droits")}</TableHead>
                      <TableHead>{t("Statut")}</TableHead>
                      <TableHead className="w-20">{t("Action")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.username} className="hover:bg-gray-50">
                        <TableCell className="font-medium">{user.username}</TableCell>
                        <TableCell>{user.lastName}</TableCell>
                        <TableCell>{user.firstName}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.fonction}</TableCell>
                        <TableCell>{getRightsLabel(user.userRole)}</TableCell>
                        <TableCell>{getStatusBadge(user.userStatus)}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleModifyUser(user.username)}>
                                <Edit className="w-4 h-4 mr-2" />
                                {t("Modifie")}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleResetPassword(user)}>
                                <RotateCcw className="w-4 h-4 mr-2" />
                                {t("Réinitialise")}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {!loading && filteredUsers.length === 0 && (
              <div className="text-center py-8 text-gray-500">{t("Aucun utilisateur trouvé pour cette recherche.")}</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
