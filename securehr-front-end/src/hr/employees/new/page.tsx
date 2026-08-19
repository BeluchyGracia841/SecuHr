import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createEmployee } from "@/service/employe-service";
import axios from "axios";

interface EmployeeFormData {
  emp_code: string;
  emp_firstname: string;
  emp_lastname: string;
  emp_phone1: string;
  emp_phone2?: string;
  emp_email?: string;
  emp_bloodg: string;
  emp_mstatus: string;
  emp_id: string;
  emp_id_type: string;
  emp_sex: string;
  emp_hiring_date: string;
  emp_birth_date: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function NewEmployeePage() {
  const { t } = useTranslation(["hrEmployees", "common"]);
  const navigate = useNavigate();
  const [formData, setFormData] = useState<EmployeeFormData>({
    emp_code: "",
    emp_firstname: "",
    emp_lastname: "",
    emp_phone1: "",
    emp_phone2: "",
    emp_email: "",
    emp_bloodg: "",
    emp_mstatus: "",
    emp_id: "",
    emp_id_type: "",
    emp_sex: "",
    emp_hiring_date: "",
    emp_birth_date: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Required fields
    if (!formData.emp_code.trim()) newErrors.emp_code = t("Code requis");
    if (!formData.emp_firstname.trim())
      newErrors.emp_firstname = t("Prénom requis");
    if (!formData.emp_lastname.trim()) newErrors.emp_lastname = t("Nom requis");
    if (!formData.emp_phone1.trim()) newErrors.emp_phone1 = t("Téléphone requis");
    if (!formData.emp_bloodg) newErrors.emp_bloodg = t("Groupe sanguin requis");
    if (!formData.emp_mstatus)
      newErrors.emp_mstatus = t("Statut matrimonial requis");
    if (!formData.emp_id.trim()) newErrors.emp_id = t("ID requis");
    if (!formData.emp_id_type) newErrors.emp_id_type = t("Type ID requis");
    if (!formData.emp_sex) newErrors.emp_sex = t("Sexe requis");
    if (!formData.emp_hiring_date)
      newErrors.emp_hiring_date = t("Date d'emploi requise");
    if (!formData.emp_birth_date)
      newErrors.emp_birth_date = t("Date de naissance requise");

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setSaveError(null);
    try {
      await createEmployee({ ...formData, emp_status: "Actif" });
      setSaved(true);
    } catch (err: unknown) {
      const message =
        (axios.isAxiosError(err) && err.response?.data?.message) ||
        t("Erreur lors de la création de l'employé");
      setSaveError(message);
    }
  };

  const handleIgnore = () => {
    navigate("/hr/employees/list");
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#111827] mb-2">
            {t("Nouvel Employé")}
          </h1>
          <p className="text-gray-600">
            {t("Ajouter un nouvel employé à la base de données")}
          </p>
        </div>

        <Card className="p-8 border-gray-300">
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Code Employé *")}
                </label>
                <Input
                  value={formData.emp_code}
                  onChange={(e) =>
                    handleInputChange("emp_code", e.target.value)
                  }
                  placeholder="EMP001"
                  className={`${errors.emp_code ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.emp_code && (
                  <p className="text-red-500 text-sm mt-1">
                    {t("Champ vide ou saisie invalide.")}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Prénom *")}
                </label>
                <Input
                  value={formData.emp_firstname}
                  onChange={(e) =>
                    handleInputChange("emp_firstname", e.target.value)
                  }
                  placeholder="Jean"
                  className={`${errors.emp_firstname ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.emp_firstname && (
                  <p className="text-red-500 text-sm mt-1">
                    {t("Champ vide ou saisie invalide.")}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Nom *")}
                </label>
                <Input
                  value={formData.emp_lastname}
                  onChange={(e) =>
                    handleInputChange("emp_lastname", e.target.value)
                  }
                  placeholder="Dupont"
                  className={`${errors.emp_lastname ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.emp_lastname && (
                  <p className="text-red-500 text-sm mt-1">
                    {t("Champ vide ou saisie invalide.")}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Téléphone 1 *")}
                </label>
                <Input
                  value={formData.emp_phone1}
                  onChange={(e) =>
                    handleInputChange("emp_phone1", e.target.value)
                  }
                  placeholder="+33612345678"
                  className={`${errors.emp_phone1 ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.emp_phone1 && (
                  <p className="text-red-500 text-sm mt-1">
                    {t("Champ vide ou saisie invalide.")}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Téléphone 2")}
                </label>
                <Input
                  value={formData.emp_phone2 || ""}
                  onChange={(e) =>
                    handleInputChange("emp_phone2", e.target.value)
                  }
                  placeholder="+33612345679"
                  className="border-gray-300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Email")}
                </label>
                <Input
                  value={formData.emp_email || ""}
                  onChange={(e) =>
                    handleInputChange("emp_email", e.target.value)
                  }
                  placeholder="jean@example.com"
                  type="email"
                  className="border-gray-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Groupe Sanguin *")}
                </label>
                <Select
                  value={formData.emp_bloodg}
                  onValueChange={(value) =>
                    handleInputChange("emp_bloodg", value)
                  }
                >
                  <SelectTrigger
                    className={`${errors.emp_bloodg ? "border-red-500" : "border-gray-300"}`}
                  >
                    <SelectValue placeholder={t("Sélectionner...")} />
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
                {errors.emp_bloodg && (
                  <p className="text-red-500 text-sm mt-1">
                    {t("Champ vide ou saisie invalide.")}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Statut Matrimonial *")}
                </label>
                <Select
                  value={formData.emp_mstatus}
                  onValueChange={(value) =>
                    handleInputChange("emp_mstatus", value)
                  }
                >
                  <SelectTrigger
                    className={`${errors.emp_mstatus ? "border-red-500" : "border-gray-300"}`}
                  >
                    <SelectValue placeholder={t("Sélectionner...")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Marié(e)">{t("Marié(e)")}</SelectItem>
                    <SelectItem value="Célibataire">{t("Célibataire")}</SelectItem>
                    <SelectItem value="Veuf(ve)">{t("Veuf(ve)")}</SelectItem>
                    <SelectItem value="Union Libre">{t("Union Libre")}</SelectItem>
                    <SelectItem value="Divorcé(e)">{t("Divorcé(e)")}</SelectItem>
                    <SelectItem value="Séparé(e)">{t("Séparé(e)")}</SelectItem>
                  </SelectContent>
                </Select>
                {errors.emp_mstatus && (
                  <p className="text-red-500 text-sm mt-1">
                    {t("Champ vide ou saisie invalide.")}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Numéro d'identité *")}
                </label>
                <Input
                  value={formData.emp_id}
                  onChange={(e) => handleInputChange("emp_id", e.target.value)}
                  placeholder="123456789ABC"
                  className={`${errors.emp_id ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.emp_id && (
                  <p className="text-red-500 text-sm mt-1">
                    {t("Champ vide ou saisie invalide.")}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Type d'identité *")}
                </label>
                <Select
                  value={formData.emp_id_type}
                  onValueChange={(value) =>
                    handleInputChange("emp_id_type", value)
                  }
                >
                  <SelectTrigger
                    className={`${errors.emp_id_type ? "border-red-500" : "border-gray-300"}`}
                  >
                    <SelectValue placeholder={t("Sélectionner...")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Passeport">{t("Passeport")}</SelectItem>
                    <SelectItem value="Permis de Conduire">
                      {t("Permis de Conduire")}
                    </SelectItem>
                    <SelectItem value="Numéro Social">{t("Numéro Social")}</SelectItem>
                    <SelectItem value="Numéro Fiscal">{t("Numéro Fiscal")}</SelectItem>
                  </SelectContent>
                </Select>
                {errors.emp_id_type && (
                  <p className="text-red-500 text-sm mt-1">
                    {t("Champ vide ou saisie invalide.")}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Sexe *")}
                </label>
                <Select
                  value={formData.emp_sex}
                  onValueChange={(value) => handleInputChange("emp_sex", value)}
                >
                  <SelectTrigger
                    className={`${errors.emp_sex ? "border-red-500" : "border-gray-300"}`}
                  >
                    <SelectValue placeholder={t("Sélectionner...")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Homme">{t("Homme")}</SelectItem>
                    <SelectItem value="Femme">{t("Femme")}</SelectItem>
                  </SelectContent>
                </Select>
                {errors.emp_sex && (
                  <p className="text-red-500 text-sm mt-1">
                    {t("Champ vide ou saisie invalide.")}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  {t("Date d'embauche *")}
                </label>
                <Input
                  value={formData.emp_hiring_date}
                  onChange={(e) =>
                    handleInputChange("emp_hiring_date", e.target.value)
                  }
                  type="date"
                  className={`${errors.emp_hiring_date ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.emp_hiring_date && (
                  <p className="text-red-500 text-sm mt-1">
                    {t("Champ vide ou saisie invalide.")}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">
                {t("Date de naissance *")}
              </label>
              <Input
                value={formData.emp_birth_date}
                onChange={(e) =>
                  handleInputChange("emp_birth_date", e.target.value)
                }
                type="date"
                className={`${errors.emp_birth_date ? "border-red-500" : "border-gray-300"}`}
              />
              {errors.emp_birth_date && (
                <p className="text-red-500 text-sm mt-1">
                  {t("Champ vide ou saisie invalide.")}
                </p>
              )}
            </div>

            {saved && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                {t("Employé sauvegardé avec succès!")}
              </div>
            )}

            <div className="flex gap-4 justify-end pt-6">
              <Button
                onClick={handleIgnore}
                variant="outline"
                className="text-[#111827] border-gray-300 bg-transparent"
              >
                {t("Ignore")}
              </Button>
              {saveError && (
                <p className="text-red-500 text-sm mb-4">{saveError}</p>
              )}
              <Button
                onClick={handleSave}
                className="bg-[#ff6600] hover:bg-[#e55a00] text-white"
              >
                {t("Sauvegarde")}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
