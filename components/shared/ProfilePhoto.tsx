'use client'

import React, { useRef, useState } from 'react'
import { Avatar, AvatarImage } from '../ui/avatar'

const ProfilePhoto = ({ src }: { src: string }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [preview, setPreview] = useState(src)
  const [uploading, setUploading] = useState(false)

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Preview image
    const imageUrl = URL.createObjectURL(file)
    setPreview(imageUrl)

    const reader = new FileReader()
    reader.onload = async () => {
      try {
        setUploading(true)
        const res = await fetch('/api/profile/photo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: reader.result }),
        })
        const data = await res.json()
        if (res.ok && data?.profilePhoto) {
          setPreview(data.profilePhoto)
        }
      } finally {
        setUploading(false)
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div>
      <Avatar
        className="cursor-pointer"
        onClick={handleAvatarClick}
      >
        <AvatarImage src={preview} alt="profile photo" />
      </Avatar>
      {uploading && (
        <p className="text-[10px] text-gray-500 mt-1">Uploading...</p>
      )}

      {/* Hidden file input */}
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleImageChange}
        className="hidden"
      />
    </div>
  )
}

export default ProfilePhoto
