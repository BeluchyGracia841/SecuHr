"use client"
import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { Mail, Edit3, Send, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function InviteUserPage() {
    const [searchParams] = useSearchParams()
    const email = searchParams.get("email") || ""
    const firstName = searchParams.get("firstName") || ""
    const lastName = searchParams.get("lastName") || ""

    const [emailContent, setEmailContent] = useState("")
    const [isEditing, setIsEditing] = useState(false)
    const [isSending, setIsSending] = useState(false)
    const [charCount, setCharCount] = useState(0)

    useEffect(() => {
        const defaultContent = `Bonjour ${firstName} ${lastName},

Vous avez été invité(e) à rejoindre notre système de gestion des ressources humaines.
Pour compléter votre inscription, veuillez cliquer sur le lien suivant et créer votre nom d'utilisateur et mot de passe :
[LIEN D'ACTIVATION]
Cette invitation expire dans 48 heures.

Cordialement,
L'équipe RH`
        setEmailContent(defaultContent)
        setCharCount(defaultContent.length)
    }, [firstName, lastName])

    const handleContentChange = (value: string) => {
        if (value.length <= 400) {
            setEmailContent(value)
            setCharCount(value.length)
        }
    }

    const handleEditToggle = () => {
        setIsEditing(!isEditing)
    }

    const handleSendInvitation = async () => {
        setIsSending(true)

        try {
            const invitationData = {
                email,
                firstName,
                lastName,
                content: emailContent,
                sentAt: new Date().toISOString(),
            }

            console.log("Sending invitation:", invitationData)
 
            await new Promise((resolve) => setTimeout(resolve, 2000))

            window.location.href = "/dashboard"
        } catch (error) {
            console.error("Error sending invitation:", error)
        } finally {
            setIsSending(false)
        }
    }

    const handleCancel = async () => {
        try {
            console.log("Deleting invitation record for:", email)
            await new Promise((resolve) => setTimeout(resolve, 500))
            window.location.href = "/dashboard"
        } catch (error) {
            console.error("Error canceling invitation:", error)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto px-6 py-8">
                <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-[#001f3f]">
                            <Mail className="w-5 h-5 text-[#ff6600]" />
                            Invitation - Étape 2
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="email">Adresse électronique du destinataire</Label>
                            <Input id="email" value={email} disabled className="bg-gray-100 cursor-not-allowed" />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="content">Contenu de l'invitation</Label>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-500">{charCount}/300 caractères</span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleEditToggle}
                                        className="flex items-center gap-1 bg-transparent"
                                    >
                                        <Edit3 className="w-4 h-4" />
                                        {isEditing ? "Arrêter" : "Modifiez le texte"}
                                    </Button>
                                </div>
                            </div>

                            <Textarea
                                id="content"
                                value={emailContent}
                                onChange={(e) => handleContentChange(e.target.value)}
                                disabled={!isEditing}
                                className={`min-h-[200px] ${!isEditing ? "bg-gray-100 cursor-not-allowed" : ""} ${charCount > 300 ? "border-red-500" : ""}`}
                                placeholder="Contenu de l'invitation..."
                            />

                            {charCount > 300 && (
                                <p className="text-sm text-red-500">Le contenu ne doit pas dépasser 300 caractères.</p>
                            )}
                        </div>

                        <div className="flex gap-4 pt-6">
                            <Button
                                onClick={handleSendInvitation}
                                disabled={isSending || charCount > 300}
                                className="flex-1 bg-[#001f3f] hover:bg-[#001f3f]/90 flex items-center gap-2"
                            >
                                <Send className="w-4 h-4" />
                                {isSending ? "Envoi en cours..." : "Envoyez"}
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleCancel}
                                className="flex-1 bg-transparent flex items-center gap-2"
                                disabled={isSending}
                            >
                                <X className="w-4 h-4" />
                                Annulez
                            </Button>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <p className="text-sm text-blue-700">
                                <strong>Note :</strong> L'utilisateur recevra un email avec un lien pour compléter son inscription. Le
                                lien expire automatiquement après 48 heures.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
