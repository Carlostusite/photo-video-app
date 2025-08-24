"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { MoreVertical, Download, Trash2, Eye } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"

interface MediaFile {
  id: string
  filename: string
  file_url: string
  file_type: "image" | "video"
  file_size: number | null
  mime_type: string | null
  created_at: string
}

interface MediaCardProps {
  file: MediaFile
}

export function MediaCard({ file }: MediaCardProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm("¿Estás seguro de que quieres eliminar este archivo?")) {
      return
    }

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/media/${file.id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete file")
      }

      router.refresh()
    } catch (error) {
      console.error("Delete error:", error)
      alert("Error eliminando el archivo. Inténtalo de nuevo.")
    } finally {
      setIsDeleting(false)
    }
  }

  const handleDownload = () => {
    const link = document.createElement("a")
    link.href = file.file_url
    link.download = file.filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return ""
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i]
  }

  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
        <CardContent className="p-0">
          <div className="aspect-square bg-muted relative overflow-hidden">
            {file.file_type === "image" ? (
              <Image
                src={file.file_url || "/placeholder.svg"}
                alt={file.filename}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              />
            ) : (
              <video src={file.file_url} className="w-full h-full object-cover" preload="metadata" />
            )}

            {/* Overlay with actions */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button variant="secondary" size="icon" className="h-8 w-8" onClick={() => setShowPreview(true)}>
                <Eye className="h-4 w-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={handleDownload}>
                    <Download className="mr-2 h-4 w-4" />
                    Descargar
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleDelete} className="text-red-600" disabled={isDeleting}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    {isDeleting ? "Eliminando..." : "Eliminar"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="p-3">
            <p className="text-sm font-medium truncate">{file.filename}</p>
            <p className="text-xs text-muted-foreground">{formatFileSize(file.file_size)}</p>
          </div>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0">
          <div className="relative">
            {file.file_type === "image" ? (
              <Image
                src={file.file_url || "/placeholder.svg"}
                alt={file.filename}
                width={800}
                height={600}
                className="w-full h-auto max-h-[80vh] object-contain"
              />
            ) : (
              <video src={file.file_url} controls className="w-full h-auto max-h-[80vh]" />
            )}
            <div className="p-4 border-t">
              <h3 className="font-medium">{file.filename}</h3>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(file.file_size)} • {new Date(file.created_at).toLocaleDateString("es-ES")}
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
