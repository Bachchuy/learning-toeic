import type { ReactNode } from "react";

const ink="#17233D";
function Box({x,y,w=78,h=34,children,fill="#FFFFFF",stroke="currentColor"}:{x:number;y:number;w?:number;h?:number;children:ReactNode;fill?:string;stroke?:string}){
 return <g><rect x={x} y={y} width={w} height={h} rx="8" fill={fill} stroke={stroke} strokeWidth="1.5"/><text x={x+w/2} y={y+h/2+4} fontSize="11" fontWeight="650" textAnchor="middle" fill={ink}>{children}</text></g>;
}
function Arrow({x1,y1,x2,y2}:{x1:number;y1:number;x2:number;y2:number}){
 const a=Math.atan2(y2-y1,x2-x1),l=6;
 return <path d={`M${x1} ${y1} L${x2} ${y2} m${-l*Math.cos(a-.5)} ${-l*Math.sin(a-.5)} L${x2} ${y2} l${-l*Math.cos(a+.5)} ${-l*Math.sin(a+.5)}`} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>;
}
/** Each visual encodes a relationship rather than decorating a sentence. */
export function GrammarRelationship({tagCode,alternate}:{tagCode:string;alternate:boolean}){
 let drawing:ReactNode,description:string;
 switch(tagCode){
 case "tenses":
 description=alternate?"Một hành động đang diễn ra quanh mốc hiện tại.":"Các chấm minh họa hành động lặp lại.";
 drawing=<><path d="M14 65H286" stroke="#64748B" strokeWidth="1.5"/><path d="M150 8V73" stroke={ink} strokeDasharray="3 3"/>{alternate?<rect x="106" y="34" width="88" height="18" rx="9" fill="currentColor"/>:[40,95,150,205,260].map(x=><circle key={x} cx={x} cy="44" r="6" fill="currentColor"/>)}<text x="150" y="12" textAnchor="middle" fontSize="10" fill={ink}>Bây giờ</text><g fontSize="10" fill={ink}><text x="14" y="88">Quá khứ</text><text x="286" y="88" textAnchor="end">Tương lai</text></g></>;
 break;
 case "word_form":
 description="Một họ từ: success là danh từ, successful là tính từ, successfully là trạng từ.";
 drawing=<><Box x={111} y={3}>success</Box>{[52,150,248].map(x=><Arrow key={x} x1={150} y1={38} x2={x} y2={54}/>)}<Box x={5} y={55} w={94} fill={alternate?"#DDEAFE":"#fff"}>noun</Box><Box x={103} y={55} w={94} fill={alternate?"#DDEAFE":"#fff"}>adjective</Box><Box x={201} y={55} w={94} fill={alternate?"#DDEAFE":"#fff"}>adverb</Box></>;
 break;
 case "passive_voice":
 description=alternate?"Đối tượng chịu tác động đứng đầu câu bị động.":"Tác nhân thực hiện hành động lên đối tượng.";
 drawing=<><Box x={8} y={8} w={94}>{alternate?"The goods":"They"}</Box><Box x={198} y={8} w={94}>{alternate?"by them":"the goods"}</Box><Arrow x1={alternate?198:102} y1={25} x2={alternate?102:198} y2={25}/><Box x={96} y={52} w={108}>{alternate?"are inspected":"inspect"}</Box><path d="M150 42V52" stroke="currentColor" strokeWidth="2"/></>;
 break;
 case "conditionals":
 description=alternate?"Điều kiện giả định: if it rained dẫn đến would stay.":"Điều kiện có thể xảy ra: if it rains dẫn đến will stay.";
 drawing=<><Box x={7} y={25} w={123}>{alternate?"If it rained":"If it rains"}</Box><Arrow x1={132} y1={42} x2={168} y2={42}/><Box x={170} y={25} w={123}>{alternate?"would stay":"will stay"}</Box><text x="68" y="79" textAnchor="middle" fontSize="11" fill={ink}>Điều kiện</text><text x="231" y="79" textAnchor="middle" fontSize="11" fill={ink}>Kết quả</text></>;
 break;
 case "comparisons":
 description=alternate?"Hai đối tượng có tốc độ bằng nhau.":"A có tốc độ lớn hơn B.";
 drawing=<><g fill={ink} fontSize="12" fontWeight="700"><text x="10" y="32">A</text><text x="10" y="70">B</text></g><rect x="32" y="16" width="236" height="21" rx="5" fill="currentColor"/><rect x="32" y="54" width={alternate?236:150} height="21" rx="5" fill="#FFFFFF" stroke="currentColor" strokeWidth="2"/><text x="283" y="31" fontSize="11" textAnchor="end" fill={ink}>{alternate?"=":"›"}</text></>;
 break;
 case "relative_clauses":
 description=alternate?"Mệnh đề who works here bổ nghĩa cho the clerk.":"Câu đơn giới thiệu người làm việc tại đây.";
 drawing=<><Box x={7} y={8} w={102}>The clerk</Box><Box x={190} y={8} w={103}>{alternate?"is helpful":"works here"}</Box><Arrow x1={110} y1={25} x2={188} y2={25}/>{alternate&&<><Box x={7} y={53} w={146}>who works here</Box><Arrow x1={60} y1={53} x2={60} y2={43}/></>}</>;
 break;
 case "conjunctions_prepositions":
 description=alternate?"Because of đi với cụm danh từ the rain.":"Because đi với mệnh đề có chủ ngữ it và động từ rained.";
 drawing=<><Box x={8} y={8} w={112}>{alternate?"because of":"because"}</Box><Arrow x1={122} y1={25} x2={160} y2={25}/><Box x={162} y={8} w={130}>{alternate?"the rain":"it rained"}</Box><text x="227" y="65" fontSize="11" textAnchor="middle" fill={ink}>{alternate?"Cụm danh từ":"Chủ ngữ + động từ"}</text></>;
 break;
 case "parallel_structure":
 description=alternate?"Ba động từ cùng dạng V-ing.":"Ba động từ cùng dạng nguyên mẫu.";
 drawing=<><path d="M50 16H250M50 16V32M150 16V32M250 16V32" fill="none" stroke="currentColor" strokeWidth="2"/>{(alternate?["reading","writing","speaking"]:["read","write","speak"]).map((word,i)=><Box key={word} x={5+i*100} y={33} w={90}>{word}</Box>)}<text x="150" y="85" textAnchor="middle" fontSize="11" fill={ink}>Cùng một dạng</text></>;
 break;
 default:return null;
 }
 return <svg viewBox="0 0 300 96" role="img" aria-label={description} className="relative mx-auto my-1 block h-auto max-h-24 w-full max-w-[300px]">{drawing}</svg>;
}
