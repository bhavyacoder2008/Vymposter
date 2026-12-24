/** @param {import('react').ComponentProps<'button'>} props */
export default function ActionButton({ type = 'button', className = '', ...props }) {
  return (
    <button
      type={type}
      {...props}
      className={`action-button w-full bg-sun py-2 text-3xl text-ink shadow-action hover:brightness-110 ${className}`}
    />
  )
}
