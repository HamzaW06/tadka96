export default function MapEmbed({ src, title, className = 'h-64 sm:h-80' }: { src: string; title: string; className?: string }) {
  return (
    <div className={`rounded-2xl overflow-hidden border border-white/10 bg-card-bg ${className}`}>
      <iframe
        src={src}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title={title}
      />
    </div>
  )
}
