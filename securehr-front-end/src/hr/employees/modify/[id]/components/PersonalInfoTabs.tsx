import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Edit, Trash2 } from "lucide-react"
import type { EmployeeFormData, EmergencyContact, Address, HealthStatus, DoctorInfo, Dependent, FormErrors } from "../types"

export interface PersonalInfoTabsProps {
  employeeId?: string
  formData: EmployeeFormData
  emergencyContact: EmergencyContact
  address: Address
  healthStatus: HealthStatus
  doctorInfo: DoctorInfo
  dependents: Dependent[]
  errors: FormErrors
  isEditing: boolean
  saved: boolean
  editingDependentCode: number | null
  dependentFormData: Partial<Dependent>
  onInputChange: (field: string, value: string) => void
  onEmergencyContactChange: (data: EmergencyContact) => void
  onAddressChange: (data: Address) => void
  onHealthStatusChange: (data: HealthStatus) => void
  onDoctorInfoChange: (data: DoctorInfo) => void
  onDisplayDependent: (dep: Dependent) => void
  onSaveDependent: () => void
  onClearDependentForm: () => void
  onDeleteDependent: (code: number) => void
  onDependentFormChange: (data: Partial<Dependent>) => void
  onModifie: () => void
  onSave: () => void
  onClose: () => void
}

export function PersonalInfoTabs({
  employeeId,
  formData,
  emergencyContact,
  address,
  healthStatus,
  doctorInfo,
  dependents,
  errors,
  isEditing,
  saved,
  editingDependentCode,
  dependentFormData,
  onInputChange,
  onEmergencyContactChange,
  onAddressChange,
  onHealthStatusChange,
  onDoctorInfoChange,
  onDisplayDependent,
  onSaveDependent,
  onClearDependentForm,
  onDeleteDependent,
  onDependentFormChange,
  onModifie,
  onSave,
  onClose,
}: PersonalInfoTabsProps) {
  const { t } = useTranslation(["hrEmployees", "common"])
  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
      <Tabs defaultValue="personal">
        <TabsList>
          <TabsTrigger value="personal">{t("Personal Info")}</TabsTrigger>
          <TabsTrigger value="contact">{t("Urgence")}</TabsTrigger>
          <TabsTrigger value="address">{t("Adresse", { ns: "common" })}</TabsTrigger>
          <TabsTrigger value="health">{t("Santé")}</TabsTrigger>
          <TabsTrigger value="family">{t("Dépendants")}</TabsTrigger>
        </TabsList>

        {/* Personal Information Tab */}
        <TabsContent value="personal">
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Code Employé")}</label>
                <Input
                  value={formData.emp_code}
                  onChange={(e) => onInputChange("emp_code", e.target.value)}
                  disabled={!isEditing}
                  className={`${errors.emp_code ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                />
                {errors.emp_code && isEditing && (
                  <p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Prénom", { ns: "common" })}</label>
                <Input
                  value={formData.emp_firstname}
                  onChange={(e) => onInputChange("emp_firstname", e.target.value)}
                  disabled={!isEditing}
                  className={`${errors.emp_firstname ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                />
                {errors.emp_firstname && isEditing && (
                  <p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Nom", { ns: "common" })}</label>
                <Input
                  value={formData.emp_lastname}
                  onChange={(e) => onInputChange("emp_lastname", e.target.value)}
                  disabled={!isEditing}
                  className={`${errors.emp_lastname ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                />
                {errors.emp_lastname && isEditing && (
                  <p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Téléphone 1")}</label>
                <Input
                  value={formData.emp_phone1}
                  onChange={(e) => onInputChange("emp_phone1", e.target.value)}
                  disabled={!isEditing}
                  className={`${errors.emp_phone1 ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                />
                {errors.emp_phone1 && isEditing && (
                  <p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Téléphone 2")}</label>
                <Input
                  value={formData.emp_phone2 || ""}
                  onChange={(e) => onInputChange("emp_phone2", e.target.value)}
                  disabled={!isEditing}
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Email", { ns: "common" })}</label>
                <Input
                  value={formData.emp_email || ""}
                  onChange={(e) => onInputChange("emp_email", e.target.value)}
                  disabled={!isEditing}
                  type="email"
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Groupe Sanguin")}</label>
                <Select
                  value={formData.emp_bloodg}
                  onValueChange={(value) => isEditing && onInputChange("emp_bloodg", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger
                    disabled={!isEditing}
                    className={`${errors.emp_bloodg ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="O+">O+</SelectItem>
                    <SelectItem value="O-">O-</SelectItem>
                    <SelectItem value="A+">A+</SelectItem>
                    <SelectItem value="A-">A-</SelectItem>
                    <SelectItem value="B+">B+</SelectItem>
                    <SelectItem value="B-">B-</SelectItem>
                    <SelectItem value="AB+">AB+</SelectItem>
                    <SelectItem value="AB-">AB-</SelectItem>
                  </SelectContent>
                </Select>
                {errors.emp_bloodg && isEditing && (
                  <p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Statut Matrimonial")}</label>
                <Select
                  value={formData.emp_mstatus}
                  onValueChange={(value) => isEditing && onInputChange("emp_mstatus", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger
                    disabled={!isEditing}
                    className={`${errors.emp_mstatus ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Marié(e)">Marié(e)</SelectItem>
                    <SelectItem value="Célibataire">Célibataire</SelectItem>
                    <SelectItem value="Veuf(ve)">Veuf(ve)</SelectItem>
                    <SelectItem value="Union Libre">Union Libre</SelectItem>
                    <SelectItem value="Divorcé(e)">Divorcé(e)</SelectItem>
                    <SelectItem value="Séparé(e)">Séparé(e)</SelectItem>
                  </SelectContent>
                </Select>
                {errors.emp_mstatus && isEditing && (
                  <p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Numéro d'identité")}</label>
                <Input
                  value={formData.emp_id}
                  onChange={(e) => onInputChange("emp_id", e.target.value)}
                  disabled={!isEditing}
                  className={`${errors.emp_id ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                />
                {errors.emp_id && isEditing && (
                  <p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Type d'identité")}</label>
                <Select
                  value={formData.emp_id_type}
                  onValueChange={(value) => isEditing && onInputChange("emp_id_type", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger
                    disabled={!isEditing}
                    className={`${errors.emp_id_type ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Passeport">Passeport</SelectItem>
                    <SelectItem value="Permis de Conduire">Permis de Conduire</SelectItem>
                    <SelectItem value="Numéro Social">Numéro Social</SelectItem>
                    <SelectItem value="Numéro Fiscal">Numéro Fiscal</SelectItem>
                  </SelectContent>
                </Select>
                {errors.emp_id_type && isEditing && (
                  <p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Sexe")}</label>
                <Select
                  value={formData.emp_sex}
                  onValueChange={(value) => isEditing && onInputChange("emp_sex", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger
                    disabled={!isEditing}
                    className={`${errors.emp_sex ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Homme">Homme</SelectItem>
                    <SelectItem value="Femme">Femme</SelectItem>
                  </SelectContent>
                </Select>
                {errors.emp_sex && isEditing && (
                  <p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Date d'embauche")}</label>
                <Input
                  value={formData.emp_hiring_date}
                  onChange={(e) => onInputChange("emp_hiring_date", e.target.value)}
                  disabled={!isEditing}
                  type="date"
                  className={`${errors.emp_hiring_date ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                />
                {errors.emp_hiring_date && isEditing && (
                  <p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">{t("Date de naissance")}</label>
              <Input
                value={formData.emp_birth_date}
                onChange={(e) => onInputChange("emp_birth_date", e.target.value)}
                disabled={!isEditing}
                type="date"
                className={`${errors.emp_birth_date ? "border-red-500" : "border-gray-300"} ${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
              />
              {errors.emp_birth_date && isEditing && (
                <p className="text-red-500 text-sm mt-1">{t("Champ vide ou saisie invalide.")}</p>
              )}
            </div>

            {saved && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                {t("Employé modifié avec succès!")}
              </div>
            )}

            <div className="flex gap-4 justify-end pt-6">
              <Button
                onClick={onModifie}
                disabled={isEditing}
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
              >
                {t("Modifie")}
              </Button>
              <Button
                onClick={onSave}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
              >
                {t("Sauvegarde")}
              </Button>
              <Button
                onClick={onClose}
                disabled={isEditing}
                variant="outline"
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}
              >
                {t("Ferme")}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Emergency Contact Tab */}
        <TabsContent value="contact">
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-[#111827]">{t("Contact d'Urgence")}</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Prénom", { ns: "common" })}</label>
                <Input
                  value={emergencyContact.contact_fname}
                  disabled={!isEditing}
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  onChange={(e) => onEmergencyContactChange({ ...emergencyContact, contact_fname: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Nom", { ns: "common" })}</label>
                <Input
                  value={emergencyContact.contact_lname}
                  disabled={!isEditing}
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  onChange={(e) => onEmergencyContactChange({ ...emergencyContact, contact_lname: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Téléphone", { ns: "common" })}</label>
                <Input
                  value={emergencyContact.contact_number}
                  disabled={!isEditing}
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  onChange={(e) => onEmergencyContactChange({ ...emergencyContact, contact_number: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Lien de Parenté")}</label>
                <Select
                  value={emergencyContact.contact_link}
                  onValueChange={(value) => isEditing && onEmergencyContactChange({ ...emergencyContact, contact_link: value })}
                  disabled={!isEditing}
                >
                  <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Père", "Mère", "Epoux(se)", "Fils", "Fille", "Oncle", "Tante", "Cousin(e)", "Grand Parent", "Autre"].map(
                      (link) => (
                        <SelectItem key={link} value={link}>
                          {link}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-4 justify-end pt-6">
              <Button
                onClick={onModifie}
                disabled={isEditing}
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
              >
                {t("Modifie")}
              </Button>
              <Button
                onClick={onSave}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
              >
                {t("Sauvegarde")}
              </Button>
              <Button
                onClick={onClose}
                disabled={isEditing}
                variant="outline"
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}
              >
                {t("Ferme")}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Address Tab */}
        <TabsContent value="address">
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-[#111827]">{t("Adresse de Résidence")}</h3>
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">{t("Adresse Ligne 1")} *</label>
              <Input
                value={address.add_street1}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                onChange={(e) => onAddressChange({ ...address, add_street1: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">{t("Adresse Ligne 2")}</label>
              <Input
                value={address.add_street2 || ""}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                onChange={(e) => onAddressChange({ ...address, add_street2: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Ville")} *</label>
                <Input
                  value={address.add_city}
                  disabled={!isEditing}
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  onChange={(e) => onAddressChange({ ...address, add_city: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("État/Province")} *</label>
                <Input
                  value={address.add_state}
                  disabled={!isEditing}
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  onChange={(e) => onAddressChange({ ...address, add_state: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Pays")} *</label>
                <Input
                  value={address.add_country}
                  disabled={!isEditing}
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  onChange={(e) => onAddressChange({ ...address, add_country: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Code Postal")} *</label>
                <Input
                  value={address.add_zip}
                  disabled={!isEditing}
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  onChange={(e) => onAddressChange({ ...address, add_zip: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-4 justify-end pt-6">
              <Button
                onClick={onModifie}
                disabled={isEditing}
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
              >
                {t("Modifie")}
              </Button>
              <Button
                onClick={onSave}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
              >
                {t("Sauvegarde")}
              </Button>
              <Button
                onClick={onClose}
                disabled={isEditing}
                variant="outline"
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}
              >
                {t("Ferme")}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Health Tab */}
        <TabsContent value="health">
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-[#111827]">{t("État de Santé")}</h3>
            <div className="flex items-center gap-3">
              <Checkbox
                checked={healthStatus.allergy}
                onCheckedChange={(checked) =>
                  isEditing && onHealthStatusChange({ ...healthStatus, allergy: checked as boolean })
                }
                disabled={!isEditing}
              />
              <label className="text-sm font-medium text-[#111827]">{t("A des allergies")}</label>
            </div>
            {healthStatus.allergy && (
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Liste des Allergies")}</label>
                <Textarea
                  value={healthStatus.allergy_list}
                  disabled={!isEditing}
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  onChange={(e) => onHealthStatusChange({ ...healthStatus, allergy_list: e.target.value })}
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">{t("Sous médication pour (optionnel)")}</label>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {["Cholestérol", "Hypertension", "Diabète", "Coeur"].map((med) => (
                  <div key={med} className="flex items-center gap-2">
                    <Checkbox
                      checked={healthStatus.med_purpose.includes(med)}
                      onCheckedChange={(checked) => {
                        if (!isEditing) return
                        const purposes = healthStatus.med_purpose.split(", ").filter((p: string) => p)
                        if (checked) {
                          onHealthStatusChange({ ...healthStatus, med_purpose: [...purposes, med].join(", ") })
                        } else {
                          onHealthStatusChange({
                            ...healthStatus,
                            med_purpose: purposes.filter((p: string) => p !== med).join(", "),
                          })
                        }
                      }}
                      disabled={!isEditing}
                    />
                    <label className="text-sm text-[#111827]">{med}</label>
                  </div>
                ))}
              </div>
            </div>
            <h3 className="text-lg font-semibold text-[#111827] pt-4">{t("Médecin Traitant")}</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Nom du Médecin")}</label>
                <Input
                  value={doctorInfo.doc_name}
                  disabled={!isEditing}
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  onChange={(e) => onDoctorInfoChange({ ...doctorInfo, doc_name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Téléphone", { ns: "common" })}</label>
                <Input
                  value={doctorInfo.doc_phone}
                  disabled={!isEditing}
                  className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  onChange={(e) => onDoctorInfoChange({ ...doctorInfo, doc_phone: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">{t("Adresse", { ns: "common" })}</label>
              <Input
                value={doctorInfo.doc_address}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                onChange={(e) => onDoctorInfoChange({ ...doctorInfo, doc_address: e.target.value })}
              />
            </div>
            <div className="flex gap-4 justify-end pt-6">
              <Button
                onClick={onModifie}
                disabled={isEditing}
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
              >
                {t("Modifie")}
              </Button>
              <Button
                onClick={onSave}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
              >
                {t("Sauvegarde")}
              </Button>
              <Button
                onClick={onClose}
                disabled={isEditing}
                variant="outline"
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}
              >
                {t("Ferme")}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Family Tab */}
        <TabsContent value="family">
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-[#111827]">{t("Dépendants")} ({dependents.length})</h3>
            </div>

            {/* Form Section for Add/Edit */}
            <Card className="p-4 bg-amber-50 border-amber-200">
              <h4 className="font-semibold text-[#111827] mb-4">
                {editingDependentCode ? t("Modifier Dépendant") : t("Ajouter Dépendant")}
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Prénom", { ns: "common" })} *</label>
                  <Input
                    disabled={!isEditing}
                    value={dependentFormData.dep_fname || ""}
                    onChange={(e) => onDependentFormChange({ ...dependentFormData, dep_fname: e.target.value })}
                    placeholder={t("Prénom", { ns: "common" })}
                    className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Nom", { ns: "common" })} *</label>
                  <Input
                    disabled={!isEditing}
                    value={dependentFormData.dep_lname || ""}
                    onChange={(e) => onDependentFormChange({ ...dependentFormData, dep_lname: e.target.value })}
                    placeholder={t("Nom", { ns: "common" })}
                    className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Sexe")} *</label>
                  <Select
                    value={dependentFormData.dep_sex || "Homme"}
                    onValueChange={(value) =>
                      isEditing && onDependentFormChange({ ...dependentFormData, dep_sex: value })
                    }
                    disabled={!isEditing}
                  >
                    <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Homme">Homme</SelectItem>
                      <SelectItem value="Femme">Femme</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date Naissance")} *</label>
                  <Input
                    disabled={!isEditing}
                    type="date"
                    value={dependentFormData.dep_birthdate || ""}
                    onChange={(e) =>
                      onDependentFormChange({ ...dependentFormData, dep_birthdate: e.target.value })
                    }
                    className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Lien de Parenté")} *</label>
                  <Select
                    value={dependentFormData.dep_link || ""}
                    onValueChange={(value) =>
                      isEditing && onDependentFormChange({ ...dependentFormData, dep_link: value })
                    }
                    disabled={!isEditing}
                  >
                    <SelectTrigger disabled={!isEditing} className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["Père", "Mère", "Epoux(se)", "Fils", "Fille", "Oncle", "Tante", "Cousin(e)", "Grand Parent", "Autre"].map(
                        (link) => (
                          <SelectItem key={link} value={link}>
                            {link}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Téléphone", { ns: "common" })}</label>
                  <Input
                    disabled={!isEditing}
                    value={dependentFormData.dep_phone || ""}
                    onChange={(e) => onDependentFormChange({ ...dependentFormData, dep_phone: e.target.value })}
                    placeholder={t("Téléphone (optionnel)")}
                    className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Email", { ns: "common" })}</label>
                  <Input
                    disabled={!isEditing}
                    type="email"
                    value={dependentFormData.dep_email || ""}
                    onChange={(e) => onDependentFormChange({ ...dependentFormData, dep_email: e.target.value })}
                    placeholder={t("Email (optionnel)")}
                    className={`${!isEditing ? "bg-gray-100 text-gray-600" : ""}`}
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end mt-4">
                <Button
                  disabled={!isEditing}
                  onClick={onSaveDependent}
                  className={`${!isEditing ? "bg-gray-300" : "bg-green-600 hover:bg-green-700"} text-white`}
                >
                  {t("Sauvegarde")}
                </Button>
                <Button
                  disabled={!isEditing || !editingDependentCode}
                  onClick={onClearDependentForm}
                  variant="outline"
                  className={`${
                    !isEditing || !editingDependentCode ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "text-[#111827] border-gray-300"
                  }`}
                >
                  {t("Efface")}
                </Button>
              </div>
            </Card>

            {/* Table Section */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("Prénom", { ns: "common" })}</TableHead>
                  <TableHead>{t("Nom", { ns: "common" })}</TableHead>
                  <TableHead>{t("Sexe")}</TableHead>
                  <TableHead>{t("Date Naissance")}</TableHead>
                  <TableHead>{t("Lien")}</TableHead>
                  <TableHead>{t("Actions", { ns: "common" })}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dependents.map((dep) => (
                  <TableRow key={dep.dep_code}>
                    <TableCell>{dep.dep_fname}</TableCell>
                    <TableCell>{dep.dep_lname}</TableCell>
                    <TableCell>{dep.dep_sex}</TableCell>
                    <TableCell>{dep.dep_birthdate}</TableCell>
                    <TableCell>{dep.dep_link}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={!isEditing}
                          onClick={() => onDisplayDependent(dep)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={!isEditing}
                          className="text-red-600"
                          onClick={() => onDeleteDependent(dep.dep_code)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="flex gap-4 justify-end pt-6">
              <Button
                onClick={onModifie}
                disabled={isEditing}
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
              >
                {t("Modifie")}
              </Button>
              <Button
                onClick={onSave}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
              >
                {t("Sauvegarde")}
              </Button>
              <Button
                onClick={onClose}
                disabled={isEditing}
                variant="outline"
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}
              >
                {t("Ferme")}
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
