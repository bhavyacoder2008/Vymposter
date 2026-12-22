/** @param {import('react').ComponentProps<'button'> & { label: string }} props */
export default function IconButton({ label, children, className = '', ...props }) {
  return (
    <button type="button" {...props} className={`utility ${className}`} aria-label={label}>
      {children}
    </button>
  )
}
