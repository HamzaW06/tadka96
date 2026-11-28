import type { Metadata } from 'next'
import FaqClient, { type FaqSection } from './FaqClient'
import { getSettings } from '@/lib/settings'
import { groupWeekHours } from '@/lib/hours'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Frequently asked questions about Tadka 96 — Halal certification, hours, spice levels, catering, ordering, and more.',
  alternates: { canonical: '/faq' },
}

export default async function FaqPage() {
  const s = await getSettings()
  const hours = groupWeekHours(s.hoursConfig.hours)
    .map((g) => `${g.label}: ${g.value}`)
    .join('; ')
  const phone = s.phone || 'us'
  const social = s.instagramHandle ? ` Follow us on Instagram (${s.instagramHandle}) or call` : ' Call'

  const sections: FaqSection[] = [
    {
      category: 'Food & Dietary',
      items: [
        {
          q: 'Is Tadka 96 100% Halal?',
          a: 'Yes — every piece of meat and poultry served at Tadka 96 is 100% Halal certified.',
        },
        {
          q: 'Do you have vegetarian options?',
          a: 'Absolutely. Our "All Is Veg" section is entirely vegetarian — Palak Paneer, Butter Paneer, Paneer Tikka Masala, Daal Tadka, Bhindi Masala and more — plus vegetarian appetizers, drinks, and desserts. Use the Vegetarian filter on our menu page to see them all.',
        },
        {
          q: 'What spice levels do you offer?',
          a: 'We customize every dish: Mild, Medium, or Spicy. Just let us know when you order — in person, by phone, or in the notes on DoorDash/Uber Eats.',
        },
        {
          q: 'Do entrees come with sides?',
          a: 'Yes! Our curry entrees are served with rice and naan. You can upgrade to garlic naan or add extras — see the Add Ons section of the menu.',
        },
        {
          q: 'Do you have gluten-free options?',
          a: 'Several of our curries are naturally gluten-free. Please tell us about any allergies when ordering. Our kitchen handles wheat (naan, paratha), dairy and nuts, so cross-contact is possible.',
        },
      ],
    },
    {
      category: 'Hours & Location',
      items: [
        { q: 'What are your hours?', a: `${hours}.` },
        { q: 'Where are you located?', a: `${s.address}. Parking is available on site.` },
        {
          q: 'Are you open on holidays?',
          a: `Holiday hours are posted on our Order and Contact pages.${social} ${phone} for the most current hours.`,
        },
        {
          q: 'What are the Tadka Time weekend specials?',
          a: 'Friday through Sunday we serve weekend favorites like Chicken Biryani, Goat Biryani, Goat Vindaloo and Pani Puri. They sell out — come early!',
        },
      ],
    },
    {
      category: 'Ordering & Delivery',
      items: [
        {
          q: 'How can I order?',
          a: `Call us at ${phone}${s.doordashUrl ? ', order on DoorDash' : ''}${s.ubereatsUrl ? ', or order on Uber Eats' : ''}. We offer dine-in, takeout, and delivery.`,
        },
        {
          q: 'Do you take reservations?',
          a: 'We are a walk-in restaurant. For large groups or events, please call us or fill out our catering inquiry form.',
        },
        ...(s.gratuityNote ? [{ q: 'Is there a gratuity charge?', a: s.gratuityNote }] : []),
      ],
    },
    {
      category: 'Catering',
      items: [
        {
          q: 'Do you offer catering?',
          a: 'Yes! We cater weddings, birthdays, corporate events, religious celebrations, family gatherings, and more.',
        },
        {
          q: 'How do I book catering?',
          a: `Fill out the catering inquiry form on our website or call ${phone}. We recommend reaching out at least 2–3 weeks ahead for larger events.`,
        },
        { q: 'Is there a minimum for catering?', a: 'Minimums depend on the event. Contact us and we will work with your needs and budget.' },
      ],
    },
    {
      category: 'About Tadka 96',
      items: [
        {
          q: 'What does "Tadka" mean?',
          a: '"Tadka" is a traditional Indian technique where whole spices are bloomed in hot oil or ghee and poured over a dish as a finishing flourish — the step that turns a good dish into an extraordinary one.',
        },
        {
          q: 'What does the "96" represent?',
          a: "The 96 is a tribute to a meaningful year in our family's history — a symbol of the memories and inspiration behind Tadka 96.",
        },
        {
          q: 'How do I reach you?',
          a: `Call ${phone}${s.email ? `, email ${s.email}` : ''}, or use the form on our Contact page.${s.instagramHandle ? ` You can also DM us on Instagram ${s.instagramHandle}.` : ''}`,
        },
      ],
    },
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: sections.flatMap((sec) =>
      sec.items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } }))
    ),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <FaqClient sections={sections} phone={s.phone} phoneHref={s.phoneHref} />
    </>
  )
}
