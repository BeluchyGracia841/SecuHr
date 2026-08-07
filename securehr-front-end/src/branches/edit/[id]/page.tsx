"use client";

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Upload,
  Building2,
  ArrowLeft,
  Save,
  X,
  Edit,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBranchById, updateBranch } from "@/service/branch-service";

export default function EditBranchPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const branchId = Number(id);

  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({
    nom: "",
    adresse: "",
    telephone: "",
    telephone2: "",
    codeZone: "+1",
    email: "",
    site: "",
    type: "",
    statut: "Actif",
    logo: null as File | null,
    gestionnaire: "",
  });
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    const loadBranch = async () => {
      try {
        const branch = await getBranchById(branchId);
        setFormData({
          nom: branch.branchName,
          adresse: branch.branchAddress,
          telephone: branch.branchPhone1,
          telephone2: branch.branchPhone2 || "",
          codeZone: "+1",
          email: branch.branchEmail || "",
          site: branch.branchSite || "",
          type: branch.branchType,
          statut: branch.branchStatus,
          logo: null,
          gestionnaire: branch.branchManager,
        });
      } catch (err) {
        console.error("Erreur lors du chargement de la branche:", err);
        setError("Impossible de charger cette branche.");
      } finally {
        setLoading(false);
      }
    };
    if (branchId) loadBranch();
  }, [branchId]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setFormData((prev) => ({ ...prev, logo: file }));
  };

  const handleSave = async () => {
    if (
      !formData.nom ||
      !formData.adresse ||
      !formData.type ||
      !formData.gestionnaire
    ) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await updateBranch(branchId, {
        branchName: formData.nom,
        branchAddress: formData.adresse,
        branchPhone1: formData.telephone,
        branchPhone2: formData.telephone2 || undefined,
        branchEmail: formData.email || undefined,
        branchSite: formData.site || undefined,
        branchManager: formData.gestionnaire,
        branchType: formData.type as "Siège Social" | "Sous-bureau",
        branchStatus: formData.statut as "Actif" | "Fermé",
        branchLogo: formData.logo?.name,
      });
      alert("Branche modifiée avec succès!");
      setIsEditMode(false);
    } catch (err: unknown) {
      console.error("Erreur lors de la mise à jour:", err);
      setError(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Erreur lors de la sauvegarde.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => navigate("/branches");
  const handleEdit = () => setIsEditMode(true);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Chargement...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Button>
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">
                {!isEditMode ? "Détails de la Branche" : "Modifier la Branche"}
              </h1>
            </div>
          </div>

          <Card className="bg-card text-card-foreground shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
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
                    disabled={!isEditMode}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(v) => handleInputChange("type", v)}
                    disabled={!isEditMode}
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
                    disabled={!isEditMode}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gestionnaire">Gestionnaire *</Label>
                  <Input
                    id="gestionnaire"
                    value={formData.gestionnaire}
                    onChange={(e) =>
                      handleInputChange("gestionnaire", e.target.value)
                    }
                    disabled={!isEditMode}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    disabled={!isEditMode}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="site">Site web</Label>
                  <Input
                    id="site"
                    value={formData.site}
                    onChange={(e) => handleInputChange("site", e.target.value)}
                    disabled={!isEditMode}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Téléphone</Label>
                  <div className="flex gap-2">
                    <Select
                      value={formData.codeZone}
                      onValueChange={(v) => handleInputChange("codeZone", v)}
                      disabled={!isEditMode}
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
                      placeholder="Numéro"
                      className="flex-1"
                      disabled={!isEditMode}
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
                    disabled={!isEditMode}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="statut">Statut</Label>
                  <Select
                    value={formData.statut}
                    onValueChange={(v) => handleInputChange("statut", v)}
                    disabled={!isEditMode}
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
                    disabled={!isEditMode}
                  >
                    <Upload className="h-4 w-4" />
                    Sélectionner
                  </Button>
                  <input
                    title="logo"
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoSelect}
                    className="hidden"
                    disabled={!isEditMode}
                  />
                  {formData.logo && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {formData.logo.name}
                      </span>
                      <img
                        src={URL.createObjectURL(formData.logo)}
                        alt="Logo Preview"
                        className="h-16 w-16 object-cover rounded"
                      />
                    </div>
                  )}
                </div>
              </div>

              {error && <p className="text-red-600 text-sm">{error}</p>}

              <div className="flex justify-end gap-4 pt-6 border-t border-border">
                <Button
                  variant="outline"
                  onClick={handleClose}
                  className="flex items-center gap-2"
                >
                  <X className="h-4 w-4" />
                  Fermer
                </Button>
                {!isEditMode ? (
                  <Button
                    onClick={handleEdit}
                    className="flex items-center gap-2 bg-accent hover:bg-accent-foreground text-white"
                  >
                    <Edit className="h-4 w-4" />
                    Modifier
                  </Button>
                ) : (
                  <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex items-center gap-2 bg-success hover:bg-green-700 text-white"
                  >
                    {isSaving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Sauvegarder
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
