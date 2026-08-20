import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface WorkCompensationTabsProps {
  isEditing: boolean
  onModifie: () => void
  onSave: () => void
  onClose: () => void
}

export function WorkCompensationTabs({ isEditing, onModifie, onSave, onClose }: WorkCompensationTabsProps) {
  const { t } = useTranslation(["hrEmployees", "common"])
  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
      <Tabs defaultValue="assignments">
        <TabsList>
          <TabsTrigger value="assignments">{t("Affectations")}</TabsTrigger>
          <TabsTrigger value="schedule">{t("Horaire")}</TabsTrigger>
          <TabsTrigger value="salary">{t("Historique Salarial")}</TabsTrigger>
          <TabsTrigger value="loans">{t("Prêts et Avances")}</TabsTrigger>
          <TabsTrigger value="benefits">{t("Bénéfices et Avantages")}</TabsTrigger>
          <TabsTrigger value="deductions">{t("Déductions")}</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Affectations content coming soon...")}</p>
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

        <TabsContent value="schedule">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Schedule content coming soon...")}</p>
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

        <TabsContent value="salary">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Salary content coming soon...")}</p>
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

        <TabsContent value="loans">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Loans content coming soon...")}</p>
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

        <TabsContent value="benefits">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Benefits content coming soon...")}</p>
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

        <TabsContent value="deductions">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Deductions content coming soon...")}</p>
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
