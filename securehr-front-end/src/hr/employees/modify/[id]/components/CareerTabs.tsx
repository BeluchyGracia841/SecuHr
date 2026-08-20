import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface CareerTabsProps {
  isEditing: boolean
  onModifie: () => void
  onSave: () => void
  onClose: () => void
}

export function CareerTabs({ isEditing, onModifie, onSave, onClose }: CareerTabsProps) {
  const { t } = useTranslation(["hrEmployees", "common"])
  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
      <Tabs defaultValue="qualifications">
        <TabsList>
          <TabsTrigger value="qualifications">{t("Formation")}</TabsTrigger>
          <TabsTrigger value="experiences">{t("Expériences")}</TabsTrigger>
          <TabsTrigger value="onboarding">{t("Intégration")}</TabsTrigger>
          <TabsTrigger value="promotions">{t("Promotions")}</TabsTrigger>
        </TabsList>

        <TabsContent value="qualifications">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Qualifications content coming soon...")}</p>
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

        <TabsContent value="experiences">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Experiences content coming soon...")}</p>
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

        <TabsContent value="onboarding">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Onboarding content coming soon...")}</p>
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

        <TabsContent value="promotions">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Promotions content coming soon...")}</p>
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
