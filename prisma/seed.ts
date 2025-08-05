import { PrismaClient, Size } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Начинаем seed данных...')

  // Создаем категории
  const categories = [
    {
      name: 'Жакеты',
      slug: 'zhakety',
      description: 'Элегантные жакеты для деловых и торжественных случаев',
      imageUrl: '/images/categories/jackets.jpg'
    },
    {
      name: 'Пальто',
      slug: 'palto',
      description: 'Стильные пальто для холодного времени года',
      imageUrl: '/images/categories/coats.jpg'
    },
    {
      name: 'Платья',
      slug: 'platya',
      description: 'Изысканные платья для любого повода',
      imageUrl: '/images/categories/dresses.jpg'
    },
    {
      name: 'Блузы',
      slug: 'bluzy',
      description: 'Утонченные блузы из премиальных тканей',
      imageUrl: '/images/categories/blouses.jpg'
    },
    {
      name: 'Брюки',
      slug: 'bryuki',
      description: 'Элегантные брюки классического кроя',
      imageUrl: '/images/categories/trousers.jpg'
    },
    {
      name: 'Юбки',
      slug: 'yubki',
      description: 'Стильные юбки различных силуэтов',
      imageUrl: '/images/categories/skirts.jpg'
    },
    {
      name: 'Тренчи',
      slug: 'trenchi',
      description: 'Классические тренчи из высококачественных материалов',
      imageUrl: '/images/categories/trenches.jpg'
    },
    {
      name: 'Костюмы',
      slug: 'kostyumy',
      description: 'Деловые костюмы премиум класса',
      imageUrl: '/images/categories/suits.jpg'
    },
    {
      name: 'Комбинезоны',
      slug: 'kombinezony',
      description: 'Модные комбинезоны для особых случаев',
      imageUrl: '/images/categories/jumpsuits.jpg'
    },
    {
      name: 'Рубашки',
      slug: 'rubashki',
      description: 'Классические рубашки из натуральных тканей',
      imageUrl: '/images/categories/shirts.jpg'
    }
  ]

  console.log('📁 Создаем категории...')
  const createdCategories = await Promise.all(
    categories.map(category =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: {},
        create: category
      })
    )
  )

  // Создаем товары премиум сегмента
  const products = [
    // Жакеты
    {
      name: 'Жакет из шерсти букле Chanel-style',
      slug: 'zhaket-sherst-bukle-chanel',
      description: 'Элегантный жакет в стиле Chanel из шерсти букле с золотистыми пуговицами и контрастной окантовкой',
      price: 18500,
      material: 'Шерсть букле',
      composition: '70% шерсть, 20% полиэстер, 10% эластан',
      care: 'Химчистка, не отбеливать, гладить при низкой температуре',
      categorySlug: 'zhakety'
    },
    {
      name: 'Приталенный пиджак из кашемира',
      slug: 'pritralennyy-pidzhak-kashemira',
      description: 'Роскошный приталенный пиджак из 100% кашемира с шелковой подкладкой',
      price: 25000,
      material: 'Кашемир',
      composition: '100% кашемир, подкладка: 100% шелк',
      care: 'Только химчистка, не отжимать',
      categorySlug: 'zhakety'
    },
    // Пальто
    {
      name: 'Пальто-кокон из альпаки',
      slug: 'palto-kokon-alpaka',
      description: 'Утепленное пальто свободного кроя из шерсти альпаки с капюшоном',
      price: 22000,
      material: 'Шерсть альпаки',
      composition: '80% шерсть альпаки, 20% шерсть мериноса',
      care: 'Химчистка, хранить на плечиках',
      categorySlug: 'palto'
    },
    {
      name: 'Классическое пальто из кашемира',
      slug: 'klassicheskoe-palto-kashemira',
      description: 'Двубортное пальто классического кроя из премиального кашемира',
      price: 35000,
      material: 'Кашемир',
      composition: '100% кашемир',
      care: 'Только химчистка, избегать намокания',
      categorySlug: 'palto'
    },
    // Платья
    {
      name: 'Коктейльное платье из шелка',
      slug: 'kokteylnoe-plate-shelka',
      description: 'Элегантное коктейльное платье из натурального шелка с кружевными вставками',
      price: 15500,
      material: 'Натуральный шелк',
      composition: '100% шелк, кружево: хлопок',
      care: 'Деликатная стирка при 30°C, гладить через ткань',
      categorySlug: 'platya'
    },
    {
      name: 'Вечернее платье макси',
      slug: 'vechernee-plate-maksi',
      description: 'Роскошное вечернее платье в пол из струящегося шифона с вышивкой бисером',
      price: 28000,
      material: 'Шифон',
      composition: '100% шелковый шифон, вышивка: стеклярус, бисер',
      care: 'Только химчистка, хранить в чехле',
      categorySlug: 'platya'
    },
    {
      name: 'Деловое платье-футляр',
      slug: 'delovoe-plate-futlyar',
      description: 'Строгое платье-футляр из костюмной ткани премиум качества',
      price: 12500,
      material: 'Костюмная ткань',
      composition: '98% шерсть, 2% эластан',
      care: 'Химчистка, гладить с изнанки',
      categorySlug: 'platya'
    },
    // Блузы
    {
      name: 'Шелковая блуза с бантом',
      slug: 'shelkovaya-bluza-bantom',
      description: 'Изысканная блуза из натурального шелка с декоративным бантом',
      price: 8500,
      material: 'Натуральный шелк',
      composition: '100% шелк',
      care: 'Ручная стирка в холодной воде, не отжимать',
      categorySlug: 'bluzy'
    },
    {
      name: 'Блуза из хлопкового поплина',
      slug: 'bluza-khlopkovogo-poplina',
      description: 'Классическая белая блуза из премиального хлопкового поплина',
      price: 6500,
      material: 'Хлопковый поплин',
      composition: '100% хлопок',
      care: 'Стирка при 40°C, гладить во влажном состоянии',
      categorySlug: 'bluzy'
    },
    // Брюки
    {
      name: 'Широкие брюки из льна',
      slug: 'shirokie-bryuki-lna',
      description: 'Комфортные широкие брюки из премиального льна с высокой посадкой',
      price: 9500,
      material: 'Лен',
      composition: '100% лен',
      care: 'Стирка при 30°C, гладить во влажном состоянии',
      categorySlug: 'bryuki'
    },
    {
      name: 'Классические брюки со стрелками',
      slug: 'klassicheskie-bryuki-strelkami',
      description: 'Элегантные брюки прямого кроя со стрелками из шерстяной ткани',
      price: 11500,
      material: 'Шерсть',
      composition: '95% шерсть, 5% эластан',
      care: 'Химчистка, профессиональная глажка',
      categorySlug: 'bryuki'
    },
    // Юбки
    {
      name: 'Плиссированная юбка-миди',
      slug: 'plissirovannaya-yubka-midi',
      description: 'Элегантная плиссированная юбка длины миди из шелкового креп-жоржета',
      price: 7500,
      material: 'Креп-жоржет',
      composition: '100% шелк',
      care: 'Химчистка, не гладить плиссировку',
      categorySlug: 'yubki'
    },
    {
      name: 'Кожаная юбка-карандаш',
      slug: 'kozhanaya-yubka-karandash',
      description: 'Стильная юбка-карандаш из натуральной кожи премиум качества',
      price: 16500,
      material: 'Натуральная кожа',
      composition: '100% кожа наппа, подкладка: вискоза',
      care: 'Профессиональная чистка кожи, использовать кондиционер',
      categorySlug: 'yubki'
    },
    // Тренчи
    {
      name: 'Классический тренч Burberry-style',
      slug: 'klassicheskiy-trench-burberry',
      description: 'Культовый тренч в стиле Burberry из водоотталкивающего габардина',
      price: 32000,
      material: 'Габардин',
      composition: '100% хлопковый габардин с водоотталкивающей пропиткой',
      care: 'Профессиональная чистка, восстановление пропитки',
      categorySlug: 'trenchi'
    },
    // Костюмы
    {
      name: 'Деловой костюм из шерсти',
      slug: 'delovoy-kostyum-shersti',
      description: 'Элегантный деловой костюм (жакет + брюки) из итальянской шерсти',
      price: 24500,
      material: 'Итальянская шерсть',
      composition: '98% шерсть, 2% эластан',
      care: 'Химчистка, профессиональная глажка и отпаривание',
      categorySlug: 'kostyumy'
    },
    {
      name: 'Твидовый костюм Chanel-style',
      slug: 'tvidovyy-kostyum-chanel',
      description: 'Роскошный твидовый костюм в стиле Chanel с фирменной отделкой',
      price: 42000,
      material: 'Твид букле',
      composition: '60% шерсть, 30% хлопок, 10% шелк',
      care: 'Только химчистка, хранить на плечиках',
      categorySlug: 'kostyumy'
    },
    // Комбинезоны
    {
      name: 'Шелковый комбинезон',
      slug: 'shelkovyy-kombinezon',
      description: 'Утонченный комбинезон из струящегося шелка с поясом',
      price: 19500,
      material: 'Натуральный шелк',
      composition: '100% шелк',
      care: 'Деликатная стирка или химчистка',
      categorySlug: 'kombinezony'
    },
    // Рубашки
    {
      name: 'Рубашка из египетского хлопка',
      slug: 'rubashka-egipetskogo-khlopka',
      description: 'Классическая белая рубашка из премиального египетского хлопка',
      price: 7200,
      material: 'Египетский хлопок',
      composition: '100% египетский хлопок',
      care: 'Стирка при 60°C, профессиональная глажка',
      categorySlug: 'rubashki'
    },
    {
      name: 'Рубашка oversize из льна',
      slug: 'rubashka-oversize-lna',
      description: 'Современная рубашка свободного кроя из премиального льна',
      price: 8500,
      material: 'Лен',
      composition: '100% лен',
      care: 'Стирка при 40°C, гладить во влажном состоянии',
      categorySlug: 'rubashki'
    },
    // Дополнительные товары
    {
      name: 'Кашемировый кардиган',
      slug: 'kashemirovyy-kardigan',
      description: 'Уютный длинный кардиган из мягкого кашемира с поясом',
      price: 21000,
      material: 'Кашемир',
      composition: '100% кашемир',
      care: 'Только химчистка, хранить сложенным',
      categorySlug: 'zhakety'
    },
    {
      name: 'Платье-рубашка из шелка',
      slug: 'plate-rubashka-shelka',
      description: 'Универсальное платье-рубашка из натурального шелка',
      price: 13500,
      material: 'Натуральный шелк',
      composition: '100% шелк',
      care: 'Деликатная стирка при 30°C',
      categorySlug: 'platya'
    },
    {
      name: 'Брюки-палаццо из вискозы',
      slug: 'bryuki-palazzo-viskozy',
      description: 'Элегантные широкие брюки из струящейся вискозы',
      price: 8900,
      material: 'Вискоза',
      composition: '100% вискоза',
      care: 'Деликатная стирка, гладить с изнанки',
      categorySlug: 'bryuki'
    },
    {
      name: 'Асимметричная юбка из креп-сатина',
      slug: 'asimmetrichnaya-yubka-krep-satina',
      description: 'Модная асимметричная юбка из благородного креп-сатина',
      price: 9800,
      material: 'Креп-сатин',
      composition: '97% полиэстер, 3% эластан',
      care: 'Деликатная стирка при 30°C, не отжимать',
      categorySlug: 'yubki'
    },
    {
      name: 'Пальто-халат из шерсти',
      slug: 'palto-khalat-shersti',
      description: 'Стильное пальто-халат свободного кроя с поясом',
      price: 26500,
      material: 'Шерсть',
      composition: '90% шерсть, 10% кашемир',
      care: 'Химчистка, хранить на плечиках',
      categorySlug: 'palto'
    }
  ]

  console.log('👗 Создаем товары...')
  
  const sizes: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  const colors = ['Черный', 'Белый', 'Серый', 'Бежевый', 'Темно-синий', 'Коричневый', 'Розовый', 'Красный']

  for (const productData of products) {
    const { categorySlug, ...productInfo } = productData
    const category = createdCategories.find(cat => cat.slug === categorySlug)
    
    if (!category) continue

    const product = await prisma.product.upsert({
      where: { slug: productInfo.slug },
      update: {},
      create: {
        ...productInfo,
        categoryId: category.id
      }
    })

    // Создаем варианты товара (размеры и цвета)
    const productSizes = sizes.slice(0, Math.floor(Math.random() * 4) + 3) // 3-6 размеров
    const productColors = colors.slice(0, Math.floor(Math.random() * 3) + 2) // 2-4 цвета

    for (const size of productSizes) {
      for (const color of productColors) {
        const sku = `${product.slug}-${size}-${color.toLowerCase().replace(' ', '-')}`
        const stock = Math.floor(Math.random() * 10) + 1 // 1-10 штук в наличии

        await prisma.productVariant.upsert({
          where: { sku },
          update: {},
          create: {
            productId: product.id,
            size,
            color,
            stock,
            sku
          }
        })
      }
    }

    // Создаем изображения товара
    const imageCount = Math.floor(Math.random() * 4) + 2 // 2-5 изображений
    for (let i = 0; i < imageCount; i++) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: `/images/products/${product.slug}-${i + 1}.jpg`,
          alt: `${product.name} - изображение ${i + 1}`,
          isPrimary: i === 0,
          order: i
        }
      })
    }
  }

  console.log('✅ Seed данных завершен!')
  console.log(`📦 Создано категорий: ${createdCategories.length}`)
  console.log(`👗 Создано товаров: ${products.length}`)
}

main()
  .catch((e) => {
    console.error('❌ Ошибка при выполнении seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })