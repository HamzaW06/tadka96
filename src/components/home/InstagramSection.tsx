import { FacebookIcon, InstagramIcon } from '@/components/ui/Icons'

export default function InstagramSection({ handle, instagramUrl, facebookUrl }: { handle: string; instagramUrl: string; facebookUrl: string }) {
  if (!instagramUrl && !facebookUrl) return null
  return (
    <section className="py-14 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-2">Follow Along</p>
        <h2 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-3">{handle || 'Follow Us'}</h2>
        <p className="text-text-secondary mb-8 max-w-lg mx-auto">
          Daily specials, behind-the-scenes content, and the latest from the Tadka 96 kitchen.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 text-white font-semibold px-6 py-3 rounded-full transition-all hover:opacity-90 hover:-translate-y-0.5"
            >
              <InstagramIcon />
              Follow on Instagram
            </a>
          )}
          {facebookUrl && (
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-full transition-all hover:-translate-y-0.5"
            >
              <FacebookIcon />
              Follow on Facebook
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
