import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { randomBytes } from 'crypto'
import { DEFAULT_SETTINGS, LEGACY_PLACEHOLDER_URLS } from '../src/lib/settings-defaults'
import { imageMap, vegetarianItems } from './menu-extras'

// Safe to run any time (it also runs automatically during `npm run build`):
//  • creates an admin account only if there are no users yet
//  • adds any missing settings without touching values the owner has edited
//  • seeds the full menu only on a brand-new, empty database
//
// `npm run db:seed -- --reset` wipes everything and starts fresh (dev only).

const prisma = new PrismaClient()
const RESET = process.argv.includes('--reset')

async function resetDatabase() {
  if (process.env.NODE_ENV === 'production' && !process.argv.includes('--force')) {
    throw new Error('Refusing to --reset in production. Add --force if you really mean it.')
  }
  console.log('🧹 Resetting database...')
  await prisma.menuItem.deleteMany()
  await prisma.category.deleteMany()
  await prisma.special.deleteMany()
  await prisma.user.deleteMany()
  await prisma.setting.deleteMany()
  await prisma.contactSubmission.deleteMany()
  await prisma.emailSignup.deleteMany()
  await prisma.image.deleteMany()
}

async function ensureAdmin() {
  // Emergency reset: set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_RESET_PASSWORD=true,
  // redeploy (or run `npm run db:seed`), then remove ADMIN_RESET_PASSWORD again.
  if (process.env.ADMIN_RESET_PASSWORD === 'true' && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const email = process.env.ADMIN_EMAIL.toLowerCase().trim()
    const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12)
    await prisma.user.upsert({ where: { email }, update: { password }, create: { email, password, name: 'Admin' } })
    console.log(`🔑 Password reset for ${email}. Remove ADMIN_RESET_PASSWORD from your environment now.`)
    return
  }
  if ((await prisma.user.count()) > 0) return
  // No password is ever hard-coded: use ADMIN_PASSWORD, or generate one.
  const email = (process.env.ADMIN_EMAIL || 'admin@tadka96.com').toLowerCase().trim()
  const generated = !process.env.ADMIN_PASSWORD
  const password = process.env.ADMIN_PASSWORD || randomBytes(12).toString('base64url')
  await prisma.user.create({
    data: { email, password: await bcrypt.hash(password, 12), name: 'Tadka 96 Admin' },
  })
  console.log(`✅ Admin account created: ${email}`)
  if (generated) {
    console.log(`🔑 Generated password (shown once): ${password}`)
    console.log('   Sign in and change it under Admin → Account & Staff.')
  }
}

async function ensureSettings() {
  const existing = await prisma.setting.findMany()
  const byKey = new Map(existing.map((s) => [s.key, s.value]))
  const missing = Object.entries(DEFAULT_SETTINGS).filter(([key]) => !byKey.has(key))
  if (missing.length) {
    await prisma.setting.createMany({
      data: missing.map(([key, value]) => ({ key, value })),
      skipDuplicates: true,
    })
    console.log(`✅ Added ${missing.length} new setting(s)`)
  }
  // Replace placeholder delivery links written by the original seed script.
  for (const [key, placeholders] of Object.entries(LEGACY_PLACEHOLDER_URLS)) {
    const current = byKey.get(key)
    if (current && placeholders.includes(current)) {
      await prisma.setting.update({ where: { key }, data: { value: DEFAULT_SETTINGS[key] } })
      console.log(`✅ Updated placeholder ${key}`)
    }
  }
}

async function seedMenu() {
  // Create categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Chicken Hit',
        slug: 'chicken-hit',
        note: 'All Entrees served with Rice and Naan. Add Aloo (Potato) for 2.96',
        sortOrder: 1,
      },
    }),
    prisma.category.create({
      data: {
        name: 'All Is Veg',
        slug: 'all-is-veg',
        note: 'All Entrees served with Rice and Naan. Substitute Garlic Naan for 1.00',
        sortOrder: 2,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Tadka Twists',
        slug: 'tadka-twists',
        note: 'All served with Fries',
        sortOrder: 3,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Tadka Bites',
        slug: 'tadka-bites',
        note: 'Appetizers — Perfect for sharing!',
        sortOrder: 4,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Tadka Time',
        slug: 'tadka-time',
        note: 'Friday–Sunday Only! Weekend Specials',
        sortOrder: 5,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Drinks',
        slug: 'drinks',
        note: null,
        sortOrder: 6,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Desserts',
        slug: 'desserts',
        note: 'Try Our Handmade Ice Cream!',
        sortOrder: 7,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Add Ons',
        slug: 'add-ons',
        note: null,
        sortOrder: 8,
      },
    }),
  ])

  const [
    chickenHit,
    allIsVeg,
    tadkaTwists,
    tadkaBites,
    tadkaTime,
    drinks,
    desserts,
    addOns,
  ] = categories

  console.log('✅ Categories created')

  // Chicken Hit items
  await prisma.menuItem.createMany({
    data: [
      {
        name: 'Chicken Tikka Masala',
        description: 'Boneless chicken simmered in a creamy, spiced tomato sauce. Rich, flavorful, and aromatic.',
        price: 19.96,
        categoryId: chickenHit.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 1,
      },
      {
        name: 'Butter Chicken',
        description: 'Boneless chicken cooked in a creamy, buttery sauce with mild spices. Smooth and rich.',
        price: 19.96,
        categoryId: chickenHit.id,
        isBestSeller: true,
        isSpicy: false,
        sortOrder: 2,
      },
      {
        name: 'Chicken Vindaloo',
        description: 'Spicy boneless chicken and potatoes cooked in a tangy, flavorful chili curry sauce.',
        price: 19.96,
        categoryId: chickenHit.id,
        isBestSeller: false,
        isSpicy: true,
        sortOrder: 3,
      },
      {
        name: 'Chicken Kadai',
        description: 'Chicken sautéed with bell peppers, onions, and bold spices in a kadai style curry.',
        price: 19.96,
        categoryId: chickenHit.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 4,
      },
      {
        name: 'Chicken Palak',
        description: 'Boneless chicken cooked in spinach paste in mildly spiced, creamy curry.',
        price: 19.96,
        categoryId: chickenHit.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 5,
      },
      {
        name: 'Chili Chicken',
        description: 'Chicken pan fried with onions, garlic, peppers, and sauce.',
        price: 19.96,
        categoryId: chickenHit.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 6,
      },
      {
        name: 'Tawa Chicken',
        description: 'Boldly spiced chicken leg quarter, seared on the tawa for smoky, juicy flavor.',
        price: 19.96,
        categoryId: chickenHit.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 7,
      },
    ],
  })

  // All Is Veg items
  await prisma.menuItem.createMany({
    data: [
      {
        name: 'Paneer Tikka Masala',
        description: 'Paneer cubes cooked in a creamy tomato-based sauce with bold, flavorful spices.',
        price: 17.96,
        categoryId: allIsVeg.id,
        isBestSeller: true,
        isSpicy: false,
        sortOrder: 1,
      },
      {
        name: 'Bindi Masala',
        description: 'Cut okra cooked in onion and tomato sauces, dry with homemade spices.',
        price: 14.96,
        categoryId: allIsVeg.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 2,
      },
      {
        name: 'Palak Paneer',
        description: 'Paneer cubes simmered in a creamy spinach gravy with mild, aromatic spices.',
        price: 16.96,
        categoryId: allIsVeg.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 3,
      },
      {
        name: 'Butter Paneer',
        description: 'Paneer cubes in a creamy, buttery sauce with warm, aromatic Indian spices.',
        price: 17.96,
        categoryId: allIsVeg.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 4,
      },
      {
        name: 'Daal Tadka',
        description: 'Yellow lentil cooked with onion and tomato, tempered with smoky flavor.',
        price: 14.96,
        categoryId: allIsVeg.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 5,
      },
      {
        name: 'Chili Paneer',
        description: 'Paneer tossed with onions, bell peppers, and spicy Indo Chinese chili sauce.',
        price: 16.96,
        categoryId: allIsVeg.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 6,
      },
      {
        name: 'Aloo Palak',
        description: 'Potatoes and spinach cooked with house spices.',
        price: 14.96,
        categoryId: allIsVeg.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 7,
      },
    ],
  })

  // Tadka Twists items
  await prisma.menuItem.createMany({
    data: [
      {
        name: 'Tadka Chicken Sandwich',
        description: 'Chicken tender with lettuce, and tadka sauce on a toasted bun.',
        price: 13.96,
        categoryId: tadkaTwists.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 1,
      },
      {
        name: 'Chicken Tikka Philly',
        description: 'Chicken tikka with sautéed onions, bell peppers, and melted cheese on a toasted hoagie roll.',
        price: 15.96,
        categoryId: tadkaTwists.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 2,
      },
      {
        name: 'Chicken Tikka Wrap',
        description: 'Chicken tikka wrapped in a flaky paratha with onions, bell peppers, and flavorful spices.',
        price: 14.96,
        categoryId: tadkaTwists.id,
        isBestSeller: true,
        isSpicy: false,
        sortOrder: 3,
      },
      {
        name: 'Paneer Tikka Wrap',
        description: 'Paneer tikka cubes wrapped in a flaky paratha with onions, bell peppers, and flavorful spices.',
        price: 14.96,
        categoryId: tadkaTwists.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 4,
      },
      {
        name: 'Loaded Chicken Fries',
        description: 'Crispy fries and chicken fritters, topped with jalapeños, and signature sauce.',
        price: 15.96,
        categoryId: tadkaTwists.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 5,
      },
      {
        name: '3pc Chicken Tenders',
        description: 'Three crispy, golden chicken tenders, perfectly seasoned.',
        price: 12.96,
        categoryId: tadkaTwists.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 6,
      },
      {
        name: 'Cheese Burger',
        description: 'Cheeseburger with two beef patties, cheese, lettuce, tomato, onion, mustard, mayo, and ketchup on a toasted bun.',
        price: 15.96,
        categoryId: tadkaTwists.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 7,
      },
      {
        name: 'Beef Philly Cheesesteak',
        description: 'Thinly sliced beef with melted cheese, sautéed onions, and peppers on a toasted hoagie roll.',
        price: 16.96,
        categoryId: tadkaTwists.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 8,
      },
    ],
  })

  // Tadka Bites items
  await prisma.menuItem.createMany({
    data: [
      {
        name: '2Pcs Veg Samosa',
        description: 'Crispy pastry filled with spiced potatoes and peas.',
        price: 5.96,
        categoryId: tadkaBites.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 1,
      },
      {
        name: '3Pcs Chicken Samosa',
        description: 'Crispy pastry filled with spiced minced chicken, deep fried to golden perfection.',
        price: 5.96,
        categoryId: tadkaBites.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 2,
      },
      {
        name: 'Samosa Chaat',
        description: 'Samosas topped with yogurt, chutneys and spices. Tangy, sweet, and crunchy.',
        price: 8.96,
        categoryId: tadkaBites.id,
        isBestSeller: true,
        isSpicy: false,
        sortOrder: 3,
      },
      {
        name: '4Pcs Veg Rolls',
        description: 'Golden fried rolls filled with seasoned vegetables, crispy outside, flavorful inside.',
        price: 5.96,
        categoryId: tadkaBites.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 4,
      },
      {
        name: '6Pcs Tadka Pops',
        description: 'Sweet, spicy, and savory bite sized chicken fritters, packed with bold flavor.',
        price: 10.96,
        categoryId: tadkaBites.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 5,
      },
      {
        name: 'Tadka Fries',
        description: 'Crispy fries tossed with bold house spices and a drizzle of sauce. Spicy and satisfying.',
        price: 6.96,
        categoryId: tadkaBites.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 6,
      },
    ],
  })

  // Tadka Time (Weekend Specials)
  await prisma.menuItem.createMany({
    data: [
      {
        name: 'Chicken Biryani',
        description: 'Weekend special chicken biryani — fragrant basmati rice layered with spiced chicken.',
        price: 19.96,
        categoryId: tadkaTime.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 1,
      },
      {
        name: 'Goat Biryani',
        description: 'Weekend special goat biryani — slow-cooked goat with aromatic basmati rice.',
        price: 21.96,
        categoryId: tadkaTime.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 2,
      },
      {
        name: '6Pcs Pani Puri',
        description: 'Weekend special pani puri — crispy hollow shells filled with spiced water and chutneys.',
        price: 6.96,
        categoryId: tadkaTime.id,
        isBestSeller: false,
        isSpicy: false,
        sortOrder: 3,
      },
      {
        name: 'Goat Vindaloo',
        description: 'Weekend special goat vindaloo — tender goat in a bold, tangy chili curry sauce.',
        price: 20.96,
        categoryId: tadkaTime.id,
        isBestSeller: false,
        isSpicy: true,
        sortOrder: 4,
      },
    ],
  })

  // Drinks
  await prisma.menuItem.createMany({
    data: [
      {
        name: 'Water Bottle',
        description: 'Bottled water',
        price: 1.96,
        categoryId: drinks.id,
        sortOrder: 1,
      },
      {
        name: 'Soda',
        description: 'Fountain soda',
        price: 2.96,
        categoryId: drinks.id,
        sortOrder: 2,
      },
      {
        name: 'Chai',
        description: 'Traditional Indian tea',
        price: 2.96,
        categoryId: drinks.id,
        sortOrder: 3,
      },
      {
        name: 'Masala Chai',
        description: 'Spiced masala tea',
        price: 4.96,
        categoryId: drinks.id,
        sortOrder: 4,
      },
      {
        name: 'Mango Lassi',
        description: 'Sweet mango yogurt drink',
        price: 5.96,
        categoryId: drinks.id,
        isBestSeller: false,
        sortOrder: 5,
      },
      {
        name: 'Sweet Lassi',
        description: 'Traditional sweet yogurt drink',
        price: 3.96,
        categoryId: drinks.id,
        sortOrder: 6,
      },
    ],
  })

  // Desserts
  await prisma.menuItem.createMany({
    data: [
      {
        name: 'Coconut Ice Cream',
        description: 'Handmade coconut ice cream',
        price: 3.96,
        priceSmall: 3.96,
        priceLarge: 5.96,
        categoryId: desserts.id,
        sortOrder: 1,
      },
      {
        name: 'Mango Ice Cream',
        description: 'Handmade mango ice cream',
        price: 3.96,
        priceSmall: 3.96,
        priceLarge: 5.96,
        categoryId: desserts.id,
        sortOrder: 2,
      },
      {
        name: 'Rose Ice Cream',
        description: 'Handmade rose ice cream',
        price: 3.96,
        priceSmall: 3.96,
        priceLarge: 5.96,
        categoryId: desserts.id,
        sortOrder: 3,
      },
      {
        name: 'Pistachio Ice Cream',
        description: 'Handmade pistachio ice cream',
        price: 3.96,
        priceSmall: 3.96,
        priceLarge: 5.96,
        categoryId: desserts.id,
        sortOrder: 4,
      },
      {
        name: 'Tutti Frutti Ice Cream',
        description: 'Handmade tutti frutti ice cream',
        price: 3.96,
        priceSmall: 3.96,
        priceLarge: 5.96,
        categoryId: desserts.id,
        sortOrder: 5,
      },
      {
        name: '3Pcs Gulab Jamun',
        description: 'Classic Indian dessert — soft milk dumplings soaked in rose-scented sugar syrup.',
        price: 4.96,
        categoryId: desserts.id,
        sortOrder: 6,
      },
    ],
  })

  // Add Ons
  await prisma.menuItem.createMany({
    data: [
      {
        name: 'Naan',
        description: 'Soft, freshly baked naan bread',
        price: 2.96,
        categoryId: addOns.id,
        sortOrder: 1,
      },
      {
        name: 'Garlic Naan',
        description: 'Naan topped with garlic and butter',
        price: 3.96,
        categoryId: addOns.id,
        sortOrder: 2,
      },
      {
        name: 'Papad',
        description: 'Crispy thin lentil wafer',
        price: 1.96,
        categoryId: addOns.id,
        sortOrder: 3,
      },
      {
        name: 'Rice',
        description: 'Steamed basmati rice',
        price: 1.96,
        categoryId: addOns.id,
        sortOrder: 4,
      },
      {
        name: 'Fries',
        description: 'Crispy golden fries',
        price: 3.96,
        categoryId: addOns.id,
        sortOrder: 5,
      },
      {
        name: 'Paratha',
        description: 'Flaky whole wheat flatbread',
        price: 2.96,
        categoryId: addOns.id,
        sortOrder: 6,
      },
    ],
  })

  for (const [name, image] of Object.entries(imageMap)) {
    await prisma.menuItem.updateMany({ where: { name }, data: { image } })
  }
  await prisma.menuItem.updateMany({ where: { name: { in: vegetarianItems } }, data: { isVegetarian: true } })
  console.log('✅ Menu items created')
}

async function main() {
  console.log('🌱 Preparing database...')
  if (RESET) await resetDatabase()

  await ensureAdmin()
  await ensureSettings()

  const alreadySeeded = await prisma.setting.findUnique({ where: { key: 'menu_seeded' } })
  if (!alreadySeeded) {
    if ((await prisma.category.count()) === 0) {
      await seedMenu()
    }
    await prisma.setting.create({ data: { key: 'menu_seeded', value: new Date().toISOString() } })
  }

  console.log('🎉 Database ready')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
