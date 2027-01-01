import {useState} from 'react';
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

export function StudyMenu({saved,recent,scores,onQuiz,onOpen}:{saved:Item[];recent:Item[];scores:Score[];onQuiz:(system:SystemId)=>void;onOpen:(id:string)=>void}){
 const [tab,setTab]=useState<'quiz'|'saved'|'terms'>('quiz');
 const list=(items:Item[],empty:string)=>items.length?items.map(item=><button type="button" className="study-row" key={item.id} onClick={()=>onOpen(item.id)}>{item.name}</button>):<p>{empty}</p>;
 return <div className="study-menu">
  <div className="study-tabs">{([['quiz','Quiz'],['saved','My list'],['terms','Terms']] as const).map(([id,label])=><button type="button" key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}</div>
  {tab==='quiz'&&<><button type="button" className="study-row" onClick={()=>onQuiz('skeletal')}>Start bone quiz (10 questions)</button><button type="button" className="study-row" onClick={()=>onQuiz('muscular')}>Start muscle quiz (10 questions)</button><h3>Past scores</h3>{scores.length?scores.map((s,i)=><p key={i}>{s.date} · {s.section} · {s.score}/{s.total}</p>):<p>No quizzes yet.</p>}</>}
  {tab==='saved'&&<><h3>Saved</h3>{list(saved,'Tap a structure, then “Save”.')}<h3>Recently viewed</h3>{list(recent,'Nothing yet.')}</>}
  {tab==='terms'&&TERMS.map(([term,meaning])=><p key={term}><b>{term}</b><br/>{meaning}</p>)}
 </div>;
}
