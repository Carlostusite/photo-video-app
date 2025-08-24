import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, FolderOpen, FileImage, HardDrive } from "lucide-react"

export async function StatsCards() {
  const supabase = await createClient()

  // Get statistics
  const [{ count: totalUsers }, { count: totalProjects }, { count: totalFiles }, { data: storageData }] =
    await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("projects").select("*", { count: "exact", head: true }),
      supabase.from("media_files").select("*", { count: "exact", head: true }),
      supabase.from("media_files").select("file_size"),
    ])

  // Calculate total storage used
  const totalStorage = storageData?.reduce((acc, file) => acc + (file.file_size || 0), 0) || 0
  const storageInMB = (totalStorage / (1024 * 1024)).toFixed(1)

  const stats = [
    {
      title: "Total Usuarios",
      value: totalUsers || 0,
      description: "Usuarios registrados",
      icon: Users,
      color: "text-blue-600",
    },
    {
      title: "Total Proyectos",
      value: totalProjects || 0,
      description: "Proyectos creados",
      icon: FolderOpen,
      color: "text-green-600",
    },
    {
      title: "Archivos Multimedia",
      value: totalFiles || 0,
      description: "Fotos y videos subidos",
      icon: FileImage,
      color: "text-purple-600",
    },
    {
      title: "Almacenamiento",
      value: `${storageInMB} MB`,
      description: "Espacio utilizado",
      icon: HardDrive,
      color: "text-orange-600",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <Icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
