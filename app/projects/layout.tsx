import type React from "react"
import { BottomNav } from "@/components/ui/bottom-nav"

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      {children}
      <BottomNav />
      <div className="h-16 md:hidden" /> {/* Spacer for bottom nav */}
    </>
  )
}
