import portraitArt from '../../assets/portrait.png'
import Sprite from './Sprite.jsx'

// The portrait is drawn in the source artwork's coordinates. The shared
// blink scheduler and motion preferences work on both cast arrangements.
function PortraitLayer({ name, outline }) {
  return <Sprite source="#portrait-art" className={name} outline={outline} />
}

function Reactions() {
  return (
    <>
      <PortraitLayer name="question" outline="M367 423L379 412H405L417 424V443L396 462L398 473L389 481H381L373 475V463L380 457V449L397 436V429H386L383 440H367Z" />
      <g className="fox-rays">
        <PortraitLayer name="fox-ray-1" outline="M73 596L94 580L101 583L125 617L124 623L107 636L101 633L72 604Z" />
        <PortraitLayer name="fox-ray-2" outline="M109 573L137 564L143 570L148 610L142 616L124 619L108 581Z" />
      </g>
      <g className="cat-rays">
        <PortraitLayer name="cat-ray-1" outline="M842 584L850 579L875 586L876 594L860 633L840 632L837 625Z" />
        <PortraitLayer name="cat-ray-2" outline="M887 591L911 607L912 615L879 648L861 635L863 627Z" />
        <PortraitLayer name="cat-ray-3" outline="M879 654L914 631L921 635L929 660L888 674L880 670Z" />
      </g>
    </>
  )
}

function RobotDetails() {
  return (
    <>
      {/* Jacket and roof sections exposed underneath the moving antenna. */}
      <path fill="#005263" d="M414 688L435 664L448 664Q466 680 470 725L444 734L408 703Z" />
      <path fill="#082344" d="M428 714Q467 711 465 663L487 660Q515 661 541 709L512 739L502 764Q475 760 455 777L430 754Z" />
      <path fill="#ffe1b5" d="M429 783Q446 780 457 778L473 795L451 805Z" />
      <path fill="#0a142d" d="M425 754L453 744L489 759Q465 764 449 784L470 791L464 798L440 797Z" />
      <g className="sheep-aerial">
        <PortraitLayer name="robot-wire" outline="M449 800Q408 768 450 737A29 29 0 1 1 466 760Q454 771 474 789L465 800Z" />
        <g className="sheep-flash">
          <path fill="#fff073" d="M472 659H483V693H472ZM435 673L446 666L461 694L451 700ZM492 693L510 670L519 678L501 702ZM410 700L418 690L443 706L438 716ZM510 708L534 699L538 709L513 719Z" />
          <circle cx="478" cy="733" r="10" fill="#fff" />
        </g>
      </g>
      <g data-blink="robot">
        <path fill="#0c2043" d="M384 909Q416 837 451 909ZM494 909Q530 837 561 909Z" />
        <path fill="#00f4fa" d="M389 894H446V905H389ZM500 894H555V905H500Z" />
      </g>
      {/* Rebuild the cuff behind the hand for the two extremes of its wave. */}
      <path fill="#07132d" d="M203 964Q200 935 231 935Q237 903 263 916Q311 895 313 946Q364 940 345 990L316 1030Q270 1061 238 1016Z" />
      <path fill="#ffe1bd" d="M231 970Q260 934 296 961Q327 939 345 968L348 1001Q330 1002 319 1028Q276 1058 240 1021Z" />
      <path fill="#f8ad87" d="M234 985Q273 1026 335 991Q311 1056 250 1021Z" />
      <PortraitLayer name="sheep-hand" outline="M205 964Q200 936 233 935Q240 905 268 918Q301 898 311 936L313 956Q345 933 351 968L324 1023Q278 1065 238 1021Z" />
      <path fill="#1b0d22" d="M430 1031L473 999L531 1036L516 1086H433Z" />
      <PortraitLayer name="sheep-bell" outline="M462 1006H499L528 1054L513 1086L480 1094L446 1086L428 1054Z" />
    </>
  )
}

export default function PortraitCast() {
  return (
    <>
      <defs>
        <image id="portrait-art" href={portraitArt} width="941" height="1672" />
      </defs>
      {/* Complete the cropped tip on wider portrait viewports. */}
      <path fill="#ffedd1" stroke="#040f2b" strokeWidth="10" d="M48 815C-46 793-66 982 28 982H72Z" />
      <path fill="#e9571b" d="M-27 897L-15 914L0 880L19 975Q-29 968-27 897" />
      <PortraitLayer name="portrait-tail" outline="M860 900Q889 810 933 842L941 856V881L926 899L905 897L909 951L896 986H862Z" />
      <PortraitLayer name="portrait-group" outline="M0 830Q31 797 79 807L58 798L69 788L35 773V761L74 742Q39 707 42 653L50 630Q71 621 144 664Q144 603 176 619Q170 585 210 565Q212 535 242 514Q254 447 345 482L352 500L373 506Q405 458 451 518L456 535L445 550Q471 582 442 608L466 640L485 618L536 538L697 566L718 600L747 608L757 633L792 673Q828 643 860 646Q890 677 882 733L891 745L918 744L928 753L923 766L902 773L925 782V797L901 799L881 821L832 843L866 869L882 936L866 985L794 985Q760 1020 716 987H693L691 1007Q765 1019 746 1076H699L681 1098L659 1104L632 1098L605 1106L570 1096L563 1076H352Q338 1097 311 1090Q278 1108 240 1076H156Q135 1031 171 1007L173 986H0Z" />
      <g className="pigeon-head">
        <PortraitLayer name="portrait-pigeon" outline="M484 617L488 586L496 562L486 539L487 530L501 523L518 501Q536 437 600 444Q697 445 708 526L760 561L764 580L752 593H709L698 603L652 617L595 666L561 665L517 630Z" />
        <g className="pigeon-glance">
          <path fill="#fff6de" d="M496 536H542L524 559H501ZM585 544H653L637 571H605Z" />
          <path d="M520 534H544V553H535V558H523ZM628 546H652L645 562H635L628 556Z" />
        </g>
        <g data-blink="pigeon">
          <path fill="#9dbafa" d="M493 527H548V549L520 567H498L492 551ZM571 534L664 539V561L643 580H593L574 559Z" />
          <path d="M491 540L513 547L543 542V551L513 557L491 550ZM575 550L613 558L659 552V562L613 569L575 560Z" />
        </g>
      </g>
      <g className="frog-glance">
        <path fill="#fff4df" d="M268 509L342 513L333 530H279ZM396 519L449 527L441 545L401 537Z" />
        <path d="M266 508H291V526L281 531L270 522ZM392 516L414 520V538H401L392 530Z" />
      </g>
      <g data-blink="frog">
        <path fill="#c5dd43" d="M259 500H352V525L333 542H273L259 525ZM385 509L451 517L450 543L436 553L391 545L385 537Z" />
        <path d="M261 515L302 524L347 519L344 529L300 534L263 525ZM390 525L417 534H451L446 544H414L389 535Z" />
      </g>
      <PortraitLayer name="portrait-fox-ear" outline="M78 740Q24 675 50 630Q69 618 160 678L161 698Z" />
      <path fill="#fa8735" d="M152 713L233 727L231 748L152 727Z" />
      <path className="fox-brow-line" d="M156 714L230 733L228 744L155 724Z" />
      <g data-blink="fox">
        <path fill="#ff832d" d="M142 745H234V772L204 789H162L141 764ZM248 723H282L294 743V757H247Z" />
        <path d="M144 755L185 764L227 756V767L184 775L150 766ZM248 735L269 741L292 736V746L265 750L249 744Z" />
      </g>
      <PortraitLayer name="portrait-cat-ear" outline="M796 680L827 657L857 644L872 654L884 700L879 741Z" />
      <path className="cat-squint" fill="#cfa8f4" d="M660 751L735 759V777L658 766ZM754 757L854 741V760L754 772Z" />
      <g data-blink="cat">
        <path fill="#cea4ee" d="M658 751L735 761L727 789L684 794L660 779ZM753 757L854 741L848 775L820 795L757 786Z" />
        <path d="M660 763L696 774L733 770V780L693 784L662 774ZM757 769L802 774L846 759V770L807 784L756 780Z" />
      </g>
      <RobotDetails />
      <Reactions />
    </>
  )
}
