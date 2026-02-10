"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Upload, Camera } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface ProfileModalProps {
  isOpen: boolean
  onClose: () => void
}

type TabType = "info" | "picture" | "reviews" | "posts" | "bio"

export function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const { user, userProfile, updateProfile } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [activeTab, setActiveTab] = useState<TabType>("info")
  const [isSaving, setIsSaving] = useState(false)
  
  // Form state
  const [displayName, setDisplayName] = useState(userProfile?.displayName || "")
  const [bio, setBio] = useState(userProfile?.bio || "")
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  // Reset form when modal opens
  const handleClose = () => {
    setDisplayName(userProfile?.displayName || "")
    setBio(userProfile?.bio || "")
    setPhotoPreview(null)
    onClose()
  }

  if (!user) return null

  const displayNameValue = displayName || userProfile?.displayName || user.email?.split("@")[0] || "User"
  const initials = displayNameValue
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return
    const file = e.target.files[0]
    const reader = new FileReader()
    reader.onload = (event) => {
      const result = event.target?.result as string
      setPhotoPreview(result)
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const updates: any = {}
      if (displayName && displayName !== userProfile?.displayName) {
        updates.displayName = displayName
      }
      if (bio !== (userProfile?.bio || "")) {
        updates.bio = bio
      }
      if (photoPreview) {
        updates.photoURL = photoPreview
      }

      if (Object.keys(updates).length > 0 && updateProfile) {
        await updateProfile(updates)
      }
      handleClose()
    } catch (error) {
      console.error("Failed to update profile:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const tabs: Array<{ id: TabType; label: string }> = [
    { id: "info", label: "Info" },
    { id: "picture", label: "Photo" },
    { id: "reviews", label: "Reviews" },
    { id: "posts", label: "Posts" },
    { id: "bio", label: "Bio" },
  ]

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              className="relative bg-card rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-border/30"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              {/* Liquid Wave Decoration */}
              <div className="absolute top-0 left-0 right-0 h-32 pointer-events-none overflow-hidden">
                <div
                  className="absolute -top-16 left-0 right-0 h-32"
                  style={{
                    background: "linear-gradient(180deg, var(--background) 0%, transparent 100%)",
                    filter: "blur(24px)",
                  }}
                />
                <svg
                  className="absolute -top-1 left-0 w-full h-20 text-foreground"
                  viewBox="0 0 1200 80"
                  preserveAspectRatio="none"
                  fill="currentColor"
                >
                  <path d="M0,20 C150,40 350,25 550,35 C750,45 950,20 1200,35 L1200,0 L0,0 Z" opacity="0.3" />
                  <path d="M0,10 C300,50 600,10 900,40 C1050,55 1150,35 1200,45 L1200,0 L0,0 Z" opacity="0.5" />
                  <path d="M0,0 C200,40 400,15 600,35 C800,55 1000,20 1200,40 L1200,0 L0,0 Z" opacity="1" />
                </svg>
              </div>

              {/* Header */}
              <div className="relative z-10 flex items-center justify-between p-6 border-b border-border/20 bg-card/95 backdrop-blur-sm pt-8">
                <h2 className="text-2xl font-bold text-foreground">My Profile</h2>
                <button
                  onClick={handleClose}
                  className="p-2 hover:bg-secondary rounded-full transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 px-6 pt-6 border-b border-border/20 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition-all duration-300 border-b-2 ${
                      activeTab === tab.id
                        ? "border-accent text-accent"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                {/* Info Tab */}
                {activeTab === "info" && (
                  <div className="p-6 space-y-6 animate-fade-up">
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-foreground">Display Name</label>
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border border-border/50 bg-secondary text-foreground placeholder-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
                        placeholder="Your name"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-foreground">Email</label>
                      <input
                        type="email"
                        value={user.email || ""}
                        disabled
                        className="w-full px-4 py-3 rounded-2xl border border-border/50 bg-secondary/50 text-muted-foreground cursor-not-allowed opacity-60"
                      />
                      <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-accent/10 border border-accent/30">
                      <p className="text-sm text-accent font-medium">Account created on {user.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : "N/A"}</p>
                    </div>
                  </div>
                )}

                {/* Photo Tab */}
                {activeTab === "picture" && (
                  <div className="p-6 space-y-6 animate-fade-up">
                    <div className="flex flex-col items-center gap-6">
                      <div className="relative">
                        <Avatar className="h-32 w-32">
                          <AvatarImage src={photoPreview || userProfile?.photoURL} alt={displayNameValue} />
                          <AvatarFallback className="bg-gradient-to-br from-accent to-blue-600 text-white text-2xl font-bold">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="absolute bottom-0 right-0 p-3 rounded-full bg-accent text-white hover:bg-accent/90 transition-colors shadow-lg"
                        >
                          <Camera className="w-5 h-5" />
                        </button>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-4">Click the camera icon to upload a new photo</p>
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center gap-2 px-6 py-2 rounded-2xl border-2 border-dashed border-border/50 hover:border-accent hover:bg-accent/5 transition-all mx-auto"
                        >
                          <Upload className="w-4 h-4" />
                          <span className="text-sm font-medium">Choose File</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Reviews Tab */}
                {activeTab === "reviews" && (
                  <div className="p-6 animate-fade-up">
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No reviews yet. Host a space and get reviewed!</p>
                    </div>
                  </div>
                )}

                {/* Posts Tab */}
                {activeTab === "posts" && (
                  <div className="p-6 animate-fade-up">
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No venues posted yet. Start listing your space!</p>
                    </div>
                  </div>
                )}

                {/* Bio Tab */}
                {activeTab === "bio" && (
                  <div className="p-6 space-y-6 animate-fade-up">
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-foreground">Bio</label>
                      <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border border-border/50 bg-secondary text-foreground placeholder-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all resize-none"
                        placeholder="Tell us about yourself..."
                        rows={5}
                      />
                      <p className="text-xs text-muted-foreground">{bio.length}/500 characters</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="sticky bottom-0 flex gap-3 p-6 border-t border-border/20 bg-card/95 backdrop-blur-sm">
                <button
                  onClick={handleClose}
                  className="flex-1 px-6 py-3 rounded-2xl border-2 border-border text-foreground font-semibold hover:bg-secondary transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 px-6 py-3 rounded-2xl bg-accent text-white font-semibold hover:bg-accent/90 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
