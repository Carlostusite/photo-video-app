import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UserPlus, Settings, BarChart3, Shield } from "lucide-react"
import Link from "next/link"

export function QuickActions() {
  const actions = [
    {
      title: "Gestionar Usuarios",
      description: "Ver, agregar y administrar usuarios",
      icon: UserPlus,
      href: "/admin/users",
      color: "text-blue-600",
    },
    {
      title: "Configuración",
      description: "Ajustes generales de la aplicación",
      icon: Settings,
      href: "/admin/settings",
      color: "text-gray-600",
    },
    {
      title: "Reportes",
      description: "Ver estadísticas y reportes detallados",
      icon: BarChart3,
      href: "/admin/reports",
      color: "text-green-600",
    },
    {
      title: "Seguridad",
      description: "Configurar permisos y seguridad",
      icon: Shield,
      href: "/admin/security",
      color: "text-red-600",
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Acciones Rápidas</CardTitle>
        <CardDescription>Accede rápidamente a las funciones principales de administración</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <Button
              key={action.title}
              variant="outline"
              className="w-full justify-start h-auto p-4 bg-transparent"
              asChild
            >
              <Link href={action.href}>
                <div className="flex items-center gap-3">
                  <Icon className={`h-5 w-5 ${action.color}`} />
                  <div className="text-left">
                    <div className="font-medium">{action.title}</div>
                    <div className="text-sm text-muted-foreground">{action.description}</div>
                  </div>
                </div>
              </Link>
            </Button>
          )
        })}
      </CardContent>
    </Card>
  )
}
