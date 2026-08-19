"use client";

import type React from "react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, Building2, ArrowLeft, Save, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createBranch } from "@/service/branch-service";

export default function NewBranchPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nom: "",
    adresse: "",
    ville: "",
    codePostal: "",
    telephone: "",
    telephone2: "",
    codeZone: "+1",
    email: "",
    site: "",
    manager: "",
    type: "",
    statut: "Actif",
    logo: null as File | null,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const areaCodes = [
    { code: "+1", country: "Canada/USA" },
    { code: "+33", country: "France" },
    { code: "+44", country: "Royaume-Uni" },
    { code: "+49", country: "Allemagne" },
    { code: "+225", country: "Côte d'Ivoire" },
    { code: "+221", country: "Sénégal" },
    { code: "+237", country: "Cameroun" },
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, logo: file }));
    }
  };

  const handleCreate = async () => {
    if (
      !formData.nom ||
      !formData.adresse ||
      !formData.type ||
      !formData.manager ||
      !formData.telephone
    ) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await createBranch({
        branchName: formData.nom,
        branchAddress: formData.ville
          ? `${formData.adresse}, ${formData.ville}`
          : formData.adresse,
        branchPhone1: `${formData.codeZone} ${formData.telephone}`,
        branchPhone2: formData.telephone2
          ? `${formData.codeZone} ${formData.telephone2}`
          : undefined,
        branchEmail: formData.email || undefined,
        branchSite: formData.site || undefined,
        branchManager: formData.manager,
        branchType: formData.type as "Siège Social" | "Sous-bureau",
        branchStatus: formData.statut as "Actif" | "Fermé",
        // NOTE: l'upload réel du fichier logo nécessite un endpoint dédié côté backend
        // (non présent actuellement). On envoie uniquement le nom du fichier pour l'instant.
        branchLogo: formData.logo?.name,
      });

      alert("Branche créée avec succès!");
      navigate("/branches");
    } catch (err: unknown) {
      console.error("Erreur lors de la création de la branche:", err);
      setError(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Erreur lors de la création de la branche.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleIgnore = () => {
    navigate("/branches");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-[#111827] font-semibold hover:text-[#ff6600]"
            >
              <ArrowLeft className="h-4 w-4 text-[#ff6600]" />
              Retour
            </Button>
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-[#111827]" />
              <h1 className="text-2xl font-bold text-[#111827]">
                Nouvelle Branche
              </h1>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#111827]">
                <Building2 className="h-5 w-5 text-[#ff6600]" />
                Informations de la Branche
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom de la Branche *</Label>
                  <Input
                    id="nom"
                    value={formData.nom}
                    onChange={(e) => handleInputChange("nom", e.target.value)}
                    placeholder="Entrez le nom de la branche"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => handleInputChange("type", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez le type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Siège Social">Siège Social</SelectItem>
                      <SelectItem value="Sous-bureau">Sous-bureau</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adresse">Adresse *</Label>
                  <Input
                    id="adresse"
                    value={formData.adresse}
                    onChange={(e) =>
                      handleInputChange("adresse", e.target.value)
                    }
                    placeholder="Entrez l'adresse complète"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ville">Ville *</Label>
                  <Input
                    id="ville"
                    value={formData.ville}
                    onChange={(e) => handleInputChange("ville", e.target.value)}
                    placeholder="Entrez la ville"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="manager">
                    Gestionnaire (P-D.G / Administrateur) *
                  </Label>
                  <Input
                    id="manager"
                    value={formData.manager}
                    onChange={(e) =>
                      handleInputChange("manager", e.target.value)
                    }
                    placeholder="Nom complet du gestionnaire"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="site">Site web</Label>
                  <Input
                    id="site"
                    value={formData.site}
                    onChange={(e) => handleInputChange("site", e.target.value)}
                    placeholder="www.exemple.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="codePostal">Code Postal</Label>
                  <Input
                    id="codePostal"
                    value={formData.codePostal}
                    onChange={(e) =>
                      handleInputChange("codePostal", e.target.value)
                    }
                    placeholder="Entrez le code postal"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="Entrez l'adresse email"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Téléphone *</Label>
                  <div className="flex gap-2">
                    <Select
                      value={formData.codeZone}
                      onValueChange={(value) =>
                        handleInputChange("codeZone", value)
                      }
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {areaCodes.map((area) => (
                          <SelectItem key={area.code} value={area.code}>
                            {area.code} ({area.country})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      value={formData.telephone}
                      onChange={(e) =>
                        handleInputChange("telephone", e.target.value)
                      }
                      placeholder="Numéro de téléphone"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telephone2">Téléphone secondaire</Label>
                  <Input
                    id="telephone2"
                    value={formData.telephone2}
                    onChange={(e) =>
                      handleInputChange("telephone2", e.target.value)
                    }
                    placeholder="Numéro de téléphone secondaire"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="statut">Statut</Label>
                  <Select
                    value={formData.statut}
                    onValueChange={(value) =>
                      handleInputChange("statut", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Actif">Actif</SelectItem>
                      <SelectItem value="Fermé">Fermé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <Label>Logo de l'Agence</Label>
                <div className="flex items-center gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      document.getElementById("logo-upload")?.click()
                    }
                    className="flex items-center gap-2 text-[#111827] font-semibold hover:text-[#ff6600]"
                  >
                    <Upload className="h-4 w-4 text-[#ff6600]" />
                    Sélectionne
                  </Button>
                  <input
                    title="logo"
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoSelect}
                    className="hidden"
                  />
                  {formData.logo && (
                    <span className="text-sm text-gray-600">
                      Fichier sélectionné: {formData.logo.name}
                    </span>
                  )}
                </div>
              </div>

              {error && <p className="text-red-600 text-sm">{error}</p>}

              <div className="flex justify-end gap-4 pt-6 border-t">
                <Button
                  variant="outline"
                  onClick={handleIgnore}
                  className="flex items-center gap-2 bg-transparent text-[#111827] font-semibold hover:text-[#ff6600]"
                >
                  <X className="h-4 w-4 text-[#ff6600]" />
                  Ignore
                </Button>
                <Button
                  onClick={handleCreate}
                  disabled={isSaving}
                  className="flex items-center gap-2 bg-[#ff6600] hover:bg-[#ff8533] text-white font-semibold"
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Crée
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
