import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import ContactForm from '@/components/contact/ContactForm'
import MapEmbed from '@/components/ui/MapEmbed'
import HoursList from '@/components/ui/HoursList'
import { ClockIcon, FacebookIcon, InstagramIcon, MailIcon, MapPinIcon, PhoneIcon } from '@/components/ui/Icons'
import { getSettings } from '@/lib/settings'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact Tadka 96 Indian Fusion Restaurant in League City, TX. Call, email, or send us a message.',
  alternates: { canonical: '/contact' },
}

function Card({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="bg-card-bg rounded-2xl border border-white/10 p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center">{icon}</div>
        <h2 className="text-text-primary font-semibold">{title}</h2>
      </div>
      <div className="text-text-secondary text-sm">{children}</div>
    </div>
  )
}

export default async function ContactPage() {
  const s = await getSettings()

  return (
    <div className="min-h-screen pt-16 md:pt-20 page-transition">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="text-center mb-10">
          <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-2">Get in Touch</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-text-primary mb-3">Contact Us</h1>
          <p className="text-text-secondary">Questions, feedback, large orders, or just want to say hi? We&apos;d love to hear from you.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          <div className="space-y-5">
            <Card icon={<MapPinIcon />} title="Address">
              <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                {s.addressLine1}
                <br />
                {s.addressLine2}
              </a>
            </Card>
            {s.phoneHref && (
              <Card icon={<PhoneIcon />} title="Phone">
                <a href={s.phoneHref} className="hover:text-accent transition-colors text-base">{s.phone}</a>
              </Card>
            )}
            {s.email && (
              <Card icon={<MailIcon />} title="Email">
                <a href={`mailto:${s.email}`} className="hover:text-accent transition-colors break-all">{s.email}</a>
              </Card>
            )}
            <Card icon={<ClockIcon />} title="Hours">
              <HoursList config={s.hoursConfig} compact />
            </Card>
            <div className="flex flex-wrap gap-3">
              {s.instagramUrl && (
                <a
                  href={s.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-card-bg hover:bg-accent/10 border border-white/10 hover:border-accent/30 text-text-secondary hover:text-accent rounded-xl px-4 py-3 text-sm transition-all"
                >
                  <InstagramIcon className="w-4 h-4" />
                  {s.instagramHandle || 'Instagram'}
                </a>
              )}
              {s.facebookUrl && (
                <a
                  href={s.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-card-bg hover:bg-blue-900/20 border border-white/10 hover:border-blue-500/30 text-text-secondary hover:text-blue-400 rounded-xl px-4 py-3 text-sm transition-all"
                >
                  <FacebookIcon className="w-4 h-4" />
                  Facebook
                </a>
              )}
            </div>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold text-text-primary mb-5">Send a Message</h2>
            <ContactForm />
          </div>
        </div>

        <div className="mt-10">
          <MapEmbed src={s.mapsEmbedUrl} title="Map showing Tadka 96's location" />
        </div>
      </div>
    </div>
  )
}
