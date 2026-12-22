export default function Sprite({ outline, className, id = className, children, source = '#cast-art' }) {
  return (
    <g className={className}>
      <clipPath id={id}><path d={outline} /></clipPath>
      <use href={source} clipPath={`url(#${id})`} />
      {children}
    </g>
  )
}
