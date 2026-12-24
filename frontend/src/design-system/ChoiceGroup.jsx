/** @param {{ label: string, name: string, options: (string | number)[], defaultValue?: string | number }} props */
export default function ChoiceGroup({ label, name, options, defaultValue }) {
  return (
    <fieldset className="text-2xl">
      <legend>{label}</legend>
      <div className="choice-options mt-1 flex gap-3">
        {options.map(option => (
          <label key={option} className="flex-1 cursor-pointer border-2 border-sky-300 bg-ink py-1 text-center has-checked:bg-ocean has-focus-visible:outline-2">
            <input type="radio" name={name} value={option} defaultChecked={option === defaultValue} className="sr-only" />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
