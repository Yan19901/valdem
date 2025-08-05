'use client'

import { CheckoutStep } from '@/store/checkout'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

interface CheckoutProgressProps {
  currentStep: CheckoutStep
}

const steps = [
  { key: 'contact', title: 'Контактные данные', number: 1 },
  { key: 'shipping', title: 'Доставка', number: 2 },
  { key: 'payment', title: 'Оплата', number: 3 },
  { key: 'confirmation', title: 'Подтверждение', number: 4 },
] as const

export function CheckoutProgress({ currentStep }: CheckoutProgressProps) {
  const currentStepIndex = steps.findIndex(step => step.key === currentStep)

  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isActive = index === currentStepIndex
          const isCompleted = index < currentStepIndex
          const isLast = index === steps.length - 1

          return (
            <div key={step.key} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                {/* Step circle */}
                <div
                  className={cn(
                    "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors",
                    isCompleted && "bg-green-500 border-green-500 text-white",
                    isActive && "bg-blue-500 border-blue-500 text-white",
                    !isActive && !isCompleted && "bg-white border-gray-300 text-gray-500"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span className="text-sm font-medium">{step.number}</span>
                  )}
                </div>

                {/* Step title */}
                <div className="mt-2 text-center">
                  <div
                    className={cn(
                      "text-sm font-medium",
                      isActive && "text-blue-600",
                      isCompleted && "text-green-600",
                      !isActive && !isCompleted && "text-gray-500"
                    )}
                  >
                    {step.title}
                  </div>
                </div>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div className="flex-1 mx-4">
                  <div
                    className={cn(
                      "h-0.5 w-full transition-colors",
                      isCompleted ? "bg-green-500" : "bg-gray-300"
                    )}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}