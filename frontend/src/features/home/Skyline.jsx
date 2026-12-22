// Fixed coordinates keep the sky consistent across rerenders and resizes.
const stars = Array.from({ length: 86 }, (_, i) => ({
  left: `${(i * 73.7 + 5) % 100}%`,
  top: `${(i * i * 3.7 + 21 * i + 7) % 98}%`,
  animationDuration: `${2.3 + (i % 9) * 0.43}s`,
  animationDelay: `-${(i * 1.7) % 6}s`,
}))

function Buildings({ distant }) {
  const count = distant ? 45 : 29
  const width = 2000 / count
  return (
    <g fill={distant ? '#519bcd' : '#0b4a83'}>
      {Array.from({ length: count }, (_, i) => {
        const edge = Math.abs((i + 0.5) / count - 0.5) * 2
        const height = (distant ? 94 : 58) + (i * 97 + i * i * 17) % 70 + Math.floor(65 * edge)
        return (
          <g key={i} transform={`translate(${Math.floor(i * width)} ${300 - height})`}>
            {i % 3 === 0 && edge > 0.4 && <path d="M9 0v-16h8v-26h4v26h14V0Z" />}
            <rect width={width + 1} height={height} />
            <rect width={width - 8} height={height} fill="url(#windows)" opacity={distant ? 0.6 : 0.98} />
            {i % 3 === 1 && <rect className="lamp" x="10" y="39" width="9" height="13" fill="#fff894" style={{ animationDelay: `-${i * 1.1}s` }} />}
          </g>
        )
      })}
    </g>
  )
}

function PortraitCity() {
  return (
    <svg className="city" viewBox="0 0 941 650" preserveAspectRatio="none">
      <defs>
        <pattern id="windows" width="64" height="89" patternUnits="userSpaceOnUse">
          <path fill="#ffeb6a" d="M8 9h11v15H8ZM26 9h11v15H26ZM26 32h11v15H26ZM8 63h11v15H8Z" />
          <path fill="#9bdfff" d="M8 32h11v15H8ZM26 63h11v15H26Z" />
        </pattern>
        <g id="apartment">
          <path d="M0 0H58V600H0Z" />
          <rect x="6" y="4" width="50" height="596" fill="url(#windows)" />
        </g>
      </defs>
      <path fill="#2b8ccc" d="M0 104H99V128H216V170H687V99H941V650H0Z" />
      <g fill="#2076b8">
        <use href="#apartment" x="120" y="64" />
        <use href="#apartment" x="734" y="77" />
        <use href="#apartment" x="798" y="60" />
      </g>
      <g fill="#003970">
        <path d="M45 70V11H53V70ZM33 88V70H66V88H60V76H39V88ZM19 33H79V40H19ZM23 25H29V46H23ZM35 25H40V46H35ZM58 25H63V46H58ZM70 25H75V46H70Z" />
        <path d="M889 69V9H895V69ZM867 69H877V54H908V69H919V95H867Z" />
        <path fill="#ffe55b" d="M888 5H897V17H888Z" />
        <use href="#apartment" x="20" y="87" />
        <use href="#apartment" x="864" y="68" />
      </g>
      <path fill="#075693" d="M0 142H43V194H143V164H781V111H853V165H889V113H941V650H0Z" />
      <path fill="url(#windows)" d="M0 142H43V194H143V164H781V111H853V165H889V113H941V650H0Z" />
      <path className="lamp" fill="#075693" d="M789 184H820V204H789ZM4 150H22V180H4Z" />
    </svg>
  )
}

export default function Skyline({ portrait }) {
  return (
    <div className="scenery absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="stars">
        {stars.map((style, i) => <i key={i} style={style} />)}
      </div>
      <svg className="sun" viewBox="0 0 100 65">
        <defs>
          <linearGradient id="sunlight" x2="0" y2="1">
            <stop stopColor="#fff88b" />
            <stop offset="1" stopColor="#ffefa1" />
          </linearGradient>
        </defs>
        <path fill="url(#sunlight)" d="M0 65V43H1V37H3V32H5V28H7V24H10V20H13V17H16V14H19V11H23V9H27V6H32V4H37V2H44V1H56V2H63V4H68V6H73V9H77V11H81V14H84V17H87V20H90V24H93V28H95V32H97V37H99V43H100V65Z" />
      </svg>
      <svg className="clouds" viewBox="0 0 1600 330" preserveAspectRatio="none">
        <defs>
          <g id="cloud">
            <path fill="#fff9dd" d="M0 38H34V32H54V26H79V19H95V12H108V4H136V11H144V22H155V19H172V15H188V23H196V31H222V36H239V40H0Z" />
            <path fill="#fffef0" d="M53 26H79V19H95V12H108V4H136V11H115V19H101V24H86V29H53ZM155 19H172V15H188V23H155Z" />
            <path fill="#bee9ef" d="M94 38V32H110V25H126V30H147V38ZM211 40H273V44H211Z" />
          </g>
        </defs>
        <g className="cloud-bank">
          <use href="#cloud" transform="translate(-50 66) scale(1.05)" />
          <use href="#cloud" transform="translate(238 149) scale(.49)" />
          <use href="#cloud" transform="translate(480 205) scale(.74)" />
          <use href="#cloud" transform="translate(840 193) scale(.55)" />
          <use href="#cloud" transform="translate(1090 130) scale(.68)" />
          <use href="#cloud" transform="translate(1350 61) scale(1.1)" />
        </g>
      </svg>
      {portrait ? <PortraitCity /> : <DesktopCity />}
    </div>
  )
}

function DesktopCity() {
  return (
    <svg className="city" viewBox="0 0 2000 300" preserveAspectRatio="none">
      <defs>
        <pattern id="windows" width="63" height="96" patternUnits="userSpaceOnUse">
          <path fill="#fff896" d="M10 12h9v13h-9zm15 0h9v13h-9zm15 0h9v13h-9zM25 39h9v13h-9zM10 66h9v13h-9zm30 0h9v13h-9z" />
          <path fill="#bceaff" d="M40 39h9v13h-9zM25 66h9v13h-9z" />
        </pattern>
        <g id="tower">
          <path d="M0 300V76H16V62H37V57H42V0H47V57H52V62H73V76H88V300Z" />
          <rect y="82" width="80" height="185" fill="url(#windows)" />
          <path fill="#fff783" d="M40 0h9v8h-9z" />
        </g>
        <g id="antenna" fill="#021f4e">
          <path d="M0 300V122H23V92H49V37H8V30H49V0H56V30H99V37H56V92H83V122H109V300ZM30 122H76V99H30Z" fillRule="evenodd" />
          <path d="M12 18h5v35h-5zm16 0h5v35h-5zm45 0h5v35h-5zm16 0h5v35h-5z" />
          <path fill="#fff796" d="M44 160h14v21H44zm20 0h14v21H64zm0 32h14v21H64z" />
        </g>
      </defs>
      <Buildings distant />
      <use href="#tower" transform="translate(1740 3)" fill="#246eaa" />
      <use href="#tower" transform="translate(210 64)" fill="#246eaa" />
      <Buildings />
      <use href="#antenna" transform="translate(-8 9)" />
      <use href="#antenna" transform="translate(2000 83) scale(-1 1)" />
    </svg>
  )
}
