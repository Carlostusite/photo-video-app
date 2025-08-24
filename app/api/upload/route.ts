import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Verify authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const projectId = formData.get("projectId") as string

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (!projectId) {
      return NextResponse.json({ error: "Project ID required" }, { status: 400 })
    }

    // Verify project ownership
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("user_id", user.id)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: "Project not found or access denied" }, { status: 403 })
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
      "video/mp4",
      "video/avi",
      "video/mov",
      "video/wmv",
      "video/webm",
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: "File type not supported" }, { status: 400 })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const fileExtension = file.name.split(".").pop()
    const uniqueFilename = `${user.id}/${projectId}/${timestamp}-${file.name}`

    // Upload to Vercel Blob
    const blob = await put(uniqueFilename, file, {
      access: "public",
    })

    // Determine file type
    const fileType = file.type.startsWith("image/") ? "image" : "video"

    // Save to database
    const { data: mediaFile, error: dbError } = await supabase
      .from("media_files")
      .insert({
        project_id: projectId,
        user_id: user.id,
        filename: file.name,
        file_url: blob.url,
        file_type: fileType,
        file_size: file.size,
        mime_type: file.type,
      })
      .select()
      .single()

    if (dbError) {
      // If database save fails, try to delete the uploaded file
      try {
        await fetch(blob.url, { method: "DELETE" })
      } catch (cleanupError) {
        console.error("Failed to cleanup uploaded file:", cleanupError)
      }
      return NextResponse.json({ error: "Failed to save file info" }, { status: 500 })
    }

    return NextResponse.json({
      id: mediaFile.id,
      url: blob.url,
      filename: file.name,
      size: file.size,
      type: file.type,
      fileType: fileType,
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
