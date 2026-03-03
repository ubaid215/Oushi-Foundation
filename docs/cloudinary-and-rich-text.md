# Cloudinary & Rich Text Integration

This document outlines the recent updates to the Oushi Foundation admin panel regarding file uploads and rich text editing.

## Cloudinary Upload Integration

We have integrated Cloudinary to handle all image and PDF uploads seamlessly within the Admin Dashboard.

### Prerequisites

To use this feature, you must have a Cloudinary account. Please add the following environment variables to your `.env` file:

```env
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

### `FileUpload` Component

The `FileUpload` component (`components/admin/FileUpload.tsx`) provides a generic, drag-and-drop interface for uploading files directly to Cloudinary.

- **Features:**
  - Drag and drop support.
  - Image preview for image uploads.
  - File icon and link for document/PDF uploads.
  - Automatic size validation (default max 10MB).
  - Upload state indicator (spinner).

- **Usage Example:**
```tsx
import { FileUpload } from './FileUpload'

<FileUpload
  label="Cover Image"
  accept="image/*" // or "application/pdf"
  maxSizeMB={5}
  value={data.coverImage}
  onChange={(url) => set('coverImage', url)}
/>
```

### API Endpoints

- **`POST /api/upload`**: Accepts a `file` via `formData`. Uploads it to the Cloudinary folder `oushi_foundation` and returns the secure URL.
- **`DELETE /api/upload/delete`**: Accepts a JSON body `{ publicId, resourceType }`. Required if you want to implement automated cleanup of deleted files in the future.

---

## Rich Text Editor Updates

The `RichTextEditor` is built on top of TipTap and provides rich content editing capabilities (including RTL support for Arabic/Urdu).

We have replaced standard `<textarea>` elements across several admin forms to support rich text input:

- **Book Form:** `Description` field now supports rich text.
- **Book Shop Form:** `Description` field now supports rich text.
- **Category Form:** `Description` field now supports rich text.
- **Fatwa Form:** Form `Question` has been updated to rich text (the answer was already using it).
- **QA Form:** Form `Question` has been updated to rich text (the answer was already using it).

By standardizing on `RichTextEditor`, content managers can have consistent formatting options across the entire platform.
