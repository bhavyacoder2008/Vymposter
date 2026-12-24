import { useId, useLayoutEffect, useRef } from 'react'
import './console-dialog.css'

/** @param {{ title: string, variant?: 'standard' | 'console', onClose: () => void, children: import('react').ReactNode }} props */
export default function Dialog({ title, variant = 'standard', onClose, children }) {
  const titleId = useId()
  const dialog = useRef(null)
  const isConsole = variant === 'console'

  // Close before unmount so the browser can restore focus to the menu.
  useLayoutEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className={`m-auto max-h-[90dvh] overflow-auto text-cream backdrop:bg-depth/80 ${isConsole
        ? 'console-dialog'
        : 'w-[min(92vw,30rem)] border-4 border-sky-300 bg-panel p-5 shadow-panel sm:p-7'}`}
      aria-labelledby={titleId}
      onCancel={onClose}
      onClick={event => {
        if (event.target !== dialog.current) return
        const box = dialog.current.getBoundingClientRect()
        if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) onClose()
      }}
    >
      <div className={isConsole ? 'console-frame' : undefined}>
        <div className={isConsole ? 'console-header' : 'mb-6 flex items-center justify-between gap-4'}>
          <h2 className="text-4xl leading-none text-sun sm:text-5xl" id={titleId}>{title}</h2>
          <button type="button" className={isConsole ? 'console-close' : 'size-11 shrink-0 border-2 border-sky-300 bg-ink text-3xl hover:bg-ocean'} aria-label="Close" onClick={onClose}>
            {isConsole ? (
              <svg viewBox="0 0 32 34" aria-hidden="true">
                <path fill="#000f29" d="M0 4L4 0H24L32 8V29L27 34H4L0 30Z" />
                <path fill="#35d6ff" d="M2 5L5 2H23L30 9V27L26 31H5L2 28Z" />
                <path fill="currentColor" d="M4 6L6 4H22L28 10V26L25 29H6L4 27Z" />
                <path stroke="var(--color-cream)" strokeWidth="3" d="M10 10L22 22M22 10L10 22" />
              </svg>
            ) : '✕'}
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
