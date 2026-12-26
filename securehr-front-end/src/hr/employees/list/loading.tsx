import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function EmployeeListLoading() {
  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8">
      <div className="max-w-full">
        <div className="mb-8">
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-4 w-80" />
        </div>

        <Card className="p-6 mb-6 border-gray-300">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10" />
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10" />
              ))}
            </div>
          </div>
        </Card>

        <Card className="border-gray-300">
          <div className="p-6">
            <Skeleton className="h-8 w-48 mb-4" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
