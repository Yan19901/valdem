import sharp from 'sharp'
import { NextRequest, NextResponse } from 'next/server'
import path from 'path'
import fs from 'fs/promises'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const src = searchParams.get('src')
    const width = searchParams.get('w')
    const height = searchParams.get('h')
    const quality = searchParams.get('q') || '85'
    const format = searchParams.get('f') || 'webp'

    if (!src) {
      return new NextResponse('Missing src parameter', { status: 400 })
    }

    // Определяем путь к изображению
    const imagePath = path.join(process.cwd(), 'public', src)
    
    try {
      await fs.access(imagePath)
    } catch {
      return new NextResponse('Image not found', { status: 404 })
    }

    // Читаем и обрабатываем изображение
    let sharpInstance = sharp(imagePath)
    
    // Изменяем размер если указаны параметры
    if (width || height) {
      const w = width ? parseInt(width) : undefined
      const h = height ? parseInt(height) : undefined
      sharpInstance = sharpInstance.resize(w, h, {
        fit: 'cover',
        withoutEnlargement: true
      })
    }

    // Конвертируем в указанный формат с качеством
    let buffer: Buffer
    const qualityInt = parseInt(quality)

    if (format === 'webp') {
      buffer = await sharpInstance
        .webp({ quality: qualityInt })
        .toBuffer()
    } else if (format === 'jpeg' || format === 'jpg') {
      buffer = await sharpInstance
        .jpeg({ quality: qualityInt })
        .toBuffer()
    } else if (format === 'png') {
      buffer = await sharpInstance
        .png({ quality: qualityInt })
        .toBuffer()
    } else {
      // Автоматический формат
      buffer = await sharpInstance
        .webp({ quality: qualityInt })
        .toBuffer()
    }

    // Определяем MIME тип
    const mimeTypes = {
      webp: 'image/webp',
      jpeg: 'image/jpeg',
      jpg: 'image/jpeg',
      png: 'image/png'
    }

    const mimeType = mimeTypes[format as keyof typeof mimeTypes] || 'image/webp'

    // Возвращаем оптимизированное изображение с кэшированием
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Length': buffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('Image optimization error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}