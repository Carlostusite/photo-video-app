"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Upload, X, FileImage, FileVideo } from "lucide-react"
import { useState, useRef } from "react"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { useRouter } from "next/navigation"

interface UploadButtonProps {
  projectId: string
}

export function UploadButton({ projectId }: UploadButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({})
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    const validFiles = files.filter((file) => {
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
      return allowedTypes.includes(file.type)
    })
    setSelectedFiles(validFiles)
  }

  const removeFile = (index: number) => {
    setSelectedFiles((files) => files.filter((_, i) => i !== index))
  }

  const uploadFiles = async () => {
    if (selectedFiles.length === 0) return

    setIsUploading(true)
    const newProgress: { [key: string]: number } = {}

    try {
      const uploadPromises = selectedFiles.map(async (file, index) => {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("projectId", projectId)

        newProgress[`file-${index}`] = 0
        setUploadProgress({ ...newProgress })

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })

        if (!response.ok) {
          throw new Error(`Failed to upload ${file.name}`)
        }

        newProgress[`file-${index}`] = 100
        setUploadProgress({ ...newProgress })

        return response.json()
      })

      await Promise.all(uploadPromises)

      // Reset state and refresh page
      setSelectedFiles([])
      setUploadProgress({})
      setIsOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Upload error:", error)
      alert("Error uploading files. Please try again.")
    } finally {
      setIsUploading(false)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Upload className="mr-2 h-4 w-4" />
          Subir archivos
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Subir fotos y videos</DialogTitle>
          <DialogDescription>Selecciona las fotos y videos que quieres agregar a este proyecto</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-transparent"
              disabled={isUploading}
            >
              <Upload className="mr-2 h-4 w-4" />
              Seleccionar archivos
            </Button>
          </div>

          {selectedFiles.length > 0 && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center gap-3 p-2 border rounded-lg">
                  {file.type.startsWith("image/") ? (
                    <FileImage className="h-4 w-4 text-blue-500" />
                  ) : (
                    <FileVideo className="h-4 w-4 text-purple-500" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                  </div>
                  {!isUploading && (
                    <Button variant="ghost" size="icon" onClick={() => removeFile(index)} className="h-6 w-6">
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                  {isUploading && uploadProgress[`file-${index}`] !== undefined && (
                    <div className="text-xs text-muted-foreground">{uploadProgress[`file-${index}`]}%</div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="flex-1 bg-transparent"
              disabled={isUploading}
            >
              Cancelar
            </Button>
            <Button onClick={uploadFiles} className="flex-1" disabled={selectedFiles.length === 0 || isUploading}>
              {isUploading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Subiendo...
                </>
              ) : (
                `Subir ${selectedFiles.length} archivo${selectedFiles.length !== 1 ? "s" : ""}`
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
