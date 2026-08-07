"use client"

import { useState } from "react"
import { Link, useParams } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function ModifyWorkStationPage() {
  const { id: stationId } = useParams<{ id?: string }>() // added: read id from route

  const [isEditing, setIsEditing] = useState(false)
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [formData, setFormData] = useState({
    code: "HQ0001",
    name: "Siège Social - Principal",
    contactName: "Marie Leclerc",
    contactTitle: "Gestionnaire",
    contactPhone: "514-555-1234",
    contactEmail: "marie@company.com",
    street1: "123 Rue Principale",
    street2: "",
    city: "Montreal",
    state: "QC",
    postcode: "H1A 0A1",
    country: "Canada",
    assignedEmployee: "",
  })

  const [assignedEmployees] = useState([
    { id: 1, name: "Jean Dupont", position: "Gardien", startDate: "2022-01-15" },
    { id: 2, name: "Marie Leclerc", position: "Gestionnaire", startDate: "2020-01-15" },
    { id: 3, name: "Pierre Tremblay", position: "Superviseur", startDate: "2021-06-20" },
  ])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: false,
      }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {}

    if (!formData.name.trim()) newErrors.name = true
    if (!formData.contactName.trim()) newErrors.contactName = true
    if (!formData.contactTitle) newErrors.contactTitle = true
    if (!formData.contactPhone.trim()) newErrors.contactPhone = true
    if (!formData.contactEmail.trim()) newErrors.contactEmail = true
    if (!formData.street1.trim()) newErrors.street1 = true
    if (!formData.city.trim()) newErrors.city = true
    if (!formData.state.trim()) newErrors.state = true
    if (!formData.postcode.trim()) newErrors.postcode = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (validateForm()) {
      console.log("Saving work station:", formData)
      setIsEditing(false)
    }
  }

  const functions = ["Gestionnaire", "Superviseur", "Coordinatrice", "Responsable", "Directeur"]

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8  flex items-center justify-center">
        <div className="bg-white rounded-lg shadow max-w-4xl w-full">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-[#001f3f]">Détails du Poste de Travail</h2>
              <Button
                onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
                className={isEditing ? "bg-[#ff6600] hover:bg-[#e55a00] text-white" : "bg-gray-300 text-gray-700"}
              >
                {isEditing ? "Sauvegarde" : "Modifie Poste"}
              </Button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Code du Poste</label>
                  <Input placeholder="Code" value={formData.code} disabled className="bg-gray-100 cursor-not-allowed" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Nom du Poste</label>
                  <Input
                    placeholder="Nom du poste"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    disabled={!isEditing}
                    className={errors.name ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <hr className="my-4" />

              <h3 className="text-sm font-semibold text-[#001f3f]">Contact Principal</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Nom du Contact</label>
                  <Input
                    placeholder="Nom complet"
                    value={formData.contactName}
                    onChange={(e) => handleInputChange("contactName", e.target.value)}
                    disabled={!isEditing}
                    className={errors.contactName ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Titre/Fonction</label>
                  <Select
                    value={formData.contactTitle}
                    onValueChange={(value) => isEditing && handleInputChange("contactTitle", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger disabled={!isEditing} className={errors.contactTitle ? "border-red-500" : ""}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {functions.map((func) => (
                        <SelectItem key={func} value={func}>
                          {func}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Téléphone</label>
                  <Input
                    placeholder="Téléphone"
                    value={formData.contactPhone}
                    onChange={(e) => handleInputChange("contactPhone", e.target.value)}
                    disabled={!isEditing}
                    className={errors.contactPhone ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Email</label>
                  <Input
                    placeholder="Email"
                    value={formData.contactEmail}
                    onChange={(e) => handleInputChange("contactEmail", e.target.value)}
                    disabled={!isEditing}
                    className={errors.contactEmail ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <hr className="my-4" />

              <h3 className="text-sm font-semibold text-[#001f3f]">Adresse du Poste</h3>

              <div>
                <label className="block text-sm font-medium text-[#001f3f] mb-1">Rue - Ligne 1</label>
                <Input
                  placeholder="Adresse principale"
                  value={formData.street1}
                  onChange={(e) => handleInputChange("street1", e.target.value)}
                  disabled={!isEditing}
                  className={errors.street1 ? "border-red-500" : ""}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#001f3f] mb-1">Rue - Ligne 2</label>
                <Input
                  placeholder="Adresse secondaire"
                  value={formData.street2}
                  onChange={(e) => handleInputChange("street2", e.target.value)}
                  disabled={!isEditing}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Ville</label>
                  <Input
                    placeholder="Ville"
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    disabled={!isEditing}
                    className={errors.city ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Etat/Province</label>
                  <Input
                    placeholder="Province"
                    value={formData.state}
                    onChange={(e) => handleInputChange("state", e.target.value)}
                    disabled={!isEditing}
                    className={errors.state ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Code Postal</label>
                  <Input
                    placeholder="Code postal"
                    value={formData.postcode}
                    onChange={(e) => handleInputChange("postcode", e.target.value)}
                    disabled={!isEditing}
                    className={errors.postcode ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Pays</label>
                  <Select
                    value={formData.country}
                    onValueChange={(value) => isEditing && handleInputChange("country", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger disabled={!isEditing}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Canada">Canada</SelectItem>
                      <SelectItem value="USA">USA</SelectItem>
                      <SelectItem value="Mexico">Mexico</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <hr className="my-4" />

              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-[#001f3f]">Agents et Employés Assignés</h3>
                <Link to={`/settings/workstations/modify/${stationId ?? ""}/address`}>
                  <Button variant="outline" className="text-[#001f3f] border-[#001f3f] bg-transparent">
                    Modifie Adresse
                  </Button>
                </Link>
              </div>

              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-100">
                      <TableHead className="text-[#001f3f] font-semibold">Nom de l'Agent</TableHead>
                      <TableHead className="text-[#001f3f] font-semibold">Poste</TableHead>
                      <TableHead className="text-[#001f3f] font-semibold">Date de Début</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignedEmployees.map((emp) => (
                      <TableRow key={emp.id}>
                        <TableCell>{emp.name}</TableCell>
                        <TableCell>{emp.position}</TableCell>
                        <TableCell>{emp.startDate}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-between">
            <Link to="/settings/workstations/list">
              <Button variant="outline" className="text-[#001f3f] border-[#001f3f] bg-transparent">
                Sortie
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
