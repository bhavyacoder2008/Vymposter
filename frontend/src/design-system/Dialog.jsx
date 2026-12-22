import { useId, useLayoutEffect, useRef } from 'react'

/** @param {{ title: string, onClose: () => void, children: import('react').ReactNode }} props */
export default function Dialog({ title, onClose, children }) {
  const titleId = useId()
  const dialog = useRef(null)

  // Close before unmount so the browser can restore focus to the menu.
  useLayoutEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="m-auto max-h-[90dvh] w-[min(92vw,30rem)] overflow-auto border-4 border-sky-300 bg-panel p-5 text-cream shadow-panel backdrop:bg-depth/80 sm:p-7"
      aria-labelledby={titleId}
      onCancel={onClose}
      onClick={event => {
        if (event.target !== dialog.current) return
        const box = dialog.current.getBoundingClientRect()
        if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) onClose()
      }}
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-4xl leading-none text-sun sm:text-5xl" id={titleId}>{title}</h2>
        <button type="button" className="size-11 shrink-0 border-2 border-sky-300 bg-ink text-3xl hover:bg-ocean" aria-label="Close" onClick={onClose}>
          ✕
        </button>
      </div>
      {children}
    </dialog>
  )
}
