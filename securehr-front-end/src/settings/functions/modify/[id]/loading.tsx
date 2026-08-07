export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ff6600] mx-auto"></div>
        <p className="mt-4 text-muted-foreground">Chargement de la fonction...</p>
      </div>
    </div>
  )
}
