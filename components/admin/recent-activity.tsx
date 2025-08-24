import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { UserIcon, FolderPlus, Upload } from "lucide-react"

export async function RecentActivity() {
  const supabase = await createClient()

  // Get recent projects
  const { data: recentProjects } = await supabase
    .from("projects")
    .select(`
      *,
      profiles(full_name, avatar_url)
    `)
    .order("created_at", { ascending: false })
    .limit(3)

  // Get recent file uploads
  const { data: recentFiles } = await supabase
    .from("media_files")
    .select(`
      *,
      profiles(full_name, avatar_url)
    `)
    .order("created_at", { ascending: false })
    .limit(3)

  const activities = [
    ...(recentProjects?.map((project) => ({
      type: "project",
      title: `Nuevo proyecto: ${project.title}`,
      user: project.profiles?.full_name || "Usuario",
      avatar: project.profiles?.avatar_url,
      time: new Date(project.created_at).toLocaleDateString("es-ES"),
      icon: FolderPlus,
    })) || []),
    ...(recentFiles?.map((file) => ({
      type: "upload",
      title: `Archivo subido: ${file.filename}`,
      user: file.profiles?.full_name || "Usuario",
      avatar: file.profiles?.avatar_url,
      time: new Date(file.created_at).toLocaleDateString("es-ES"),
      icon: Upload,
    })) || []),
  ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 5)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Actividad Reciente</CardTitle>
        <CardDescription>Últimas acciones realizadas en la aplicación</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.length > 0 ? (
          activities.map((activity, index) => {
            const Icon = activity.icon
            return (
              <div key={index} className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={activity.avatar || "/placeholder.svg"} alt={activity.user} />
                  <AvatarFallback>
                    <UserIcon className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{activity.title}</p>
                  <p className="text-xs text-muted-foreground">por {activity.user}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </div>
              </div>
            )
          })
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No hay actividad reciente</p>
        )}
      </CardContent>
    </Card>
  )
}
