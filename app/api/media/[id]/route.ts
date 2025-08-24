import { del } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const supabase = await createClient()

    // Verify authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get media file info and verify ownership
    const { data: mediaFile, error: mediaError } = await supabase
      .from("media_files")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (mediaError || !mediaFile) {
      return NextResponse.json({ error: "File not found or access denied" }, { status: 404 })
    }

    // Delete from Vercel Blob
    await del(mediaFile.file_url)

    // Delete from database
    const { error: deleteError } = await supabase.from("media_files").delete().eq("id", id)

    if (deleteError) {
      return NextResponse.json({ error: "Failed to delete file record" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete error:", error)
    return NextResponse.json({ error: "Delete failed" }, { status: 500 })
  }
}
