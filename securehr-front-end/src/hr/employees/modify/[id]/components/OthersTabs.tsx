import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface OthersTabsProps {
  isEditing: boolean
  onModifie: () => void
  onSave: () => void
  onClose: () => void
}

export function OthersTabs({ isEditing, onModifie, onSave, onClose }: OthersTabsProps) {
  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
      <Tabs defaultValue="sanctions">
        <TabsList>
          <TabsTrigger value="sanctions">Sanctions</TabsTrigger>
          <TabsTrigger value="leaves">Gestion des Congés</TabsTrigger>
          <TabsTrigger value="departure">Départ/Cessation</TabsTrigger>
        </TabsList>

        <TabsContent value="sanctions">
          <div className="space-y-6">
            <p className="text-gray-600">Sanctions content coming soon...</p>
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

        <TabsContent value="leaves">
          <div className="space-y-6">
            <p className="text-gray-600">Leave management content coming soon...</p>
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

        <TabsContent value="departure">
          <div className="space-y-6">
            <p className="text-gray-600">Departure/Cessation content coming soon...</p>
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
