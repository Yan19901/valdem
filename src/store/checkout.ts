import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CheckoutFormData } from '@/lib/validation/checkout'

export type CheckoutStep = 'contact' | 'shipping' | 'payment' | 'confirmation'

interface CheckoutState {
  currentStep: CheckoutStep
  formData: Partial<CheckoutFormData>
  orderNumber: string | null
  isSubmitting: boolean
}

interface CheckoutActions {
  setCurrentStep: (step: CheckoutStep) => void
  updateFormData: (data: Partial<CheckoutFormData>) => void
  clearFormData: () => void
  setOrderNumber: (orderNumber: string) => void
  setSubmitting: (isSubmitting: boolean) => void
  goToNextStep: () => void
  goToPreviousStep: () => void
}

const stepOrder: CheckoutStep[] = ['contact', 'shipping', 'payment', 'confirmation']

export const useCheckoutStore = create<CheckoutState & CheckoutActions>()(
  persist(
    (set, get) => ({
      currentStep: 'contact',
      formData: {},
      orderNumber: null,
      isSubmitting: false,

      setCurrentStep: (step) =>
        set({ currentStep: step }),

      updateFormData: (data) =>
        set((state) => ({
          formData: { ...state.formData, ...data }
        })),

      clearFormData: () =>
        set({
          formData: {},
          currentStep: 'contact',
          orderNumber: null,
          isSubmitting: false
        }),

      setOrderNumber: (orderNumber) =>
        set({ orderNumber }),

      setSubmitting: (isSubmitting) =>
        set({ isSubmitting }),

      goToNextStep: () => {
        const { currentStep } = get()
        const currentIndex = stepOrder.indexOf(currentStep)
        if (currentIndex < stepOrder.length - 1) {
          set({ currentStep: stepOrder[currentIndex + 1] })
        }
      },

      goToPreviousStep: () => {
        const { currentStep } = get()
        const currentIndex = stepOrder.indexOf(currentStep)
        if (currentIndex > 0) {
          set({ currentStep: stepOrder[currentIndex - 1] })
        }
      },
    }),
    {
      name: 'valdem-checkout',
      partialize: (state) => ({
        formData: state.formData,
        currentStep: state.currentStep,
        orderNumber: state.orderNumber,
      }),
    }
  )
)