import type {JourneyId} from "../lib/visual-journey";

const C={ink:"var(--color-text-primary)",paper:"var(--color-bg-surface)",teal:"var(--studio-teal)",purple:"var(--studio-violet)",blue:"var(--color-primary-default)",cream:"var(--studio-amber-tint)",mint:"var(--studio-teal-tint)",light:"var(--studio-blue-tint)",lavender:"var(--studio-violet-tint)",line:"var(--color-border-default)"};
const outline={stroke:C.ink,strokeWidth:2.5,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
function Person({x,y,color=C.teal}:{x:number;y:number;color?:string}){
  return <g transform={`translate(${x} ${y})`}><circle cy="-31" r="19" fill={C.cream} {...outline}/><path d="M-19 -31q-3 -22 19 -22t19 22l-16 -10 -22 10" fill={C.ink}/><path d="M-29 47V6q0 -18 29 -18t29 18v41" fill={color} {...outline}/></g>;
}
function Calendar({x,y}:{x:number;y:number}){
  return <g transform={`translate(${x} ${y})`}><rect width="112" height="85" rx="5" fill={C.paper} {...outline}/><rect width="112" height="17" rx="4" fill={C.purple}/>{[0,1,2].flatMap(r=>[0,1,2,3,4].map(c=><rect key={r*5+c} x={10+c*19} y={25+r*18} width="13" height="12" rx="2" fill={r===1&&c===2?C.teal:C.line}/>))}</g>;
}
function Document({x,y}:{x:number;y:number}){
  return <g transform={`translate(${x} ${y})`}><path d="M0 0h70l13 13v66H0z" fill={C.paper} {...outline}/><path d="M70 0v13h13M11 20h52M11 32h59M11 44h38" stroke={C.ink} strokeWidth="2" fill="none"/><path d="M12 65q18 -16 25 -2t25 -4" stroke={C.teal} strokeWidth="3" fill="none"/></g>;
}
/** Original continuous scene compositions; HTML hotspot buttons live above this SVG. */
export function JourneyScene({scene}:{scene:JourneyId}){
  return <svg viewBox="0 0 600 320" aria-hidden="true" className="block h-auto w-full rounded-xl">
    <rect width="600" height="320" rx="12" fill={C.light}/>
    <rect y="206" width="600" height="114" fill={C.cream}/>
    <path d="M0 206h600M0 275h600" stroke={C.line} strokeWidth="3"/>
    {scene==="office"?<>
      <rect x="30" y="24" width="218" height="131" rx="6" fill={C.paper} {...outline}/><path d="M139 24v131M30 90h218" stroke={C.line} strokeWidth="4"/><path d="M46 128l42 -36 42 30 42 -45 59 51" fill={C.mint} stroke={C.teal} strokeWidth="2"/>
      <Calendar x={366} y={25}/><rect x="470" y="132" width="100" height="137" rx="5" fill={C.paper} {...outline}/><path d="M470 204h100" stroke={C.ink} strokeWidth="3"/>
      {[0,1,2].map(i=><g key={i}><rect x={480+i*25} y="152" width="20" height="50" rx="3" fill={[C.purple,C.teal,C.blue][i]} {...outline}/><circle cx={490+i*25} cy="193" r="4" fill={C.paper}/></g>)}
      <Person x={300} y={146} color={C.purple}/><rect x="65" y="190" width="380" height="31" rx="5" fill={C.paper} {...outline}/><path d="M85 221v79m340 -79v79" stroke={C.ink} strokeWidth="8"/>
      <rect x="100" y="172" width="72" height="36" rx="4" fill={C.paper} {...outline}/><path d="M101 175l35 21 35 -21" fill="none" {...outline}/><path d="M111 163l53 -22 5 10 -53 22" fill={C.purple} {...outline}/><Document x={288} y={145}/>
    </>:scene==="station"?<>
      <rect x="384" y="24" width="178" height="135" rx="7" fill={C.paper} {...outline}/><path d="M366 28l107 -22 107 22" fill={C.light} {...outline}/>{[400,450,500].map(x=><rect key={x} x={x} y="48" width="37" height="42" rx="4" fill={C.light} {...outline}/>)}<rect x="456" y="105" width="48" height="54" fill={C.teal} {...outline}/>
      <path d="M0 202h600M0 225h600" stroke={C.ink} strokeWidth="4"/><path d="M25 213h550" stroke={C.paper} strokeWidth="3" strokeDasharray="18 12"/>
      <path d="M30 90h268q39 0 64 44v51H30z" fill={C.teal} {...outline}/>{[48,111,174,237].map(x=><rect key={x} x={x} y="108" width="45" height="37" rx="5" fill={C.paper} {...outline}/>)}<path d="M310 108l34 35h-34z" fill={C.light} {...outline}/><circle cx="85" cy="185" r="15" fill={C.ink}/><circle cx="303" cy="185" r="15" fill={C.ink}/>
      <rect x="51" y="238" width="181" height="61" rx="7" fill={C.paper} {...outline}/><path d="M70 251h80v35H70z" fill={C.mint} {...outline}/><circle cx="110" cy="268" r="10" fill={C.teal}/><rect x="167" y="250" width="45" height="36" rx="4" fill={C.lavender} {...outline}/>
      <rect x="389" y="230" width="151" height="71" rx="6" fill={C.paper} {...outline}/><path d="M405 283q42 -57 65 -22t51 -17" stroke={C.teal} strokeWidth="4" fill="none" strokeDasharray="5 4"/>{[[405,283],[470,261],[521,244]].map(([x,y])=><circle key={x} cx={x} cy={y} r="7" fill={C.purple} {...outline}/>)}
    </>:<>
      <rect x="31" y="27" width="185" height="120" rx="8" fill={C.paper} {...outline}/><path d="M124 27v120M31 87h185" stroke={C.line} strokeWidth="4"/><Calendar x={407} y={28}/>
      <rect x="49" y="176" width="185" height="63" rx="13" fill={C.teal} {...outline}/><rect x="60" y="155" width="79" height="45" rx="10" fill={C.mint} {...outline}/><rect x="142" y="155" width="79" height="45" rx="10" fill={C.mint} {...outline}/>
      <Person x={479} y={156} color={C.purple}/><rect x="361" y="180" width="205" height="92" rx="8" fill={C.paper} {...outline}/><path d="M371 208h185" stroke={C.line} strokeWidth="3"/><rect x="396" y="151" width="62" height="44" rx="6" fill={C.ink}/><rect x="404" y="159" width="46" height="29" rx="4" fill={C.light}/>
      <Person x={322} y={222}/><rect x="288" y="260" width="47" height="45" rx="5" fill={C.purple} {...outline}/><path d="M301 260v-16h20v16" fill="none" {...outline}/>
      <ellipse cx="249" cy="266" rx="82" ry="20" fill={C.paper} {...outline}/><path d="M195 269v35m108 -35v35" stroke={C.ink} strokeWidth="5"/><path d="M246 228h35l-5 37h-25z" fill={C.cream} {...outline}/><path d="M254 245h24l-3 18h-18z" fill={C.teal}/><path d="M267 228l9 -13" stroke={C.purple} strokeWidth="3"/>
    </>}
  </svg>;
}
