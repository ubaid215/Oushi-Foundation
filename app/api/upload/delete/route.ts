import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { cloudinary } from '@/lib/cloudinary'

export async function DELETE(req: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()
        const { publicId, resourceType = 'image' } = body

        if (!publicId) {
            return NextResponse.json({ error: 'Public ID is required' }, { status: 400 })
        }

        // Cloudinary destroy takes the publicId and the resource_type (image/raw/video)
        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType,
        })

        if (result.result !== 'ok' && result.result !== 'not found') {
            return NextResponse.json(
                { error: 'Failed to delete file from Cloudinary' },
                { status: 500 }
            )
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error deleting from Cloudinary:', error)
        return NextResponse.json(
            { error: 'An error occurred during deletion' },
            { status: 500 }
        )
    }
}
