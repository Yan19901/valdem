import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { verifyAdminAuth, createAuthResponse } from '@/lib/admin-auth'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    if (!verifyAdminAuth(request)) {
      return createAuthResponse()
    }

    const data = await request.formData()
    const files: File[] = data.getAll('files') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files received' }, { status: 400 })
    }

    const uploadedFiles = []

    // Создаем директорию для загрузок если её нет
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'products')
    try {
      await mkdir(uploadDir, { recursive: true })
    } catch (error) {
      // Директория уже существует
    }

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        continue // Пропускаем не-изображения
      }

      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // Генерируем уникальное имя файла
      const timestamp = Date.now()
      const randomString = Math.random().toString(36).substring(2, 15)
      const extension = path.extname(file.name)
      const filename = `${timestamp}-${randomString}${extension}`
      
      const filepath = path.join(uploadDir, filename)
      await writeFile(filepath, buffer)

      const publicUrl = `/uploads/products/${filename}`
      uploadedFiles.push({
        filename,
        originalName: file.name,
        size: file.size,
        type: file.type,
        url: publicUrl
      })
    }

    return NextResponse.json({
      message: `Успешно загружено ${uploadedFiles.length} файлов`,
      files: uploadedFiles
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}