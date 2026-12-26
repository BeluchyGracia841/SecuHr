
import { useTranslation } from "react-i18next"
import { Card, CardContent, CardHeader } from "../../../../components/ui/card"
import SharedHeader from "../../../../components/primary-header"
import { Skeleton } from "../../../../components/ui/skeleton"

export default function ModifyLoanLoading() {
  const { t } = useTranslation(["settings", "common"])
  return (
    <div className="min-h-screen bg-gray-50">
      <SharedHeader title={t("Modifier Prêt et Avance sur Salaire")} userRole="admin" />

      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <Skeleton className="h-8 w-96" />
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-32 w-full" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
              <div className="flex justify-end space-x-4">
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-10 w-32" />
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
