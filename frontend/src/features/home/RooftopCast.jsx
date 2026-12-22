import { useEffect, useRef } from 'react'
import rooftop from '../../assets/rooftop.png'
import sheepLineup from '../../assets/sheep-lineup.png'
import PortraitCast from './PortraitCast.jsx'
import Sprite from './Sprite.jsx'
import './cast.css'

// The sheep costume comes from the 2000 × 667 lineup. Keep the hand and
// bell independent and draw the small patches of fleece they uncover.
function SheepRobot() {
  return (
    <g className="sheep-robot">
      <Sprite id="sheep-suit" source="#sheep-art" outline="M493 540V524L502 513V498L513 483H519V467L534 453L531 440L526 431V422H496L481 416L474 409V395L484 381L507 364L534 350L525 341L520 329V306L530 289L549 271L568 263H592L613 271L631 287L649 284L676 291L706 292L733 272H768L784 280L800 294L806 307V330L794 348L819 361L839 378L848 393V409L837 419L826 424H805L795 421V433L784 442L778 474L792 483L806 497V511L816 522V540H590L586 546L572 549H536L531 540Z" />
      <g className="sheep-aerial">
        <Sprite id="sheep-wire" source="#sheep-art" outline="M661 311L673 292L663 281V272L673 259H680L696 244V236L704 228H718L725 236V249L717 257H706L687 273H681L690 285L686 294Z" />
        <g className="sheep-flash">
          <path fill="#ffab79" d="M706 198h7v20h-7zM673 234h17v7h-17zM733 234h17v7h-17zM682 213h8v5h6v6h-8v-5h-6zM730 210h8v7h-6v6h-8v-7h6zM726 253h7v5h6v6h-7v-5h-6z" />
          <path fill="#fff5bc" d="M707 236h10v10h-10z" />
        </g>
      </g>
      <g data-blink="robot">
        <path fill="#211a40" d="M586 389h48v28h-48zM664 389h48v28h-48z" />
        <path fill="#41f5cf" d="M591 405h38v6h-38zM669 405h38v6h-38z" />
      </g>
      <path fill="#ffdfb7" d="M618 519L640 491H655L673 519V539H618Z" />
      <path fill="#1e0a2f" d="M617 526L637 488H658L678 526L669 523L650 505L625 524Z" />
      <path fill="#ad2440" d="M620 516L637 491H657L674 516L649 508Z" />
      <Sprite id="sheep-bell" source="#sheep-art" className="sheep-bell" outline="M640 482H655V488L664 497V509L674 515V526L664 534L651 538H641L628 533L621 526V516L629 509V498L640 488Z" />
      <path fill="#1e0a2f" d="M753 432H787V441H781V467L799 485L804 493L794 498H741L727 476Z" />
      <path fill="#ffdfb7" d="M719 456L741 445L748 431H781V441H774V465L796 487L799 498L778 504H741L729 489L719 482Z" />
      <path fill="#f4af94" d="M735 482L755 493H772L784 490L776 501H751L735 492Z" />
      <path fill="#1e0a2f" d="M706 464L760 443V454L706 476Z" />
      <path fill="#b32140" d="M706 467L758 447V451L706 471Z" />
      <Sprite id="sheep-hand" source="#sheep-art" className="sheep-hand" outline="M721 466V458L727 453H735L740 458L745 438L751 429H760L765 435L771 431L779 434L783 441L789 440L797 447L795 454L802 456V470L784 490L777 501L757 503L743 498L733 489Z" />
    </g>
  )
}

function Fox() {
  return (
    <g>
      <path fill="#bd3730" d="M126 579H230V607H126Z" />
      <Sprite id="fox-tail" className="fox-tail" outline="M116 601V569H121V544L134 518L157 492L185 479L202 474H240L256 485V493L239 499L226 517V555L222 602Z" />
      <Sprite id="fox" outline="M219 609V575L239 530L264 504L291 490V480L267 479V460H256V455H248V439L277 425L291 414L305 371L355 360L409 362L442 382L465 385V398L456 402L464 406L472 423V431L508 432V448L487 477L460 488V496L476 507L495 533L505 575V610Z" />
      <Sprite id="fox-ear-back" outline="M356 366L365 325L377 299H389L407 315L431 375Z" />
      <Sprite id="fox-ear" className="fox-ear" outline="M287 421L272 404L266 382V350L275 318L289 314L354 352L366 376Z" />
      <path fill="#ff7628" d="M357 404H379V407H390V411H401V415H419V427H402V423H391V419H381V415H370V413H357Z" />
      <path className="fox-brow-line" fill="#1b0826" d="M359 405H377V408H388V412H399V416H417V426H405V423H393V419H383V415H372V412H359Z" />
      <g data-blink="fox">
        <path fill="#ff7b29" d="M344 427H420V451H406V456H359V450H350V445H344Z" />
        <path fill="#ff8936" d="M434 416L452 403L465 418V436H434Z" />
        <path d="M346 437H361V441H399V438H417V445H405V449H357V445H346ZM436 422H448V425H462V422H470V429H463V432H444V429H436Z" />
      </g>
      <g className="fox-rays">
        <path d="M462 352V340H466V332H470V325H474V321H482V330H478V339H474V346H470V352Z" />
        <path d="M478 356H484V351H490V347H496V342H501V338H510V347H504V352H497V356H491V360H485V364H478Z" />
        <path d="M486 373H497V370H518V378H503V381H486Z" />
      </g>
    </g>
  )
}

function Frog() {
  return (
    <g>
      <Sprite id="frog" outline="M519 609V583L530 560L539 545L534 540V521L550 502L572 492V479L582 461L598 447L610 426L631 407H663L679 417L692 431H718L737 415H761L776 424L790 447V465L785 472L796 489V511L783 531L800 544L819 577V610Z" />
      <g className="frog-glance">
        <path fill="#fff0d0" d="M625 441H668V445H682V457H675V461H638V456H629ZM737 447H779V463H774V466H748V462H739Z" />
        <path d="M621 440H644V455H640V462H631V458H625V454H621ZM735 446H756V460H752V465H744V461H735Z" />
      </g>
      <g data-blink="frog">
        <path fill="#becb45" d="M616 433H674V438H690V459H680V468H628V464H616ZM730 439H780V445H786V467H781V473H744V468H736V463H730Z" />
        <path d="M617 446H628V451H672V448H690V455H679V459H626V455H617ZM731 452H743V457H776V454H789V461H780V465H741V461H731Z" />
      </g>
      <path className="question" d="M687 350H693V344H699V340H721V344H729V350H734V368H728V374H720V379H712V386H698V373H705V368H714V363H720V354H701V363H687ZM698 392H712V405H698Z" />
    </g>
  )
}

function Cat() {
  return (
    <g>
      <Sprite id="cat-tail" className="cat-tail" outline="M1082 569L1097 543L1120 527H1151L1168 544V560L1156 570L1134 574L1128 584V609H1090Z" />
      <Sprite id="cat-ear" className="cat-ear" outline="M888 479V425L900 388L918 383L959 411Z" />
      <Sprite id="cat" outline="M895 609V587L918 547L883 537L874 530L893 520L863 515V509L886 505L862 497V490H880L895 465L926 428L959 413L976 408H1019L1066 377H1080L1093 396L1099 455L1114 464V472H1126V483H1110L1125 493V500H1109L1121 508L1117 514L1082 532L1067 545L1098 579V609Z" />
      <g className="cat-squint" fill="#cc8fd8">
        <path d="M899 482H967V495H899ZM987 474L1073 461V476L987 490Z" />
        <path fill="#190826" d="M901 491H965V498H901ZM988 484L1070 470V477L988 491Z" />
      </g>
      <g data-blink="cat">
        <path fill="#ce92dc" d="M899 483H967V502H959V514H913V507H899ZM986 475L1073 462V481H1064V491H1054V503H998V497H986Z" />
        <path d="M899 493H911V498H952V495H964V502H956V506H909V502H899ZM988 488H1003V491H1044V487H1056V482H1068V490H1061V495H1047V499H1000V496H988Z" />
      </g>
      <g className="cat-rays">
        <path d="M1131 406V397H1135V389H1140V381H1145V376H1153V385H1149V392H1144V400H1139V406Z" />
        <path d="M1145 412H1151V408H1157V404H1164V400H1177V408H1169V412H1162V416H1153V420H1145Z" />
        <path d="M1149 429H1181V437H1149Z" />
      </g>
    </g>
  )
}

function Pigeon() {
  return (
    <g>
      <Sprite id="pigeon" outline="M1177 609V588L1194 558L1211 541L1353 517L1384 531L1415 545L1438 557L1468 590V607L1431 615L1385 619L1354 611Z" />
      <g className="pigeon-head">
        <Sprite id="pigeon-head" outline="M1205 548L1191 534V515L1199 503V472L1213 451L1226 443L1231 422L1248 405L1269 396H1307L1337 407L1361 430L1366 466L1390 477L1405 489V505L1393 510H1357V529L1325 550L1300 574L1279 586Z" />
        <g className="pigeon-glance">
          <path fill="#fff0d0" d="M1208 472H1231L1235 478V490H1224V494H1208ZM1267 484H1317V497H1311V502H1272Z" />
          <path d="M1221 472H1235V489H1221ZM1299 482H1318V496H1313V502H1304V498H1299Z" />
        </g>
        <g data-blink="pigeon">
          <path fill="#9894dc" d="M1205 466H1236L1241 475V489L1221 498H1205ZM1259 477H1326V498L1312 509H1271L1259 496Z" />
          <path d="M1204 479H1214V483H1236V490H1212V486H1204ZM1260 488H1275V492H1310V489H1323V496H1312V500H1271V496H1260Z" />
        </g>
      </g>
    </g>
  )
}

export default function RooftopCast({ motion, portrait }) {
  const cast = useRef(null)

  useEffect(() => {
    if (!motion) return
    // Independent, irregular pauses. One frame closes the lids, then the
    // underlying open eyes show again. The pigeon sometimes double blinks.
    const stops = Array.from(cast.current.querySelectorAll('[data-blink]'), lids => {
      const animal = lids.dataset.blink
      let timer
      let animation
      function blink() {
        const double = animal === 'pigeon' && Math.random() < 0.45
        const frames = double ? [1, 0, 1, 0] : [1, 0]
        const frameTime = animal === 'frog' || animal === 'cat' ? 165 : 115
        animation = lids.animate({ opacity: frames }, {
          duration: frameTime * (frames.length - 1), easing: `steps(${frames.length - 1}, end)`,
        })
        timer = setTimeout(blink, 3000 + Math.random() * 3000)
      }
      timer = setTimeout(blink, 500 + Math.random() * 3000)
      return () => {
        clearTimeout(timer)
        animation?.cancel()
      }
    })
    return () => stops.forEach(stop => stop())
  }, [motion, portrait])

  if (portrait) {
    return (
      <svg ref={cast} className="cast portrait-cast" viewBox="0 390 941 720" aria-hidden="true">
        <PortraitCast />
      </svg>
    )
  }

  return (
    <svg ref={cast} className="cast" viewBox="0 180 2000 376" aria-hidden="true">
      <defs>
        <image id="cast-art" href={rooftop} width="1672" height="941" />
        <image id="sheep-art" href={sheepLineup} width="2000" height="667" />
      </defs>
      {/* Align the original animated animals with the new lineup's ledge at y=540. */}
      <g transform="translate(-46 -103) scale(1.055)"><Fox /></g>
      <SheepRobot />
      <g transform="translate(284 -124) scale(1.09)"><Frog /></g>
      <g transform="translate(276 -130) scale(1.1)"><Cat /></g>
      <g transform="translate(295 -124) scale(1.09)"><Pigeon /></g>
    </svg>
  )
}
