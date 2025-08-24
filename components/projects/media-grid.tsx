import { createClient } from "@/lib/supabase/server"
import { MediaCard } from "./media-card"
import { FileText } from "lucide-react"

interface MediaGridProps {
  projectId: string
  userId: string
}

export async function MediaGrid({ projectId, userId }: MediaGridProps) {
  const supabase = await createClient()

  const { data: mediaFiles, error } = await supabase
    .from("media_files")
    .select("*")
    .eq("project_id", projectId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching media files:", error)
    return <div>Error cargando archivos</div>
  }

  if (!mediaFiles || mediaFiles.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium mb-2">No hay archivos aún</h3>
        <p className="text-muted-foreground">Sube tus primeras fotos y videos para comenzar</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {mediaFiles.map((file) => (
        <MediaCard key={file.id} file={file} />
      ))}
    </div>
  )
}
