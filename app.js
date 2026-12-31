const W=6,H=5;
const board=document.querySelector("#board"),mazeSelect=document.querySelector("#mazeSelect");
const statusText=document.querySelector("#status"),routeText=document.querySelector("#route"),routeLength=document.querySelector("#routeLength");
let mode="start",start=null,finish=null,path=[];
const key=p=>p.x+","+p.y;
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
function neighbors(p){return[{x:p.x,y:p.y-1},{x:p.x+1,y:p.y},{x:p.x,y:p.y+1},{x:p.x-1,y:p.y}].filter(q=>q.x>=0&&q.x<W&&q.y>=0&&q.y<H)}
function blocked(a,b,walls){return walls.includes([key(a),key(b)].sort().join("|"))}
function solve(from,to,walls){
 const queue=[from],prev=new Map([[key(from),null]]),arrows=new Map();
 for(let i=0;i<queue.length;i++){const p=queue[i];if(same(p,to))break;for(const q of neighbors(p)){const k=key(q);if(prev.has(k)||blocked(p,q,walls))continue;prev.set(k,key(p));arrows.set(k,q.x>p.x?"→":q.x<p.x?"←":q.y>p.y?"↓":"↑");queue.push(q)}}
 if(!prev.has(key(to)))return null;
 const points=[],steps=[];let k=key(to);
 while(k!==null){const v=k.split(",").map(Number);points.push({x:v[0],y:v[1]});if(arrows.has(k))steps.push(arrows.get(k));k=prev.get(k)}
 return{points:points.reverse(),steps:steps.reverse()};
}
function render(){
 board.replaceChildren();const maze=MAZES[mazeSelect.value],pathSet=new Set(path.map(key));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p={x,y},b=document.createElement("button");b.type="button";b.className="cell";b.setAttribute("aria-label","Столбец "+(x+1)+", строка "+(y+1));
 if(same(p,start)){b.classList.add("start");b.textContent="●"}else if(same(p,finish)){b.classList.add("finish");b.textContent="●"}else if(pathSet.has(key(p))){b.classList.add("path");b.textContent="·"}
 b.addEventListener("click",()=>choose(p));board.append(b)}
 if(!maze.verified){statusText.textContent="Схема этого лабиринта ещё не проверена. Маршрут пока отключён, чтобы не показать неверное решение.";routeText.textContent="Ожидает проверки схемы";routeLength.textContent=""}
}
function choose(p){if(mode==="start")start=p;else finish=p;path=[];routeText.textContent="Маршрут пока не построен";routeLength.textContent="";
 const maze=MAZES[mazeSelect.value];if(maze.verified&&start&&finish){const result=solve(start,finish,maze.walls);if(result){path=result.points;routeText.textContent=result.steps.length?result.steps.join(" "):"Вы уже на финише";routeLength.textContent="Шагов: "+result.steps.length;statusText.textContent="Кратчайший маршрут найден."}else statusText.textContent="Между выбранными точками нет доступного маршрута."}else if(maze.verified)statusText.textContent="Выберите вторую точку.";render()}
function setMode(next){mode=next;document.querySelector("#startMode").classList.toggle("active",mode==="start");document.querySelector("#finishMode").classList.toggle("active",mode==="finish")}
document.querySelector("#startMode").addEventListener("click",()=>setMode("start"));
document.querySelector("#finishMode").addEventListener("click",()=>setMode("finish"));
mazeSelect.addEventListener("change",()=>{start=finish=null;path=[];render()});
document.querySelector("#resetButton").addEventListener("click",()=>{start=finish=null;path=[];routeText.textContent="Маршрут пока не построен";routeLength.textContent="";render()});
function connection(){document.querySelector("#connectionState").textContent=navigator.onLine?"Онлайн":"Офлайн"}
addEventListener("online",connection);addEventListener("offline",connection);connection();render();
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));