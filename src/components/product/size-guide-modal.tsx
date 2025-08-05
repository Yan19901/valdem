"use client"

import { Ruler } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface SizeGuideModalProps {
  category?: string
}

// Таблица размеров для женской одежды
const SIZE_GUIDE_DATA = {
  // Размеры для платьев, блуз, жакетов
  general: {
    title: "Размерная сетка женской одежды",
    description: "Измерения указаны в сантиметрах. Для точного подбора размера рекомендуем ориентироваться на обхват груди и бедер.",
    sizes: [
      { ru: "40", intl: "XS", bust: "80-84", waist: "60-64", hips: "86-90" },
      { ru: "42", intl: "S", bust: "84-88", waist: "64-68", hips: "90-94" },
      { ru: "44", intl: "M", bust: "88-92", waist: "68-72", hips: "94-98" },
      { ru: "46", intl: "L", bust: "92-96", waist: "72-76", hips: "98-102" },
      { ru: "48", intl: "XL", bust: "96-100", waist: "76-80", hips: "102-106" },
      { ru: "50", intl: "XXL", bust: "100-104", waist: "80-84", hips: "106-110" },
    ]
  },
  // Размеры для брюк и юбок
  bottoms: {
    title: "Размерная сетка для брюк и юбок",
    description: "Для брюк и юбок основным параметром является обхват талии и бедер. Длина изделий может варьироваться.",
    sizes: [
      { ru: "40", intl: "XS", waist: "60-64", hips: "86-90", length: "100-102" },
      { ru: "42", intl: "S", waist: "64-68", hips: "90-94", length: "101-103" },
      { ru: "44", intl: "M", waist: "68-72", hips: "94-98", length: "102-104" },
      { ru: "46", intl: "L", waist: "72-76", hips: "98-102", length: "103-105" },
      { ru: "48", intl: "XL", waist: "76-80", hips: "102-106", length: "104-106" },
      { ru: "50", intl: "XXL", waist: "80-84", hips: "106-110", length: "105-107" },
    ]
  }
}

const MEASUREMENT_TIPS = [
  {
    title: "Обхват груди",
    description: "Измеряется по самой выступающей части груди, лента должна проходить горизонтально под подмышками."
  },
  {
    title: "Обхват талии",
    description: "Измеряется в самом узком месте торса, обычно на 3-5 см выше пупка."
  },
  {
    title: "Обхват бедер",
    description: "Измеряется по самой широкой части бедер, лента должна проходить горизонтально."
  },
  {
    title: "Рекомендации",
    description: "Измерения лучше производить в нижнем белье, лента должна плотно прилегать, но не сдавливать."
  }
]

export function SizeGuideModal({ category = "general" }: SizeGuideModalProps) {
  const guideData = category === "bottoms" ? SIZE_GUIDE_DATA.bottoms : SIZE_GUIDE_DATA.general
  const isBottoms = category === "bottoms"

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-xs">
          <Ruler className="w-3 h-3 mr-1" />
          Таблица размеров
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Ruler className="w-5 h-5" />
            <span>{guideData.title}</span>
          </DialogTitle>
          <DialogDescription>
            {guideData.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Size table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-200 text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-200 px-3 py-2 text-left font-medium">
                    Российский размер
                  </th>
                  <th className="border border-gray-200 px-3 py-2 text-left font-medium">
                    Международный
                  </th>
                  {!isBottoms && (
                    <th className="border border-gray-200 px-3 py-2 text-left font-medium">
                      Обхват груди (см)
                    </th>
                  )}
                  <th className="border border-gray-200 px-3 py-2 text-left font-medium">
                    Обхват талии (см)
                  </th>
                  <th className="border border-gray-200 px-3 py-2 text-left font-medium">
                    Обхват бедер (см)
                  </th>
                  {isBottoms && (
                    <th className="border border-gray-200 px-3 py-2 text-left font-medium">
                      Длина изделия (см)
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {guideData.sizes.map((size, index) => (
                  <tr key={size.ru} className={index % 2 === 0 ? "bg-white" : "bg-gray-25"}>
                    <td className="border border-gray-200 px-3 py-2 font-medium">
                      {size.ru}
                    </td>
                    <td className="border border-gray-200 px-3 py-2 font-medium">
                      {size.intl}
                    </td>
                    {!isBottoms && 'bust' in size && (
                      <td className="border border-gray-200 px-3 py-2">
                        {size.bust}
                      </td>
                    )}
                    <td className="border border-gray-200 px-3 py-2">
                      {size.waist}
                    </td>
                    <td className="border border-gray-200 px-3 py-2">
                      {size.hips}
                    </td>
                    {isBottoms && 'length' in size && (
                      <td className="border border-gray-200 px-3 py-2">
                        {size.length}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Measurement tips */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Как правильно снимать мерки</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MEASUREMENT_TIPS.map((tip, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <h4 className="font-medium text-sm mb-2">{tip.title}</h4>
                  <p className="text-sm text-gray-600">{tip.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Additional notes */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-sm mb-2 text-blue-900">
              Важная информация
            </h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Размеры могут незначительно отличаться в зависимости от модели и материала</li>
              <li>• При выборе между двумя размерами рекомендуем выбрать больший</li>
              <li>• Изделия из эластичных материалов могут иметь более свободную посадку</li>
              <li>• Для точной подгонки рекомендуем консультацию с нашими стилистами</li>
            </ul>
          </div>

          {/* Contact info */}
          <div className="text-center pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Нужна помощь с выбором размера? 
              <br />
              Свяжитесь с нами: <strong>+7 (800) 123-45-67</strong> или <strong>info@valdem.ru</strong>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}