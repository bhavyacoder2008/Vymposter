const primaryColors = ['#ffb529', '#fff9ab', 'var(--color-sun)', '#ffffff']
const secondaryColors = ['#003779', '#65caff', 'var(--color-ocean)', '#c4f6ff']

/** @param {import('react').ComponentProps<'button'> & { primary?: boolean }} props */
export default function MenuButton({ children, primary = false, className = '', type = 'button', ...props }) {
  const [shadow, edge, face, glint] = primary ? primaryColors : secondaryColors

  return (
    <button
      type={type}
      {...props}
      className={`menu-button arcade-action relative flex items-center justify-center whitespace-nowrap leading-none hover:brightness-110 ${primary ? 'text-ink' : 'text-white'} ${className}`}
    >
      <svg
        className="absolute inset-0 size-full"
        aria-hidden="true"
        viewBox="0 0 122 31"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        <path fill="var(--color-ink)" d="M6 0H116V2H118V4H120V6H122V25H120V27H118V29H116V31H6V29H4V27H2V25H0V6H2V4H4V2H6Z" />
        <path fill={shadow} d="M6 2H116V4H118V6H120V24H118V26H116V28H6V26H4V24H2V6H4V4H6Z" />
        <path fill={edge} d="M6 1H116V3H118V5H120V7H121V21H119V23H117V25H5V23H3V21H1V6H3V5H4V3H6Z" />
        <path fill={face} d="M7 4H115V6H117V8H119V20H117V22H115V23H7V22H5V20H3V8H5V6H7Z" />
        <path fill={glint} d="M6 3H8V4H6ZM4 5H6V6H4ZM3 6H4V8H3ZM115 3H116V5H115ZM117 5H118V7H117Z" />
      </svg>
      <span className="relative flex items-center justify-center gap-[0.4em] pb-[0.14em]">
        {primary && (
          <svg aria-hidden="true" viewBox="0 0 9 11" className="h-[0.64em]" shapeRendering="crispEdges">
            <path fill="currentColor" d="M0 0H3V1H5V2H6V3H7V4H9V7H7V8H6V9H5V10H3V11H0Z" />
            <path fill="var(--color-cream)" d="M1 1H2V2H4V3H5V4H6V5H8V6H6V7H5V8H4V9H2V10H1Z" />
          </svg>
        )}
        {children}
      </span>
    </button>
  )
}
