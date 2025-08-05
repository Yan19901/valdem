import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface CartItem {
  id: string // ID товара
  variantId: string // ID варианта (размер + цвет)
  name: string
  slug: string
  price: number
  size: string
  color: string
  sku: string
  quantity: number
  maxStock: number // Максимальное доступное количество
  image: string // URL основного изображения
  category: {
    name: string
    slug: string
  }
}

export interface CartState {
  items: CartItem[]
  isOpen: boolean
  isLoading: boolean
  lastUpdated: number
}

export interface CartActions {
  // Основные действия с корзиной
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void
  removeItem: (variantId: string) => void
  updateQuantity: (variantId: string, quantity: number) => void
  clearCart: () => void
  
  // Управление состоянием UI
  setIsOpen: (isOpen: boolean) => void
  setIsLoading: (isLoading: boolean) => void
  
  // Утилиты
  getItemCount: () => number
  getTotalPrice: () => number
  getCartWeight: () => number // Для расчета доставки
  
  // Валидация
  validateStock: () => Promise<void>
  syncWithServer: () => Promise<void>
}

type CartStore = CartState & CartActions

// Функция для синхронизации между вкладками
const broadcastChannel = typeof window !== 'undefined' 
  ? new BroadcastChannel('cart-sync') 
  : null

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      // Начальное состояние
      items: [],
      isOpen: false,
      isLoading: false,
      lastUpdated: Date.now(),

      // Добавление товара в корзину
      addItem: (newItem) => {
        const { items } = get()
        const existingItemIndex = items.findIndex(item => item.variantId === newItem.variantId)
        
        set({ isLoading: true })
        
        try {
          let updatedItems: CartItem[]
          
          if (existingItemIndex >= 0) {
            // Товар уже есть в корзине - увеличиваем количество
            const existingItem = items[existingItemIndex]
            const newQuantity = existingItem.quantity + (newItem.quantity || 1)
            
            // Проверяем доступное количество
            if (newQuantity > existingItem.maxStock) {
              throw new Error(`Недостаточно товара в наличии. Доступно: ${existingItem.maxStock}`)
            }
            
            updatedItems = items.map((item, index) =>
              index === existingItemIndex
                ? { ...item, quantity: newQuantity }
                : item
            )
          } else {
            // Новый товар
            const itemToAdd: CartItem = {
              ...newItem,
              quantity: newItem.quantity || 1
            }
            
            // Проверяем доступное количество
            if (itemToAdd.quantity > itemToAdd.maxStock) {
              throw new Error(`Недостаточно товара в наличии. Доступно: ${itemToAdd.maxStock}`)
            }
            
            updatedItems = [...items, itemToAdd]
          }
          
          const newState = {
            items: updatedItems,
            lastUpdated: Date.now(),
            isLoading: false
          }
          
          set(newState)
          
          // Синхронизация между вкладками
          if (broadcastChannel) {
            broadcastChannel.postMessage({
              type: 'CART_UPDATED',
              payload: newState
            })
          }
          
        } catch (error) {
          set({ isLoading: false })
          // В реальном приложении здесь бы был toast с ошибкой
          console.error('Ошибка добавления в корзину:', error)
        }
      },

      // Удаление товара из корзины
      removeItem: (variantId) => {
        const { items } = get()
        const updatedItems = items.filter(item => item.variantId !== variantId)
        
        const newState = {
          items: updatedItems,
          lastUpdated: Date.now()
        }
        
        set(newState)
        
        if (broadcastChannel) {
          broadcastChannel.postMessage({
            type: 'CART_UPDATED',
            payload: newState
          })
        }
      },

      // Обновление количества товара
      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(variantId)
          return
        }
        
        const { items } = get()
        const updatedItems = items.map(item => {
          if (item.variantId === variantId) {
            // Проверяем доступное количество
            const newQuantity = Math.min(quantity, item.maxStock)
            return { ...item, quantity: newQuantity }
          }
          return item
        })
        
        const newState = {
          items: updatedItems,
          lastUpdated: Date.now()
        }
        
        set(newState)
        
        if (broadcastChannel) {
          broadcastChannel.postMessage({
            type: 'CART_UPDATED',
            payload: newState
          })
        }
      },

      // Очистка корзины
      clearCart: () => {
        const newState = {
          items: [],
          lastUpdated: Date.now()
        }
        
        set(newState)
        
        if (broadcastChannel) {
          broadcastChannel.postMessage({
            type: 'CART_UPDATED',
            payload: newState
          })
        }
      },

      // Управление UI
      setIsOpen: (isOpen) => set({ isOpen }),
      setIsLoading: (isLoading) => set({ isLoading }),

      // Получение количества товаров
      getItemCount: () => {
        const { items } = get()
        return items.reduce((total, item) => total + item.quantity, 0)
      },

      // Получение общей стоимости
      getTotalPrice: () => {
        const { items } = get()
        return items.reduce((total, item) => total + (item.price * item.quantity), 0)
      },

      // Получение общего веса (для расчета доставки)
      getCartWeight: () => {
        const { items } = get()
        // Условный вес: каждый товар весит 500г
        return items.reduce((total, item) => total + (0.5 * item.quantity), 0)
      },

      // Валидация наличия товаров
      validateStock: async () => {
        const { items } = get()
        set({ isLoading: true })
        
        try {
          // В реальном приложении здесь был бы API запрос
          // для проверки актуального количества товаров
          
          // Имитация API запроса
          await new Promise(resolve => setTimeout(resolve, 1000))
          
          // Здесь бы обновлялись maxStock для каждого товара
          // и удалялись товары, которых нет в наличии
          
          set({ isLoading: false })
        } catch (error) {
          set({ isLoading: false })
          console.error('Ошибка валидации корзины:', error)
        }
      },

      // Синхронизация с сервером
      syncWithServer: async () => {
        const { items } = get()
        set({ isLoading: true })
        
        try {
          // В реальном приложении здесь был бы API запрос
          // для синхронизации корзины с сервером
          
          await new Promise(resolve => setTimeout(resolve, 500))
          
          set({ 
            isLoading: false,
            lastUpdated: Date.now()
          })
        } catch (error) {
          set({ isLoading: false })
          console.error('Ошибка синхронизации:', error)
        }
      }
    }),
    {
      name: 'valdem-cart',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate: (persistedState: any, version) => {
        // Миграция для обновления структуры данных
        if (version < 1) {
          return {
            ...persistedState,
            lastUpdated: Date.now()
          }
        }
        return persistedState
      }
    }
  )
)

// Слушатель для синхронизации между вкладками
if (typeof window !== 'undefined' && broadcastChannel) {
  broadcastChannel.onmessage = (event) => {
    if (event.data.type === 'CART_UPDATED') {
      const { payload } = event.data
      useCartStore.setState(payload)
    }
  }
}

// Хук для получения форматированной цены
export const useFormattedPrice = (price: number) => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

// Хук для получения информации о доставке
export const useDeliveryInfo = () => {
  const totalPrice = useCartStore(state => state.getTotalPrice())
  const cartWeight = useCartStore(state => state.getCartWeight())
  
  const freeDeliveryThreshold = 5000 // Бесплатная доставка от 5000 руб
  const deliveryCost = totalPrice >= freeDeliveryThreshold ? 0 : 300
  const isFreeDelivery = totalPrice >= freeDeliveryThreshold
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - totalPrice)
  
  return {
    deliveryCost,
    isFreeDelivery,
    remainingForFreeDelivery,
    cartWeight,
    estimatedDeliveryDays: cartWeight > 5 ? '3-5 дней' : '1-2 дня'
  }
}