import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface ProfilePopupProps {
    open: boolean
    onClose: () => void
    user: {
        name: string
        email: string
        role: string
        avatar?: string
    }
}

export default function ProfilePopup({ open, onClose, user }: ProfilePopupProps) {
    const [name, setName] = useState(user.name)
    const [email, setEmail] = useState(user.email)
    const [role, setRole] = useState(user.role)
    const [avatar, setAvatar] = useState<File | null>(null)

    const handleSave = () => {
        // Here you would call your API to save the updated user info
        console.log({ name, email, role, avatar })
        onClose()
    }

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setAvatar(e.target.files[0])
        }
    }

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Profil de {user.name}</DialogTitle>
                </DialogHeader>

                <div className="flex flex-col items-center space-y-4 mt-4">
                    <Avatar className="w-24 h-24">
                        <AvatarImage src={avatar ? URL.createObjectURL(avatar) : user.avatar} alt={name} />
                        <AvatarFallback>{name[0]}</AvatarFallback>
                    </Avatar>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="text-sm text-gray-500"
                    />

                    <div className="w-full space-y-2">
                        <label className="text-xs font-medium text-gray-600">Nom</label>
                        <Input value={name} onChange={(e) => setName(e.target.value)} />

                        <label className="text-xs font-medium text-gray-600">Email</label>
                        <Input value={email} onChange={(e) => setEmail(e.target.value)} />

                        <label className="text-xs font-medium text-gray-600">Rôle</label>
                        <Input value={role} onChange={(e) => setRole(e.target.value)} disabled />
                    </div>
                </div>

                <DialogFooter className="mt-4 flex justify-end space-x-2">
                    <Button variant="outline" className="border-[#001f3f] text-[#001f3f] hover:bg-[#001f3f] hover:text-white bg-transparent"
                        onClick={onClose}>Annuler</Button>
                    <Button onClick={handleSave}>Enregistrer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
