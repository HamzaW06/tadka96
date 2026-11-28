import MenuCard, { type MenuCardItem } from '@/components/menu/MenuCard'

interface MenuSectionProps {
  category: { id: string; name: string; slug: string; note: string | null }
  items: MenuCardItem[]
}

export default function MenuSection({ category, items }: MenuSectionProps) {
  if (items.length === 0) return null
  // Available items first, sold-out ones at the end of the section
  const sorted = [...items.filter((i) => i.isAvailable), ...items.filter((i) => !i.isAvailable)]

  return (
    <section id={`category-${category.slug}`} className="scroll-mt-40 py-10" aria-labelledby={`heading-${category.slug}`}>
      <div className="mb-6">
        <h2 id={`heading-${category.slug}`} className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-2">
          {category.name}
        </h2>
        {category.note && (
          <p className="text-secondary/90 text-sm italic bg-secondary/5 border border-secondary/20 rounded-lg px-3 py-2 inline-block">
            {category.note}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {sorted.map((item) => (
          <MenuCard key={item.id} item={{ ...item, category: { slug: category.slug } }} />
        ))}
      </div>
    </section>
  )
}
