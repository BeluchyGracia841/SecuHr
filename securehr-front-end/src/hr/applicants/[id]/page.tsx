"use client";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowLeft, Loader2, Plus, Trash2, Save } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  getApplicantById,
  updateApplicant,
  submitApplicantFiles,
  evaluateApplicant,
  updateApplicantStatus,
  hireApplicant,
  type Applicant,
} from "@/service/applicant-service";
import {
  getThirdReferences,
  type ThirdReference,
} from "@/service/reference-service";
import axiosInstance from "@/api/axiosInstance";
import { getApiErrorData, getApiErrorMessage } from "@/lib/api-error"
import { allowed } from "@/lib/allowed"

const REQUIRED_FILES = [
  "Carte d'identité",
  "Diplôme / certificat",
  "Casier judiciaire",
  "Certificat médical",
  "Photo d'identité",
];

// Raw row from GET /Reference/applicant/{apCode}. The backend has been seen to
// answer with either casing, hence the two spellings of the name field.
interface LinkedReferenceRow {
  trefCode: number;
  trefName?: string;
  TrefName?: string;
}

interface LinkedReference {
  trefCode: number;
  name: string;
}

export default function ModifyApplicantPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation(["hrPeople", "common"]);

  const [applicant, setApplicant] = useState<Applicant | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    height: "",
    weight: "",
    training: "À former" as "Qualifié" | "À former",
    comment: "",
  });
  const [savingInfo, setSavingInfo] = useState(false);
  const [infoError, setInfoError] = useState<string | null>(null);
  const [infoSaved, setInfoSaved] = useState(false);

  const [checkedFiles, setCheckedFiles] = useState<Record<string, boolean>>({});
  const [savingFiles, setSavingFiles] = useState(false);
  const [filesSaved, setFilesSaved] = useState(false);

  const [writtenScore, setWrittenScore] = useState("");
  const [physicalTest, setPhysicalTest] = useState("");
  const [healthStatus, setHealthStatus] = useState("Apte");
  const [finalStatus, setFinalStatus] =
    useState<Applicant["status"]>("Éligible");
  const [savingEval, setSavingEval] = useState(false);
  const [evalSaved, setEvalSaved] = useState(false);
  const [hiring, setHiring] = useState(false);
  const [hireOpen, setHireOpen] = useState(false);
  const [hireError, setHireError] = useState("");
  const [hireForm, setHireForm] = useState({
    amount: "",
    type: "Mois",
    frequency: "Mensuel",
    hiringDate: new Date().toISOString().slice(0, 10),
  });

  const [thirdReferences, setThirdReferences] = useState<ThirdReference[]>([]);
  const [linkedReferences, setLinkedReferences] = useState<LinkedReference[]>(
    [],
  );
  const [selectedReference, setSelectedReference] = useState("");

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      try {
        const data = await getApplicantById(id);
        setApplicant(data);
        setForm({
          firstName: data.firstName,
          lastName: data.lastName,
          height: data.height,
          weight: data.weight,
          training: data.training,
          comment: data.comment || "",
        });
        setFinalStatus(data.status);
      } catch (err) {
        console.error("Erreur de chargement de l'aspirant:", err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    load();

    if (allowed("hrRead")) getThirdReferences()
      .then(setThirdReferences)
      .catch(() => setThirdReferences([]));

    axiosInstance
      .get(`/Reference/applicant/${id}`)
      .then((res) => {
        const items = res.data?.data?.items ?? res.data?.data ?? [];
        setLinkedReferences(
          items.map((r: LinkedReferenceRow) => ({
            trefCode: r.trefCode,
            name: r.trefName || r.TrefName || "Référence",
          })),
        );
      })
      .catch(() => setLinkedReferences([]));
  }, [id]);

  const handleSaveInfo = async () => {
    if (!id) return;
    setSavingInfo(true);
    setInfoError(null);
    try {
      await updateApplicant(id, {
        firstName: form.firstName,
        lastName: form.lastName,
        height: form.height,
        weight: form.weight,
        training: form.training,
        comment: form.comment,
      });
      setInfoSaved(true);
      setTimeout(() => setInfoSaved(false), 3000);
    } catch (err) {
      const responseData = getApiErrorData(err);
      let message = responseData?.message;
      if (!message && responseData?.errors) {
        message = Object.values(responseData.errors as Record<string, string[]>)
          .flat()
          .join(" ");
      }
      setInfoError(message || t("Erreur lors de la sauvegarde."));
    } finally {
      setSavingInfo(false);
    }
  };

  const handleSaveFiles = async () => {
    if (!id) return;
    setSavingFiles(true);
    try {
      const fileList = Object.entries(checkedFiles)
        .filter(([, checked]) => checked)
        .map(([name]) => name)
        .join(",");
      await submitApplicantFiles(id, fileList);
      setFilesSaved(true);
      setTimeout(() => setFilesSaved(false), 3000);
    } catch (err) {
      console.error("Erreur lors de la soumission des fichiers:", err);
      alert(
        getApiErrorMessage(err, t("Erreur lors de la soumission des documents.")),
      );
    } finally {
      setSavingFiles(false);
    }
  };

  const handleSaveEvaluation = async () => {
    if (!id) return;
    setSavingEval(true);
    try {
      await evaluateApplicant(
        id,
        Number(writtenScore) || 0,
        Number(physicalTest) || 0,
        healthStatus,
      );
      await updateApplicantStatus(id, finalStatus);
      setApplicant((prev) => (prev ? { ...prev, status: finalStatus } : prev));
      setEvalSaved(true);
      setTimeout(() => setEvalSaved(false), 3000);
    } catch (err) {
      console.error("Erreur lors de l'évaluation:", err);
      alert(
        getApiErrorMessage(err, t("Erreur lors de l'enregistrement de l'évaluation.")),
      );
    } finally {
      setSavingEval(false);
    }
  };

  // L'embauche fixe le salaire en même temps : le backend la refuse sans, pour
  // qu'un employé ne puisse pas exister sans de quoi le payer.
  const handleHire = async () => {
    if (!id) return;
    const amount = Number(hireForm.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setHireError(t("Le salaire doit être supérieur à zéro."));
      return;
    }
    setHireError("");
    setHiring(true);
    try {
      const empCode = await hireApplicant(id, {
        amount,
        type: hireForm.type,
        frequency: hireForm.frequency,
        hiringDate: hireForm.hiringDate || undefined,
      });
      setHireOpen(false);
      // On arrive directement sur la fiche créée plutôt que sur la liste.
      navigate(empCode ? `/hr/employees/modify/${empCode}` : "/hr/employees/list");
    } catch (err) {
      console.error("Erreur lors de l'embauche:", err);
      setHireError(getApiErrorMessage(err, t("Erreur lors de l'embauche.")));
    } finally {
      setHiring(false);
    }
  };

  const handleAddReference = async () => {
    if (!id || !selectedReference) return;
    const trefCode = Number(selectedReference);
    const ref = thirdReferences.find((r) => r.trefCode === trefCode);
    if (!ref) return;
    try {
      await axiosInstance.post(`/Applicant/${id}/reference/${trefCode}`);
      setLinkedReferences([
        ...linkedReferences,
        { trefCode, name: ref.fullName },
      ]);
      setSelectedReference("");
    } catch (err) {
      alert(
        getApiErrorMessage(err, t("Erreur lors de l'ajout de la référence.")),
      );
    }
  };

  const handleRemoveReference = async (trefCode: number) => {
    if (!id) return;
    try {
      await axiosInstance.delete(`/Applicant/${id}/reference/${trefCode}`);
      setLinkedReferences(
        linkedReferences.filter((r) => r.trefCode !== trefCode),
      );
    } catch (err) {
      alert(
        getApiErrorMessage(err, t("Erreur lors du retrait de la référence.")),
      );
    }
  };

  if (loading) {
    return <div className="min-h-screen p-8 text-gray-600">{t("Chargement...")}</div>;
  }

  if (notFound || !applicant) {
    return (
      <div className="min-h-screen p-8">
        <p className="text-red-600 mb-4">{t("Aspirant introuvable.")}</p>
        <Button
          onClick={() => navigate("/hr/applicants/list")}
          variant="outline"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t("Retour à la liste")}
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button
            onClick={() => navigate("/hr/applicants/list")}
            variant="outline"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t("Retour")}
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">
              {applicant.firstName} {applicant.lastName}
            </h1>
            <p className="text-sm text-gray-500">
              {t("Code: {{code}} • Statut actuel: {{status}}", { code: applicant.code, status: applicant.status })}
            </p>
          </div>
        </div>

        <Tabs defaultValue="info" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="info">{t("Informations")}</TabsTrigger>
            <TabsTrigger value="dossier">{t("Dossier")}</TabsTrigger>
            <TabsTrigger value="test">{t("Test / Évaluation")}</TabsTrigger>
            <TabsTrigger value="references">{t("Références")}</TabsTrigger>
          </TabsList>

          <TabsContent
            value="info"
            className="bg-white rounded-lg border p-6 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t("Prénom")}</Label>
                <Input
                  value={form.firstName}
                  onChange={(e) =>
                    setForm({ ...form, firstName: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>{t("Nom")}</Label>
                <Input
                  value={form.lastName}
                  onChange={(e) =>
                    setForm({ ...form, lastName: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>{t("Taille (cm)")}</Label>
                <Input
                  value={form.height}
                  onChange={(e) => setForm({ ...form, height: e.target.value })}
                />
              </div>
              <div>
                <Label>{t("Poids (kg)")}</Label>
                <Input
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                />
              </div>
              <div>
                <Label>{t("Formation")}</Label>
                <Select
                  value={form.training}
                  onValueChange={(v) =>
                    setForm({ ...form, training: v as "Qualifié" | "À former" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Qualifié">{t("Qualifié")}</SelectItem>
                    <SelectItem value="À former">{t("À former")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>{t("Commentaire")}</Label>
              <Textarea
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
              />
            </div>

            {infoError && <p className="text-red-600 text-sm">{infoError}</p>}
            {infoSaved && (
              <p className="text-green-600 text-sm">
                {t("Informations enregistrées avec succès.")}
              </p>
            )}

            <Button
              onClick={handleSaveInfo}
              disabled={savingInfo}
              className="bg-[#ff6600] hover:bg-[#ff5500] text-white"
            >
              {savingInfo ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {t("Sauvegarder")}
            </Button>
          </TabsContent>

          <TabsContent
            value="dossier"
            className="bg-white rounded-lg border p-6 space-y-4"
          >
            <p className="text-sm text-gray-600 mb-2">
              {t("Cochez les documents reçus pour cet aspirant.")}
            </p>
            {REQUIRED_FILES.map((file) => (
              <div
                key={file}
                className="flex items-center gap-3 p-2 border-b border-gray-100"
              >
                <Checkbox
                  checked={!!checkedFiles[file]}
                  onCheckedChange={(checked) =>
                    setCheckedFiles((prev) => ({ ...prev, [file]: !!checked }))
                  }
                />
                <span>{t(file)}</span>
              </div>
            ))}

            {filesSaved && (
              <p className="text-green-600 text-sm">
                {t("Documents mis à jour avec succès.")}
              </p>
            )}

            <Button
              onClick={handleSaveFiles}
              disabled={savingFiles}
              className="bg-[#ff6600] hover:bg-[#ff5500] text-white"
            >
              {savingFiles ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {t("Sauvegarder le dossier")}
            </Button>
          </TabsContent>

          <TabsContent
            value="test"
            className="bg-white rounded-lg border p-6 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t("Note test écrit (/100)")}</Label>
                <Input
                  type="number"
                  value={writtenScore}
                  onChange={(e) => setWrittenScore(e.target.value)}
                />
              </div>
              <div>
                <Label>{t("Note test physique (/100)")}</Label>
                <Input
                  type="number"
                  value={physicalTest}
                  onChange={(e) => setPhysicalTest(e.target.value)}
                />
              </div>
              <div>
                <Label>{t("État de santé")}</Label>
                <Select value={healthStatus} onValueChange={setHealthStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Apte">{t("Apte")}</SelectItem>
                    <SelectItem value="Inapte">{t("Inapte")}</SelectItem>
                    <SelectItem value="En observation">
                      {t("En observation")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t("Statut final")}</Label>
                <Select
                  value={finalStatus}
                  onValueChange={(v) =>
                    setFinalStatus(v as Applicant["status"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Éligible">{t("Éligible")}</SelectItem>
                    <SelectItem value="Non-éligible">{t("Non-éligible")}</SelectItem>
                    <SelectItem value="Abandon">{t("Abandon")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {evalSaved && (
              <p className="text-green-600 text-sm">
                {t("Évaluation enregistrée avec succès.")}
              </p>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleSaveEvaluation}
                disabled={savingEval}
                className="bg-[#ff6600] hover:bg-[#ff5500] text-white"
              >
                {savingEval ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {t("Sauvegarder l'évaluation")}
              </Button>

              {applicant.status === "Éligible" && (
                <Button
                  onClick={() => {
                    setHireError("");
                    setHireOpen(true);
                  }}
                  disabled={hiring}
                  variant="outline"
                  className="border-green-600 text-green-700"
                >
                  {hiring && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {t("Embaucher")}
                </Button>
              )}
            </div>
          </TabsContent>

          <TabsContent
            value="references"
            className="bg-white rounded-lg border p-6 space-y-4"
          >
            <div className="flex gap-3">
              <Select
                value={selectedReference}
                onValueChange={setSelectedReference}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder={t("Sélectionnez une référence")} />
                </SelectTrigger>
                <SelectContent>
                  {thirdReferences.map((ref) => (
                    <SelectItem key={ref.trefCode} value={String(ref.trefCode)}>
                      {ref.fullName} — {ref.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={handleAddReference}
                disabled={!selectedReference}
                variant="outline"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t("Ajouter")}
              </Button>
            </div>

            {linkedReferences.length === 0 ? (
              <p className="text-sm text-gray-500">
                {t("Aucune référence liée pour l'instant.")}
              </p>
            ) : (
              <div className="space-y-2">
                {linkedReferences.map((ref) => (
                  <div
                    key={ref.trefCode}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <span>{ref.name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveReference(ref.trefCode)}
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Embauche : le salaire est demandé ici, pas après coup. */}
      <Dialog open={hireOpen} onOpenChange={setHireOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("Embaucher cet aspirant")}</DialogTitle>
            <DialogDescription>
              {t(
                "L'aspirant devient un employé. Son salaire est fixé maintenant : sans lui, la paie ne pourra pas le payer.",
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hire-amount">{t("Salaire *")}</Label>
              <Input
                id="hire-amount"
                type="number"
                min="0"
                step="any"
                value={hireForm.amount}
                onChange={(e) =>
                  setHireForm({ ...hireForm, amount: e.target.value })
                }
                placeholder={t("Ex: 30000")}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{t("Type")}</Label>
                <Select
                  value={hireForm.type}
                  onValueChange={(value) =>
                    setHireForm({ ...hireForm, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mois">{t("Mois")}</SelectItem>
                    <SelectItem value="Jour">{t("Jour")}</SelectItem>
                    <SelectItem value="Heure">{t("Heure")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t("Paiement")}</Label>
                <Select
                  value={hireForm.frequency}
                  onValueChange={(value) =>
                    setHireForm({ ...hireForm, frequency: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mensuel">{t("Mensuel")}</SelectItem>
                    <SelectItem value="Quinzaine">{t("Quinzaine")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {hireForm.type === "Mois" && hireForm.frequency === "Quinzaine" && (
              <p className="text-xs text-muted-foreground">
                {t(
                  "Salaire mensuel payé à la quinzaine : chaque paie versera la moitié du montant.",
                )}
              </p>
            )}

            <div className="space-y-2">
              <Label htmlFor="hire-date">{t("Date d'embauche")}</Label>
              <Input
                id="hire-date"
                type="date"
                value={hireForm.hiringDate}
                onChange={(e) =>
                  setHireForm({ ...hireForm, hiringDate: e.target.value })
                }
              />
            </div>

            {hireError && <p className="text-sm text-red-600">{hireError}</p>}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setHireOpen(false)}
              disabled={hiring}
            >
              {t("Annuler", { ns: "common" })}
            </Button>
            <Button
              onClick={handleHire}
              disabled={hiring}
              className="bg-[#ff6600] hover:bg-[#ff5500] text-white"
            >
              {hiring && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {t("Embaucher")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
