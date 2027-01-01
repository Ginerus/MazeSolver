const COLS=6,ROWS=5,SVG_NS="http://www.w3.org/2000/svg";
const selectionScreen=document.querySelector("#selectionScreen"),mazeScreen=document.querySelector("#mazeScreen");
const gallery=document.querySelector("#schemeGallery"),mazeBoard=document.querySelector("#mazeBoard");
const statusText=document.querySelector("#status"),routeText=document.querySelector("#route"),routeLength=document.querySelector("#routeLength");
const translations={
ru:{
pageMark:"МОДУЛЬ ЛАБИРИНТА",choose:"Выберите лабиринт",selectionHint:"Найдите в руководстве такой же лабиринт и выберите его.",
back:"← Назад к схемам",mazeHint:"Отметьте своё текущее положение красной точкой и место назначения зелёной.",
startMode:"● Переместить красную точку",finishMode:"● Переместить зелёную точку",
moveHint:"Выбранная точка переместится туда, куда вы нажмёте на поле. Красную точку можно передвигать сколько угодно раз.",
here:"Вы сейчас здесь",finish:"Финиш",reset:"Сбросить точки",initialStatus:"Установите обе точки.",
routeTitle:"Маршрут",footer:"Страница модуля лабиринта",chooseAria:"Выбрать этот лабиринт",
startPrompt:"Нажмите на нужную точку, чтобы установить своё текущее положение.",finishPrompt:"Нажмите на нужную точку, чтобы установить финиш.",
bothPrompt:"Установите красную и зелёную точки.",noPath:"Путь не найден",blocked:"Между этими точками нет прохода.",
found:"Кратчайший путь найден!",steps:"Шагов: ",atFinish:"Вы на финише",
startSet:"Красная точка установлена. Теперь укажите зелёную точку.",finishSet:"Зелёная точка установлена. Теперь укажите красную точку.",
resetDone:"Точки сброшены. Установите новые.",mazeAria:"Лабиринт",cellAria:(c,r)=>"Столбец "+(c+1)+", строка "+(r+1)
},
en:{
pageMark:"MAZE MODULE",choose:"Choose a maze",selectionHint:"Find the matching maze in the guide and select it.",
back:"← Back to mazes",mazeHint:"Mark your current position with the red dot and your destination with the green dot.",
startMode:"● Move the red dot",finishMode:"● Move the green dot",
moveHint:"The selected dot will move to the place you tap on the board. You can move the red dot as many times as needed.",
here:"You are here",finish:"Finish",reset:"Reset points",initialStatus:"Set both points.",
routeTitle:"Route",footer:"Maze module page",chooseAria:"Select this maze",
startPrompt:"Tap a cell to set your current position.",finishPrompt:"Tap a cell to set the finish point.",
bothPrompt:"Set the red and green points.",noPath:"No path found",blocked:"There is no passage between these points.",
found:"Shortest route found!",steps:"Steps: ",atFinish:"You are at the finish",
startSet:"Red point set. Now select the green point.",finishSet:"Green point set. Now select the red point.",
resetDone:"Points reset. Set new ones.",mazeAria:"Maze",cellAria:(c,r)=>"Column "+(c+1)+", row "+(r+1)
}};
let language=(navigator.language||"").toLowerCase().startsWith("ru")?"ru":"en";
try{const saved=localStorage.getItem("mazesolver-language");if(saved==="ru"||saved==="en")language=saved}catch{}
let selectedMaze=1,mode="start",start=null,finish=null,path=[];
const t=()=>translations[language];
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
function svgEl(tag,attrs={}){const e=document.createElementNS(SVG_NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
function blocked(a,b){
const first=[a.x+1,a.y+1],second=[b.x+1,b.y+1];
return MAZES[selectedMaze].walls.some(([p,q])=>(p[0]===first[0]&&p[1]===first[1]&&q[0]===second[0]&&q[1]===second[1])||(p[0]===second[0]&&p[1]===second[1]&&q[0]===first[0]&&q[1]===first[1]));
}
function neighbors(p){return[{x:p.x,y:p.y-1},{x:p.x+1,y:p.y},{x:p.x,y:p.y+1},{x:p.x-1,y:p.y}].filter(q=>q.x>=0&&q.x<COLS&&q.y>=0&&q.y<ROWS&&!blocked(p,q))}
function solve(from,to){const queue=[from],prev=new Map([[from.x+","+from.y,null]]);for(let i=0;i<queue.length;i++){const p=queue[i],pk=p.x+","+p.y;if(same(p,to))break;for(const q of neighbors(p)){const qk=q.x+","+q.y;if(prev.has(qk))continue;prev.set(qk,pk);queue.push(q)}}const end=to.x+","+to.y;if(!prev.has(end))return null;const points=[];let k=end;while(k!==null){const [x,y]=k.split(",").map(Number);points.push({x,y});k=prev.get(k)}return points.reverse()}
function svgForMaze(number,mini=false){
const svg=svgEl("svg",{viewBox:mini?"0 0 360 310":"-25 -25 410 340",role:"img","aria-label":t().mazeAria});
const stepX=mini?58:350/COLS,stepY=mini?60:290/ROWS;
const x=c=>mini?35+c*stepX:5+stepX/2+c*stepX,y=r=>mini?35+r*stepY:5+stepY/2+r*stepY;
if(mini)svg.append(svgEl("path",{d:"M19 5H341Q355 5 355 19V291Q355 305 341 305H19Q5 305 5 291V19Q5 5 19 5Z",class:"outer"}));
else svg.append(svgEl("rect",{x:5,y:5,width:350,height:290,rx:14,class:"outer"}));
for(const [first,second] of MAZES[number].walls){const [c1,r1]=first,[c2,r2]=second,x1=x(c1-1),y1=y(r1-1),x2=x(c2-1),y2=y(r2-1);let xA,yA,xB,yB;if(r1===r2){xA=(x1+x2)/2;yA=y1-stepY/2;xB=xA;yB=y1+stepY/2}else{xA=x1-stepX/2;yA=(y1+y2)/2;xB=x1+stepX/2;yB=yA}svg.append(svgEl("line",{x1:xA,y1:yA,x2:xB,y2:yB,class:"wall"}))}
if(!mini){for(let c=0;c<COLS;c++){const label=svgEl("text",{x:x(c),y:-10,class:"coordinate-label","text-anchor":"middle","dominant-baseline":"middle"});label.textContent=c+1;svg.append(label)}for(let r=0;r<ROWS;r++){const label=svgEl("text",{x:-12,y:y(r),class:"coordinate-label","text-anchor":"middle","dominant-baseline":"middle"});label.textContent=r+1;svg.append(label)}}
for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){svg.append(svgEl("circle",{cx:x(c),cy:y(r),r:mini?4.3:4.7,class:"node-dot"}));if(!mini){const hit=svgEl("circle",{cx:x(c),cy:y(r),r:27,class:"hit","aria-label":t().cellAria(c,r)});hit.addEventListener("click",()=>selectPoint({x:c,y:r}));svg.append(hit)}}
if(!mini&&path.length>1)svg.append(svgEl("polyline",{points:path.map(p=>x(p.x)+","+y(p.y)).join(" "),class:"route-line"}));
if(!mini)for(const [p,fill] of [[start,"#ed3547"],[finish,"#20bd73"]])if(p)svg.append(svgEl("circle",{cx:x(p.x),cy:y(p.y),r:13,fill,class:"point"}));
return svg}
function drawGallery(){gallery.replaceChildren();for(let n=1;n<=6;n++){const b=document.createElement("button");b.type="button";b.className="scheme-card";b.setAttribute("aria-label",t().chooseAria);b.append(svgForMaze(n,true));b.addEventListener("click",()=>chooseMaze(n));gallery.append(b)}}
function renderBoard(){mazeBoard.replaceChildren(svgForMaze(selectedMaze,false))}
function chooseMaze(n){selectedMaze=n;start=null;finish=null;path=[];selectionScreen.hidden=true;mazeScreen.hidden=false;setMode("start");routeText.textContent="—";routeLength.textContent="";statusText.textContent=t().bothPrompt;renderBoard()}
function setMode(next){mode=next;document.querySelector("#startMode").classList.toggle("active",mode==="start");document.querySelector("#finishMode").classList.toggle("active",mode==="finish");statusText.textContent=mode==="start"?t().startPrompt:t().finishPrompt}
function selectPoint(p){if(mode==="start")start=p;else finish=p;path=[];routeText.textContent="—";routeLength.textContent="";if(start&&finish){path=solve(start,finish);if(!path){routeText.textContent=t().noPath;statusText.textContent=t().blocked}else{const arrows=[];for(let i=1;i<path.length;i++){const dx=path[i].x-path[i-1].x,dy=path[i].y-path[i-1].y;arrows.push(dx>0?"→":dx<0?"←":dy>0?"↓":"↑")}routeText.textContent=arrows.length?arrows.join(" "):t().atFinish;routeLength.textContent=t().steps+arrows.length;statusText.textContent=t().found}}else statusText.textContent=start?t().startSet:t().finishSet;renderBoard()}
function applyLanguage(){document.documentElement.lang=language;document.querySelector("#pageMark").textContent=t().pageMark;document.querySelector("#selectionTitle").textContent=t().choose;document.querySelector("#selectionHint").textContent=t().selectionHint;document.querySelector("#backButton").textContent=t().back;document.querySelector("#mazeHint").textContent=t().mazeHint;document.querySelector("#startMode").textContent=t().startMode;document.querySelector("#finishMode").textContent=t().finishMode;document.querySelector("#moveHint").textContent=t().moveHint;document.querySelector("#hereLabel").textContent=t().here;document.querySelector("#finishLabel").textContent=t().finish;document.querySelector("#resetButton").textContent=t().reset;document.querySelector("#routeTitle").textContent=t().routeTitle;document.querySelector("#footer").textContent=t().footer;document.querySelector("#languageToggle").textContent=language.toUpperCase()==="RU"?"EN":"RU";document.querySelector("#languageToggle").setAttribute("aria-label",language==="ru"?"Switch language to English":"Переключить язык на русский");drawGallery();if(!mazeScreen.hidden){renderBoard();if(start&&finish){const oldPath=path;path=solve(start,finish);if(!path){routeText.textContent=t().noPath;statusText.textContent=t().blocked}else{const arrows=[];for(let i=1;i<path.length;i++){const dx=path[i].x-path[i-1].x,dy=path[i].y-path[i-1].y;arrows.push(dx>0?"→":dx<0?"←":dy>0?"↓":"↑")}routeText.textContent=arrows.length?arrows.join(" "):t().atFinish;routeLength.textContent=t().steps+arrows.length;statusText.textContent=t().found}}else statusText.textContent=mode==="start"?t().startPrompt:t().finishPrompt}else statusText.textContent=t().initialStatus}
document.querySelector("#languageToggle").addEventListener("click",()=>{language=language==="ru"?"en":"ru";try{localStorage.setItem("mazesolver-language",language)}catch{}applyLanguage()});
document.querySelector("#startMode").addEventListener("click",()=>setMode("start"));document.querySelector("#finishMode").addEventListener("click",()=>setMode("finish"));
document.querySelector("#backButton").addEventListener("click",()=>{mazeScreen.hidden=true;selectionScreen.hidden=false});
document.querySelector("#resetButton").addEventListener("click",()=>{start=null;finish=null;path=[];routeText.textContent="—";routeLength.textContent="";statusText.textContent=t().resetDone;renderBoard()});
applyLanguage();
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));
