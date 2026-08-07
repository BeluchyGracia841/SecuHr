import { Card } from "@/components/ui/card"

export default function ModifyEmployeeLoading() {
  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <div className="h-10 bg-gray-300 rounded w-64 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-96"></div>
        </div>

        <Card className="p-8 border-gray-300">
          <div className="space-y-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="grid grid-cols-2 gap-6">
                <div>
                  <div className="h-4 bg-gray-300 rounded w-32 mb-2"></div>
                  <div className="h-10 bg-gray-200 rounded"></div>
                </div>
                <div>
                  <div className="h-4 bg-gray-300 rounded w-32 mb-2"></div>
                  <div className="h-10 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
