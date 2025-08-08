'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ImageIcon, Settings, Clock, Database } from 'lucide-react'

interface ImageOptimizationSettings {
  format: 'auto' | 'webp' | 'jpeg' | 'png'
  autoResize: boolean
  maxWidth: number
  maxHeight: number
  cacheMaxAge: number
  cacheBrowserMaxAge: number
  cacheStaleWhileRevalidate: number
}

export function ImageOptimizationSettings() {
  const [settings, setSettings] = useState<ImageOptimizationSettings>({
    format: 'auto',
    autoResize: true,
    maxWidth: 1920,
    maxHeight: 1080,
    cacheMaxAge: 31536000, // 1 год в секундах
    cacheBrowserMaxAge: 86400, // 1 день в секундах
    cacheStaleWhileRevalidate: 3600 // 1 час в секундах
  })

  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    // Имитация сохранения настроек
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsSaving(false)
  }

  const getCacheDescription = (seconds: number) => {
    if (seconds >= 31536000) return `${Math.floor(seconds / 31536000)} год`
    if (seconds >= 2592000) return `${Math.floor(seconds / 2592000)} мес.`
    if (seconds >= 86400) return `${Math.floor(seconds / 86400)} дн.`
    if (seconds >= 3600) return `${Math.floor(seconds / 3600)} ч.`
    if (seconds >= 60) return `${Math.floor(seconds / 60)} мин.`
    return `${seconds} сек.`
  }

  const getFormatDescription = (format: string) => {
    switch (format) {
      case 'auto':
        return 'Автоматический выбор оптимального формата'
      case 'webp':
        return 'Современный формат с лучшим сжатием'
      case 'jpeg':
        return 'Классический формат для фотографий'
      case 'png':
        return 'Формат с прозрачностью'
      default:
        return ''
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-primary" />
          <CardTitle>Оптимизация изображений</CardTitle>
        </div>
        <CardDescription>
          Настройте параметры автоматической оптимизации изображений для улучшения скорости загрузки сайта
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Формат */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Формат изображений</Label>
          <Select 
            value={settings.format} 
            onValueChange={(value: any) => 
              setSettings(prev => ({ ...prev, format: value }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">Автоматический</SelectItem>
              <SelectItem value="webp">WebP</SelectItem>
              <SelectItem value="jpeg">JPEG</SelectItem>
              <SelectItem value="png">PNG</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {getFormatDescription(settings.format)}
          </p>
        </div>

        {/* Автоматическое изменение размера */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Label className="text-sm font-medium">Автоматическое изменение размера</Label>
            <p className="text-xs text-muted-foreground">
              Автоматически уменьшать слишком большие изображения
            </p>
          </div>
          <Switch
            checked={settings.autoResize}
            onCheckedChange={(checked) => 
              setSettings(prev => ({ ...prev, autoResize: checked }))
            }
          />
        </div>

        {settings.autoResize && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Максимальная ширина</Label>
              <Select 
                value={settings.maxWidth.toString()} 
                onValueChange={(value) => 
                  setSettings(prev => ({ ...prev, maxWidth: parseInt(value) }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1280">1280px</SelectItem>
                  <SelectItem value="1920">1920px</SelectItem>
                  <SelectItem value="2560">2560px</SelectItem>
                  <SelectItem value="3840">3840px</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Максимальная высота</Label>
              <Select 
                value={settings.maxHeight.toString()} 
                onValueChange={(value) => 
                  setSettings(prev => ({ ...prev, maxHeight: parseInt(value) }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="720">720px</SelectItem>
                  <SelectItem value="1080">1080px</SelectItem>
                  <SelectItem value="1440">1440px</SelectItem>
                  <SelectItem value="2160">2160px</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Настройки кэширования */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-primary" />
            <Label className="text-sm font-medium">Настройки кэширования</Label>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Серверное кэширование */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Серверное кэширование</Label>
              <Select 
                value={settings.cacheMaxAge.toString()} 
                onValueChange={(value) => 
                  setSettings(prev => ({ ...prev, cacheMaxAge: parseInt(value) }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3600">1 час</SelectItem>
                  <SelectItem value="86400">1 день</SelectItem>
                  <SelectItem value="604800">1 неделя</SelectItem>
                  <SelectItem value="2592000">1 месяц</SelectItem>
                  <SelectItem value="31536000">1 год</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {getCacheDescription(settings.cacheMaxAge)}
              </p>
            </div>

            {/* Кэширование в браузере */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Кэширование в браузере</Label>
              <Select 
                value={settings.cacheBrowserMaxAge.toString()} 
                onValueChange={(value) => 
                  setSettings(prev => ({ ...prev, cacheBrowserMaxAge: parseInt(value) }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3600">1 час</SelectItem>
                  <SelectItem value="86400">1 день</SelectItem>
                  <SelectItem value="604800">1 неделя</SelectItem>
                  <SelectItem value="2592000">1 месяц</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {getCacheDescription(settings.cacheBrowserMaxAge)}
              </p>
            </div>

            {/* Stale-while-revalidate */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Обновление в фоне</Label>
              <Select 
                value={settings.cacheStaleWhileRevalidate.toString()} 
                onValueChange={(value) => 
                  setSettings(prev => ({ ...prev, cacheStaleWhileRevalidate: parseInt(value) }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="60">1 минута</SelectItem>
                  <SelectItem value="300">5 минут</SelectItem>
                  <SelectItem value="3600">1 час</SelectItem>
                  <SelectItem value="86400">1 день</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {getCacheDescription(settings.cacheStaleWhileRevalidate)}
              </p>
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950/20 p-3 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="text-xs font-medium text-amber-900 dark:text-amber-100">
                Кэширование
              </span>
            </div>
            <ul className="text-xs text-amber-700 dark:text-amber-300 space-y-1">
              <li>• <strong>Серверное</strong> - как долго изображение хранится на сервере</li>
              <li>• <strong>Браузерное</strong> - как долго браузер хранит изображение</li>
              <li>• <strong>Обновление</strong> - период фонового обновления устаревших файлов</li>
            </ul>
          </div>
        </div>

        {/* Кнопка сохранения */}
        <div className="flex justify-end pt-4">
          <Button onClick={handleSave} disabled={isSaving}>
            <Settings className="w-4 h-4 mr-2" />
            {isSaving ? 'Сохранение...' : 'Сохранить настройки'}
          </Button>
        </div>

        {/* Информационный блок */}
        <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
            💡 Как работает оптимизация
          </h4>
          <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
            <li>• Изображения автоматически конвертируются в оптимальный формат</li>
            <li>• Сжатие происходит без заметной потери качества</li>
            <li>• Поддержка современного формата WebP для лучшего сжатия</li>
            <li>• Автоматическое кэширование оптимизированных изображений</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}