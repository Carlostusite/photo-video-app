import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ProjectHeader } from "@/components/projects/project-header"
import { MediaGrid } from "@/components/projects/media-grid"
import { UploadButton } from "@/components/projects/upload-button"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { Suspense } from "react"

interface ProjectPageProps {
  params: Promise<{ id: string }>
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  // Get project details
  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (error || !project) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-background">
      <ProjectHeader project={project} />

      <main className="container mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Archivos multimedia</h2>
          <UploadButton projectId={project.id} />
        </div>

        <Suspense fallback={<LoadingSpinner />}>
          <MediaGrid projectId={project.id} userId={user.id} />
        </Suspense>
      </main>
    </div>
  )
}
