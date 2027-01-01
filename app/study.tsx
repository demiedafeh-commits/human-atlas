import {useState} from 'react';
import {COURSES} from './course';
import {limbNotes} from './muscles';
import {FEATURES} from './landmarks';
import type {Atlas,Part,SystemId} from './anatomy';

export interface Item {id:string;name:string}
export interface Score {date:string;section:string;score:number;total:number}
export function load<T>(key:string,fallback:T):T{try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw) as T:fallback;}catch{return fallback;}}
export function store(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
export function speak(text:string){if(!('speechSynthesis' in window))return;speechSynthesis.cancel();const words=new SpeechSynthesisUtterance(text);words.lang='en-GB';words.rate=.85;speechSynthesis.speak(words);}

export interface Question {part:Part;answer:string;options:string[]}
const plain=(name:string)=>{const base=name.replace(/\b(left|right)\b\s*/gi,'').trim();return base.charAt(0).toUpperCase()+base.slice(1);};
const shuffle=<T,>(list:T[])=>{const copy=[...list];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;};
/** Ten "name the highlighted structure" questions, skipping pieces too small to recognise. */
export function makeQuiz(atlas:Atlas,system:SystemId):Question[]{
 const usable=atlas.parts.filter(p=>p.system===system&&!/gingiva/i.test(p.name)&&Math.max(...p.bounds[1].map((v,i)=>v-p.bounds[0][i]))>.035);
 const byName=new Map(shuffle(usable).map(p=>[plain(p.name),p]));
 const names=[...byName.keys()];
 return shuffle(names).slice(0,10).map(answer=>({part:byName.get(answer)!,answer,options:shuffle([answer,...shuffle(names.filter(n=>n!==answer)).slice(0,3)])}));
}

export type Topic='upper'|'lower'|'features';
export interface Written {ask:string;answer:string;options:string[]}
const capital=(text:string)=>text.charAt(0).toUpperCase()+text.slice(1);
const choices=(answer:string,pool:string[])=>shuffle([answer,...shuffle([...new Set(pool)].filter(x=>x!==answer)).slice(0,3)]);
// Wrong options must not be another way of saying the right one.
const gist=(text:string)=>text.toLowerCase().replace(/\(.*?\)/g,'').split(/[;,]/)[0].trim();
const NERVE=/posterior interosseous|anterior interosseous|radial|median|ulnar|tibial|fibular|femoral|obturator|axillary|pectoral|gluteal|plantar|musculocutaneous|subscapular|dorsal scapular|suprascapular|thoracic|quadratus/g;
const nerves=(text:string)=>(text.toLowerCase().match(NERVE)??[]).map(n=>n==='posterior interosseous'?'radial':n==='anterior interosseous'?'median':n);
const tooClose=(a:string,b:string,field:string)=>gist(a).includes(gist(b))||gist(b).includes(gist(a))||(field==='nerve'&&nerves(a).some(n=>nerves(b).includes(n)));
/** Ten written questions on limb muscles or bone features. */
export function makeWritten(atlas:Atlas,topic:Topic):Written[]{
 if(topic==='features'){const bones=FEATURES.map(f=>capital(f[0]));return shuffle(FEATURES.filter(([bone,feature])=>!feature.toLowerCase().includes(bone.split(' ')[0]))).slice(0,10).map(([bone,feature])=>({ask:`Which bone has this feature: ${feature.toLowerCase()}?`,answer:capital(bone),options:choices(capital(bone),bones)}));}
 // The catalogue lists a few leg muscles under the skeleton until the viewer moves them.
 const muscles=limbNotes(topic,atlas.parts.map(p=>p.name));
 return shuffle(muscles).slice(0,10).map((m,i)=>{
  const field=(['origin','insertion','action','nerve'] as const)[i%4];
  const words={origin:'the origin',insertion:'the insertion',action:'the action',nerve:'the nerve supply'}[field];
  return{ask:`What is ${words} of ${m.name}?`,answer:m[field],options:choices(m[field],muscles.map(x=>x[field]).filter(x=>!tooClose(x,m[field],field)))};
 });
}
export function WrittenQuiz({questions,onFinish,onClose}:{questions:Written[];onFinish:(score:number)=>void;onClose:()=>void}){
 const [at,setAt]=useState(0),[score,setScore]=useState(0),[picked,setPicked]=useState<string|null>(null);
 const question=questions[at];
 if(!question)return <div className="written"><strong>You scored {score} out of {questions.length}</strong><button type="button" className="study-row" onClick={onClose}>Back</button></div>;
 return <div className="written"><p>Question {at+1} of {questions.length} · Score {score}</p><strong>{question.ask}</strong>
  {question.options.map(option=><button type="button" key={option} disabled={picked!==null} className={`study-row ${picked===null?'':option===question.answer?'right':option===picked?'wrong':''}`} onClick={()=>{setPicked(option);if(option===question.answer)setScore(score+1);}}>{option}</button>)}
  {picked!==null&&<button type="button" className="study-row" onClick={()=>{if(at+1===questions.length)onFinish(score);setPicked(null);setAt(at+1);}}>{at+1===questions.length?'See score':'Next'}</button>}
  <button type="button" className="study-row" onClick={onClose}>Exit</button></div>;
}

export function QuizCard({question,number,total,score,picked,onPick,onNext,onClose}:{question:Question|undefined;number:number;total:number;score:number;picked:string|null;onPick:(answer:string)=>void;onNext:()=>void;onClose:()=>void}){
 return <section className="quiz-card glass" aria-label="Quiz">
  <div className="quiz-top"><span>{question?`Question ${number} of ${total} · Score ${score}`:'Quiz finished'}</span><button type="button" onClick={onClose}>Exit</button></div>
  {question?<>
   <strong>What is this structure?</strong>
   <div className="quiz-options">{question.options.map(option=><button type="button" key={option} disabled={picked!==null} className={picked===null?'':option===question.answer?'right':option===picked?'wrong':''} onClick={()=>onPick(option)}>{option}</button>)}</div>
   {picked!==null&&<><p role="status">{picked===question.answer?'Correct.':`Not quite. This is ${question.answer} (${question.part.name}).`}</p><button type="button" className="quiz-next" onClick={onNext}>{number===total?'See score':'Next'}</button></>}
  </>:<><strong>You scored {score} out of {total}</strong><button type="button" className="quiz-next" onClick={onClose}>Done</button></>}
 </section>;
}

const TERMS:[string,string][]=[
 ['Anatomical position','Standing upright, facing forward, feet together, arms by the sides, palms facing forward.'],
 ['Sagittal plane','Divides the body into right and left parts. The median (midsagittal) plane makes equal halves.'],
 ['Coronal (frontal) plane','Divides the body into front and back parts.'],
 ['Transverse (horizontal) plane','Divides the body into upper and lower parts.'],
 ['Anterior / Posterior','Towards the front / towards the back.'],
 ['Superior / Inferior','Towards the head / towards the feet.'],
 ['Medial / Lateral','Towards the midline / away from the midline.'],
 ['Proximal / Distal','Nearer to / farther from where a limb joins the trunk.'],
 ['Superficial / Deep','Nearer to / farther from the body surface.'],
 ['Flexion / Extension','Usually decreasing / increasing the angle at a joint.'],
 ['Abduction / Adduction','Movement away from / towards the midline.'],
 ['Pronation / Supination','Turning the forearm so the palm faces back / forward.'],
 ['Origin / Insertion','The usually fixed attachment of a muscle / the usually more mobile one.'],
 ['Agonist / Antagonist / Synergist','The prime mover / the muscle opposing it / a muscle assisting it.'],
];

// name, type, function, skull opening, bedside test
const NERVES:string[][]=[["I Olfactory", "Sensory", "Smell", "Cribriform plate of ethmoid", "Identify a familiar smell with each nostril"], ["II Optic", "Sensory", "Vision", "Optic canal", "Visual acuity, visual fields and pupil light reflex"], ["III Oculomotor", "Motor (with parasympathetic)", "Most eye muscles, raising the eyelid, constricting the pupil", "Superior orbital fissure", "Eye movements, eyelid position and pupil reflex"], ["IV Trochlear", "Motor", "Superior oblique muscle", "Superior orbital fissure", "Look down with the eye turned in"], ["V Trigeminal", "Both", "Sensation of face; muscles of chewing", "V1 superior orbital fissure; V2 foramen rotundum; V3 foramen ovale", "Light touch on forehead, cheek and chin; clench the jaw"], ["VI Abducent", "Motor", "Lateral rectus muscle", "Superior orbital fissure", "Look out to the side"], ["VII Facial", "Both (with parasympathetic)", "Facial expression; taste from front two thirds of tongue; tear, submandibular and sublingual glands", "Internal acoustic meatus, then stylomastoid foramen", "Raise eyebrows, close eyes tightly, smile"], ["VIII Vestibulocochlear", "Sensory", "Hearing and balance", "Internal acoustic meatus", "Whisper test and tuning fork tests"], ["IX Glossopharyngeal", "Both (with parasympathetic)", "Taste and sensation of back third of tongue; stylopharyngeus; parotid gland; carotid sinus", "Jugular foramen", "Gag reflex (sensory side) and swallowing"], ["X Vagus", "Both (with parasympathetic)", "Palate, pharynx and larynx; heart, lungs and gut", "Jugular foramen", "Say “ah” and watch the uvula; check the voice"], ["XI Accessory", "Motor", "Sternocleidomastoid and trapezius", "Jugular foramen", "Shrug shoulders and turn head against resistance"], ["XII Hypoglossal", "Motor", "Tongue muscles (except palatoglossus)", "Hypoglossal canal", "Stick out the tongue; it deviates towards the weak side"]];

const BONE_COUNT:[string,[string,number,string][]][]=[["Skull (22)", [["Cranial bones", 8, "frontal, occipital, sphenoid, ethmoid, 2 parietal, 2 temporal"], ["Facial bones", 14, "2 maxillae, 2 zygomatic, 2 nasal, 2 lacrimal, 2 palatine, 2 inferior nasal conchae, vomer, mandible"]]], ["Ear and neck (7)", [["Ear ossicles", 6, "malleus, incus and stapes on each side"], ["Hyoid", 1, ""]]], ["Vertebral column (26)", [["Cervical vertebrae", 7, ""], ["Thoracic vertebrae", 12, ""], ["Lumbar vertebrae", 5, ""], ["Sacrum", 1, "5 fused"], ["Coccyx", 1, "usually 4 fused"]]], ["Thoracic cage (25)", [["Ribs", 24, "12 pairs"], ["Sternum", 1, ""]]], ["Upper limbs (64)", [["Clavicles", 2, ""], ["Scapulae", 2, ""], ["Humeri", 2, ""], ["Radii", 2, ""], ["Ulnae", 2, ""], ["Carpals", 16, "8 in each wrist: scaphoid, lunate, triquetrum, pisiform, trapezium, trapezoid, capitate, hamate"], ["Metacarpals", 10, "5 in each hand"], ["Phalanges of hands", 28, "14 in each hand"]]], ["Lower limbs (62)", [["Hip bones", 2, ""], ["Femurs", 2, ""], ["Patellae", 2, ""], ["Tibiae", 2, ""], ["Fibulae", 2, ""], ["Tarsals", 14, "7 in each foot: talus, calcaneus, navicular, cuboid, 3 cuneiforms"], ["Metatarsals", 10, "5 in each foot"], ["Phalanges of feet", 28, "14 in each foot"]]]];

export function StudyMenu({atlas,onScore,notes,saved,recent,scores,onQuiz,onOpen}:{atlas:Atlas|null;onScore:(section:string,score:number,total:number)=>void;notes:(Item&{text:string})[];saved:Item[];recent:Item[];scores:Score[];onQuiz:(system:SystemId)=>void;onOpen:(id:string)=>void}){
 const [tab,setTab]=useState<'count'|'quiz'|'course'|'saved'|'nerves'|'terms'>('quiz');
 const [course,setCourse]=useState(0);
 const [written,setWritten]=useState<{section:string;questions:Written[]}|null>(null);
 const startWritten=(topic:Topic,section:string)=>{if(atlas)setWritten({section,questions:makeWritten(atlas,topic)});};
 if(written)return <div className="study-menu"><WrittenQuiz questions={written.questions} onFinish={score=>onScore(written.section,score,written.questions.length)} onClose={()=>setWritten(null)}/></div>;
 const list=(items:Item[],empty:string)=>items.length?items.map(item=><button type="button" className="study-row" key={item.id} onClick={()=>onOpen(item.id)}>{item.name}</button>):<p>{empty}</p>;
 return <div className="study-menu">
  <div className="study-tabs">{([['quiz','Quiz'],['course','Courses'],['saved','My list'],['count','Bone count'],['nerves','Nerves'],['terms','Terms']] as const).map(([id,label])=><button type="button" key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}</div>
  {tab==='quiz'&&<><button type="button" className="study-row" onClick={()=>onQuiz('skeletal')}>Start bone quiz (10 questions)</button><button type="button" className="study-row" onClick={()=>onQuiz('muscular')}>Start muscle quiz (10 questions)</button><h3>ANA 201 written quizzes</h3>{([['upper','Upper limb muscles'],['lower','Lower limb muscles'],['features','Bone features']] as const).map(([topic,label])=><button type="button" className="study-row" key={topic} onClick={()=>startWritten(topic,label)}>{label}</button>)}<h3>Past scores</h3>{scores.length?scores.map((s,i)=><p key={i}>{s.date} · {s.section} · {s.score}/{s.total}</p>):<p>No quizzes yet.</p>}</>}
  {tab==='saved'&&<><h3>Saved</h3>{list(saved,'Tap a structure, then “Save”.')}<h3>My notes</h3>{notes.length?<>{notes.map(n=><button type="button" className="study-row" key={n.id} onClick={()=>onOpen(n.id)}>{n.name}: {n.text}</button>)}<button type="button" className="study-row" onClick={()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([notes.map(n=>`${n.name}\n${n.text}`).join('\n\n')],{type:'text/plain'}));link.download='body-learn-notes.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);}}>Download my notes</button></>:<p>Tap a structure and type under “My notes”.</p>}<h3>Recently viewed</h3>{list(recent,'Nothing yet.')}</>}
  {tab==='nerves'&&NERVES.map(([name,type,role,opening,test])=><p key={name}><b>CN {name}</b> · {type}<br/>Function: {role}<br/>Skull opening: {opening}<br/>Test: {test}</p>)}
  {tab==='course'&&<><div className="study-tabs">{COURSES.map((c,i)=><button type="button" key={c.code} aria-pressed={course===i} onClick={()=>setCourse(i)}>{c.code}</button>)}</div><p>{COURSES[course].name}</p>{COURSES[course].topics.map(topic=><details className="topic" key={topic.title}><summary>{topic.title}</summary><ul>{topic.points.map(point=><li key={point}>{point}</li>)}</ul></details>)}</>}
  {tab==='count'&&<><p><b>Adult skeleton: 206 bones</b><br/>Axial 80 · Appendicular 126. Totals vary a little between people, and sesamoid bones other than the patellae are not counted.</p>{BONE_COUNT.map(([group,rows])=><section key={group}><h3>{group}</h3>{rows.map(([bone,count,note])=><div className="count-row" key={bone}><span>{bone}{note&&<small>{note}</small>}</span><b>{count}</b></div>)}</section>)}</>}
  {tab==='terms'&&TERMS.map(([term,meaning])=><p key={term}><b>{term}</b><br/>{meaning}</p>)}
 </div>;
}
