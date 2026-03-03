import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { cloudinary } from '@/lib/cloudinary'

export async function POST(req: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const formData = await req.formData()
        const file = formData.get('file') as File | null
        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 })
        }

        // Convert the File to a Buffer, then into a Base64 string for Cloudinary
        const buffer = await file.arrayBuffer()
        const base64Data = Buffer.from(buffer).toString('base64')
        const mimeType = file.type
        // We prefix the base64 string so Cloudinary knows its format
        const fileUri = `data:${mimeType};base64,${base64Data}`

        // Upload config based on file type. If it is a PDF we need to upload as 'raw' or 'image' with format flag depending on options. Let's upload PDFs correctly: Auto is best
        const result = await cloudinary.uploader.upload(fileUri, {
            folder: 'oushi_foundation', // Organizer folder in Cloudinary
            resource_type: 'auto', // Automatically determine image or raw (like pdf)
        })

        return NextResponse.json({
            url: result.secure_url,
            publicId: result.public_id,
            format: result.format,
            bytes: result.bytes,
        })
    } catch (error: any) {
        console.error('Error during Cloudinary upload:', error)
        return NextResponse.json(
            { error: 'Failed to upload file to Cloudinary' },
            { status: 500 }
        )
    }
}
