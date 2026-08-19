import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface CareerTabsProps {
  isEditing: boolean
  onModifie: () => void
  onSave: () => void
  onClose: () => void
}

export function CareerTabs({ isEditing, onModifie, onSave, onClose }: CareerTabsProps) {
  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
      <Tabs defaultValue="qualifications">
        <TabsList>
          <TabsTrigger value="qualifications">Formation</TabsTrigger>
          <TabsTrigger value="experiences">Expériences</TabsTrigger>
          <TabsTrigger value="onboarding">Intégration</TabsTrigger>
          <TabsTrigger value="promotions">Promotions</TabsTrigger>
        </TabsList>

        <TabsContent value="qualifications">
          <div className="space-y-6">
            <p className="text-gray-600">Qualifications content coming soon...</p>
            <div className="flex gap-4 justify-end pt-6">
              <Button
                onClick={onModifie}
                disabled={isEditing}
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
              >
                Modifie
              </Button>
              <Button
                onClick={onSave}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
              >
                Sauvegarde
              </Button>
              <Button
                onClick={onClose}
                disabled={isEditing}
                variant="outline"
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}
              >
                Ferme
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="experiences">
          <div className="space-y-6">
            <p className="text-gray-600">Experiences content coming soon...</p>
            <div className="flex gap-4 justify-end pt-6">
              <Button
                onClick={onModifie}
                disabled={isEditing}
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
              >
                Modifie
              </Button>
              <Button
                onClick={onSave}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
              >
                Sauvegarde
              </Button>
              <Button
                onClick={onClose}
                disabled={isEditing}
                variant="outline"
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}
              >
                Ferme
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="onboarding">
          <div className="space-y-6">
            <p className="text-gray-600">Onboarding content coming soon...</p>
            <div className="flex gap-4 justify-end pt-6">
              <Button
                onClick={onModifie}
                disabled={isEditing}
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
              >
                Modifie
              </Button>
              <Button
                onClick={onSave}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
              >
                Sauvegarde
              </Button>
              <Button
                onClick={onClose}
                disabled={isEditing}
                variant="outline"
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}
              >
                Ferme
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="promotions">
          <div className="space-y-6">
            <p className="text-gray-600">Promotions content coming soon...</p>
            <div className="flex gap-4 justify-end pt-6">
              <Button
                onClick={onModifie}
                disabled={isEditing}
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-[#ff6600] hover:bg-[#e55a00] text-white"}`}
              >
                Modifie
              </Button>
              <Button
                onClick={onSave}
                disabled={!isEditing}
                className={`${!isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
              >
                Sauvegarde
              </Button>
              <Button
                onClick={onClose}
                disabled={isEditing}
                variant="outline"
                className={`${isEditing ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300" : "text-[#111827] border-gray-300 bg-transparent"}`}
              >
                Ferme
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
