// Named features shown on an isolated bone. [label, medial->lateral, bottom->top, back->front or 'F'/'B' for the front or back surface, 1 = in an opening]
type Mark=[string,number,number,number|'F'|'B',number?];
const MARKS:Record<string,Mark[]>={
 "clavicle":[["Sternal (medial) end", 0, 0.3, 0.7], ["Acromial (lateral) end", 1, 0.7, 0.4], ["Shaft", 0.5, 0.5, 0.8], ["Conoid tubercle", 0.78, 0.4, 0]],
 "scapula":[["Acromion", 1, 0.88, 0.7], ["Coracoid process", 0.7, 0.87, 1], ["Glenoid cavity", 0.9, 0.68, 0.55], ["Spine of scapula", 0.45, 0.76, 0], ["Supraspinous fossa", 0.22, 0.84, "B"], ["Infraspinous fossa", 0.32, 0.45, "B"], ["Subscapular fossa", 0.38, 0.52, "F"], ["Inferior angle", 0.25, 0, 0.4], ["Superior angle", 0.05, 0.95, 0.4], ["Medial border", 0, 0.55, 0.2], ["Lateral border", 0.6, 0.35, 0.35]],
 "humerus":[["Head", 0, 0.97, 0.35], ["Greater tubercle", 1, 0.96, 0.6], ["Lesser tubercle", 0.6, 0.93, "F"], ["Surgical neck", 0.5, 0.85, 0.6], ["Deltoid tuberosity", 0.9, 0.55, 0.6], ["Shaft", 0.5, 0.38, 0.6], ["Medial epicondyle", 0, 0.05, 0.4], ["Lateral epicondyle", 1, 0.06, 0.5], ["Capitulum", 0.75, 0.02, 1], ["Trochlea", 0.35, 0, 0.8], ["Olecranon fossa", 0.5, 0.07, "B"]],
 "radius":[["Head", 0.4, 1, 0.4], ["Neck", 0.3, 0.93, 0.45], ["Radial tuberosity", 0, 0.86, 0.6], ["Shaft", 0.6, 0.5, 0.6], ["Styloid process", 1, 0, 0.6], ["Ulnar notch", 0, 0.04, 0.4]],
 "ulna":[["Olecranon", 0.3, 1, 0], ["Coronoid process", 0.35, 0.915, 0.5], ["Trochlear notch", 0.35, 0.928, 0.24], ["Shaft", 0.5, 0.5, 0.5], ["Head", 1, 0.05, 0.8], ["Styloid process", 0, 0, 0]],
 "hip bone":[["Iliac crest", 0.75, 1, 0.5], ["Anterior superior iliac spine", 0.95, 0.78, 0.9], ["Iliac fossa", 0.65, 0.75, 0.5], ["Acetabulum", 1, 0.42, 0.55], ["Pubic tubercle", 0.15, 0.3, 1], ["Obturator foramen", 0.25, 0.15, 0.75, 1], ["Ischial tuberosity", 0.6, 0, 0.25], ["Greater sciatic notch", 0.36, 0.49, 0.3]],
 "femur":[["Head", 0, 0.97, 0.5], ["Neck", 0.46, 0.915, 0.6], ["Greater trochanter", 1, 0.94, 0.35], ["Lesser trochanter", 0.3, 0.84, 0], ["Shaft", 0.5, 0.55, "F"], ["Linea aspera", 0.5, 0.45, "B"], ["Medial condyle", 0.1, 0.01, 0.4], ["Lateral condyle", 0.85, 0.01, 0.4], ["Patellar surface", 0.5, 0.07, "F"]],
 "tibia":[["Medial condyle", 0, 0.97, 0.35], ["Lateral condyle", 1, 0.97, 0.35], ["Tibial tuberosity", 0.6, 0.88, 1], ["Anterior border", 0.5, 0.5, 1], ["Soleal line", 0.5, 0.8, 0], ["Medial malleolus", 0, 0, 0.6]],
 "fibula":[["Head", 0.5, 1, 0.4], ["Neck", 0.5, 0.94, 0.4], ["Shaft", 0.5, 0.5, 0.5], ["Lateral malleolus", 1, 0, 0.4]],
 "patella":[["Base", 0.5, 1, 0.6], ["Apex", 0.5, 0, 0.6], ["Anterior surface", 0.5, 0.5, 1], ["Articular surface", 0.5, 0.6, 0]],
 "calcaneus":[["Calcaneal tuberosity", 0.5, 0.5, 0], ["Sustentaculum tali", 0, 0.75, 0.6], ["Surface for cuboid", 0.65, 0.6, 1], ["Fibular trochlea", 1, 0.45, 0.6]],
 "talus":[["Head", 0.3, 0.35, 1], ["Neck", 0.4, 0.6, 0.75], ["Trochlea", 0.55, 1, 0.4]],
 "scaphoid":[["Tubercle of scaphoid", 0.75, 0.1, 1]],
 "hamate":[["Hook of hamate", 0.4, 0.4, "F"]],
 "trapezium":[["Tubercle of trapezium", 0.4, 0.4, "F"]],
 "metacarpal":[["Base", 0.5, 1, 0.5], ["Shaft", 0.5, 0.5, "F"], ["Head", 0.5, 0, 0.5]],
 "hand phalanx":[["Base", 0.5, 1, 0.5], ["Shaft", 0.5, 0.5, "F"], ["Head", 0.5, 0, 0.5]],
 "metatarsal":[["Base", 0.5, 0.7, 0], ["Shaft", 0.5, 0.55, 0.5], ["Head", 0.5, 0.2, 1]],
 "toe phalanx":[["Base", 0.5, 0.5, 0], ["Shaft", 0.5, 0.9, 0.5], ["Head", 0.5, 0.5, 1]],
};
/** [bone, feature] pairs that identify a single bone, for quizzes. */
export const FEATURES:[string,string][]=Object.entries(MARKS).slice(0,15).flatMap(([bone,list])=>list.filter(m=>!/^(head|neck|shaft|base|anterior surface|articular surface)$/i.test(m[0])).map(m=>[bone,m[0]] as [string,string]));
export interface Landmark {label:string;point:[number,number,number]}
/** Places each feature on the mesh of a left or right bone. Positions are approximate. */
export function landmarks(name:string,v:ArrayLike<number>):Landmark[]{
 const key=name.toLowerCase().replace(/\b(left|right)\b\s*/g,'').trim();
 const marks=MARKS[/metacarpal bone$/.test(key)?'metacarpal':/metatarsal bone$/.test(key)?'metatarsal':/phalanx of .*toe$/.test(key)?'toe phalanx':/phalanx of (thumb|.*finger)$/.test(key)?'hand phalanx':key];if(!marks)return[];
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<v.length;i++){const a=i%3;if(v[i]<lo[a])lo[a]=v[i];if(v[i]>hi[a])hi[a]=v[i];}
 const size=hi.map((x,i)=>x-lo[i]),right=lo[0]+hi[0]<0;
 return marks.map(([label,u,h,w,open])=>{
  const x=right?hi[0]-u*size[0]:lo[0]+u*size[0],y=lo[1]+h*size[1],z=typeof w==='number'?lo[2]+w*size[2]:0;
  if(open)return{label,point:[x,y,z]};
  let best=0;
  if(typeof w==='number'){let score=Infinity;for(let i=0;i<v.length;i+=3){const d=(v[i]-x)**2+(v[i+1]-y)**2+(v[i+2]-z)**2;if(d<score){score=d;best=i;}}}
  else{
   let nearest=Infinity;for(let i=0;i<v.length;i+=3)nearest=Math.min(nearest,Math.hypot(v[i]-x,v[i+1]-y));
   const radius=Math.max(nearest*1.5,size[1]<3*size[0]?.07*Math.max(size[0],size[1]):.35*size[0]);
   let depth=-Infinity;for(let i=0;i<v.length;i+=3){if(Math.hypot(v[i]-x,v[i+1]-y)>radius)continue;const d=w==='F'?v[i+2]:-v[i+2];if(d>depth){depth=d;best=i;}}
  }
  return{label,point:[v[best],v[best+1],v[best+2]]};
 });
}
