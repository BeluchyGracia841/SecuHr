import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface OthersTabsProps {
  isEditing: boolean
  onModifie: () => void
  onSave: () => void
  onClose: () => void
}

export function OthersTabs({ isEditing, onModifie, onSave, onClose }: OthersTabsProps) {
  const { t } = useTranslation(["hrEmployees", "common"])
  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
      <Tabs defaultValue="sanctions">
        <TabsList>
          <TabsTrigger value="sanctions">{t("Sanctions")}</TabsTrigger>
          <TabsTrigger value="leaves">{t("Gestion des Congés")}</TabsTrigger>
          <TabsTrigger value="departure">{t("Départ/Cessation")}</TabsTrigger>
        </TabsList>

        <TabsContent value="sanctions">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Sanctions content coming soon...")}</p>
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

        <TabsContent value="leaves">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Leave management content coming soon...")}</p>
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

        <TabsContent value="departure">
          <div className="space-y-6">
            <p className="text-gray-600">{t("Departure/Cessation content coming soon...")}</p>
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
