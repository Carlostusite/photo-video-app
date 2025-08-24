import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { UserIcon, Mail, Calendar, Shield, Edit, FolderOpen, FileImage } from "lucide-react"
import Link from "next/link"

export default async function ProfilePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  // Get profile with project and media counts
  const [{ data: profile }, { count: projectCount }, { count: mediaCount }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("media_files").select("*", { count: "exact", head: true }).eq("user_id", user.id),
  ])

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-semibold">Mi Perfil</h1>
          <Button asChild>
            <Link href="/profile/edit">
              <Edit className="mr-2 h-4 w-4" />
              Editar perfil
            </Link>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-6">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={profile?.avatar_url || "/placeholder.svg"} alt={profile?.full_name || user.email} />
                <AvatarFallback className="text-lg">
                  {profile?.full_name ? getInitials(profile.full_name) : <UserIcon className="h-8 w-8" />}
                </AvatarFallback>
              </Avatar>
            </div>
            <CardTitle>{profile?.full_name || "Usuario"}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
            {profile?.bio && <p className="text-sm text-muted-foreground mt-2">{profile.bio}</p>}
          </CardHeader>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Información de la cuenta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Miembro desde</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(user.created_at).toLocaleDateString("es-ES")}
                  </p>
                </div>
              </div>

              {profile?.role && (
                <div className="flex items-center gap-3">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Rol</p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {profile.role === "admin" ? "Administrador" : "Usuario"}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Estadísticas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <FolderOpen className="h-4 w-4 text-blue-600" />
                <div>
                  <p className="text-sm font-medium">Proyectos creados</p>
                  <p className="text-sm text-muted-foreground">{projectCount || 0} proyectos</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <FileImage className="h-4 w-4 text-purple-600" />
                <div>
                  <p className="text-sm font-medium">Archivos subidos</p>
                  <p className="text-sm text-muted-foreground">{mediaCount || 0} archivos</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Configuración de cuenta</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
              <Link href="/profile/edit">
                <Edit className="mr-2 h-4 w-4" />
                Editar perfil
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start bg-transparent">
              Cambiar contraseña
            </Button>
            <Button variant="destructive" className="w-full justify-start">
              Eliminar cuenta
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
