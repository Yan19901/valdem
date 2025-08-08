const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function updateVariantPrices() {
  try {
    console.log('Начинаем обновление цен вариантов...')
    
    // Получить все продукты с их вариантами
    const products = await prisma.product.findMany({
      include: {
        variants: true
      }
    })

    console.log(`Найдено ${products.length} продуктов`)

    for (const product of products) {
      if (product.variants.length > 0) {
        console.log(`Обновляем варианты для продукта: ${product.name}`)
        
        // Обновить все варианты этого продукта, используя цену продукта
        await prisma.productVariant.updateMany({
          where: {
            productId: product.id
          },
          data: {
            price: product.price
          }
        })
        
        console.log(`  - Обновлено ${product.variants.length} вариантов`)
      }
    }

    console.log('✅ Обновление цен вариантов завершено!')
    
  } catch (error) {
    console.error('❌ Ошибка при обновлении цен:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateVariantPrices()