import React, { useState } from 'react'

const FileUploader = () => {
    const [file, setFile] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files?.[0]) {
            setFile(event.target.files[0])
        }
    }

    const uploadFile = async () => {
        if (!file) return

        setLoading(true) // start loading
        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await fetch('http://localhost:5050/api/upload', {
                method: 'POST',
                body: formData,
            })

            if (!response.ok) {
                throw new Error('Upload failed')
            }

            alert('File uploaded!')
        } catch (error) {
            console.error(error)
            alert('Error uploading file')
        } finally {
            setLoading(false) // stop loading
            setFile(null)
        }
    }

    return (
        <div className="uploader">
            <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                disabled={loading}
            />
            <button onClick={uploadFile} disabled={!file || loading}>
                {loading ? 'Uploading...' : 'Upload'}
            </button>
        </div>
    )
}

export default FileUploader
