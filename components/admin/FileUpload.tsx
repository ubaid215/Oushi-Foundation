'use client'

import { useState, useCallback, useRef } from 'react'
import { UploadCloud, X, FileIcon, Loader2 } from 'lucide-react'

interface FileUploadProps {
    value: string      // The current file URL
    onChange: (url: string) => void
    accept?: string    // e.g. "image/*" or "application/pdf"
    label?: string     // e.g. "Cover Image"
    maxSizeMB?: number // max size in MB, default 10
}

export function FileUpload({
    value,
    onChange,
    accept = 'image/*',
    label = 'Upload File',
    maxSizeMB = 10,
}: FileUploadProps) {
    const [isUploading, setIsUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [isDragging, setIsDragging] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleUpload = async (file: File) => {
        setError(null)

        // Validate size
        if (file.size > maxSizeMB * 1024 * 1024) {
            setError(`File must be less than ${maxSizeMB}MB`)
            return
        }

        setIsUploading(true)

        try {
            const formData = new FormData()
            formData.append('file', file)

            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            })

            if (!res.ok) {
                throw new Error('Upload failed')
            }

            const data = await res.json()
            onChange(data.url)
        } catch (err: any) {
            setError(err.message || 'Something went wrong during upload')
        } finally {
            setIsUploading(false)
        }
    }

    const handleRemove = () => {
        // In a production app you might want to call the DELETE /api/upload/delete endpoint here as well if you want to ensure the file is deleted when removed from the form immediately, but typically just removing from the form data is fine, and old images are cleaned up by a cron job or webhook. For now, we clear the form field value:
        onChange('')
    }

    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }, [])

    const onDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }, [])

    const onDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault()
            setIsDragging(false)

            const file = e.dataTransfer.files?.[0]
            if (file) {
                handleUpload(file)
            }
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        []
    )

    const isImage = value && value.match(/\.(jpeg|jpg|gif|png|webp)$/i) != null

    return (
        <div className="space-y-2 w-full">
            <label className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
                {label}
            </label>

            {/* Render existing file preview */}
            {value ? (
                <div className="relative rounded-lg border overflow-hidden" style={{ borderColor: 'var(--color-mist-gray)', background: '#f9fafb' }}>
                    {isImage ? (
                        <div className="relative aspect-video max-h-48 w-full flex items-center justify-center bg-gray-100">
                            {/* Using standard img to handle external Cloudinary URLs without next/image config issues */}
                            <img
                                src={value}
                                alt="Upload preview"
                                className="object-contain w-full h-full"
                            />
                        </div>
                    ) : (
                        <div className="flex items-center gap-3 p-4">
                            <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                                <FileIcon size={24} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                    {value.split('/').pop()}
                                </p>
                                <a href={value} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline">
                                    View File
                                </a>
                            </div>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={handleRemove}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-sm"
                    >
                        <X size={16} />
                    </button>
                </div>
            ) : (
                /* Render dropzone area */
                <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                    className={`relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg transition-colors cursor-pointer text-center ${isDragging
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'hover:bg-gray-50 border-gray-300'
                        }`}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept={accept}
                        onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) handleUpload(file)
                        }}
                    />

                    {isUploading ? (
                        <div className="flex flex-col items-center gap-2 text-emerald-600">
                            <Loader2 className="animate-spin w-8 h-8" />
                            <p className="text-sm font-medium">Uploading...</p>
                        </div>
                    ) : (
                        <>
                            <div className="p-3 mb-2 rounded-full bg-emerald-50 text-emerald-600">
                                <UploadCloud size={24} />
                            </div>
                            <p className="text-sm font-medium mb-1">
                                Click or drag & drop to upload
                            </p>
                            <p className="text-xs text-gray-500">
                                {accept === 'image/*'
                                    ? 'SVG, PNG, JPG or GIF'
                                    : accept === 'application/pdf'
                                        ? 'PDF Document'
                                        : 'Any file format'}{' '}
                                (max {maxSizeMB}MB)
                            </p>
                        </>
                    )}
                </div>
            )}

            {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
        </div>
    )
}
