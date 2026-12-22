/** @param {import('react').ComponentProps<'input'> & { label: string }} props */
export default function TextField({ label, className = '', ...props }) {
  return (
    <label className="block text-2xl">
      {label}
      <input
        {...props}
        className={`mt-1 block w-full border-2 border-sky-300 bg-ink px-3 py-2 font-sans text-lg ${className}`}
      />
    </label>
  )
}
