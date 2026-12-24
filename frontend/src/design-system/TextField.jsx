import { useState } from 'react'

/** @param {import('react').ComponentProps<'input'> & { label: string }} props */
export default function TextField({ label, className = '', ...props }) {
  // Browsers also match :focus-visible when a text input is clicked.
  const [pointerFocus, setPointerFocus] = useState(false)

  return (
    <label
      className="text-field block text-2xl"
      onPointerDown={() => setPointerFocus(true)}
      onBlur={() => setPointerFocus(false)}
    >
      {label}
      <span className="field-control mt-1 block">
        <input
          {...props}
          data-pointer-focus={pointerFocus || undefined}
          className={`block w-full border-2 border-sky-300 bg-ink px-3 py-2 font-sans text-lg ${className}`}
        />
      </span>
    </label>
  )
}
