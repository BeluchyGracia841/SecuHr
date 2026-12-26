
import { useTranslation } from "react-i18next"
import { Card, CardContent, CardHeader } from "../../../components/ui/card"
import SharedHeader from "../../../components/primary-header"
import { Skeleton } from "../../../components/ui/skeleton"

export default function LoansListLoading() {
  const { t } = useTranslation(["settings", "common"])
  return (
    <div className="min-h-screen bg-gray-50">
      <SharedHeader title={t("Prêts et Avances sur Salaire")} userRole="admin" />

      <main className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <Skeleton className="h-8 w-96" />
              <div className="flex items-center space-x-2">
                <Skeleton className="h-10 w-32" />
                <Skeleton className="h-10 w-24" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-10 w-full mb-6" />
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
