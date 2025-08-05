'use client'

import { useCheckoutStore } from '@/store/checkout'
import { CheckoutProgress } from './checkout-progress'
import { ContactForm } from './contact-form'
import { DeliveryOptions } from './delivery-options'
import { PaymentMethods } from './payment-methods'
import { OrderConfirmation } from './order-confirmation'

export function CheckoutForm() {
  const { currentStep } = useCheckoutStore()

  const renderStep = () => {
    switch (currentStep) {
      case 'contact':
        return <ContactForm />
      case 'shipping':
        return <DeliveryOptions />
      case 'payment':
        return <PaymentMethods />
      case 'confirmation':
        return <OrderConfirmation />
      default:
        return <ContactForm />
    }
  }

  return (
    <div className="space-y-8">
      <CheckoutProgress currentStep={currentStep} />
      {renderStep()}
    </div>
  )
}