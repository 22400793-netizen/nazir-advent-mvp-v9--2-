const DAYS = Array.from({length:18}, (_,i)=>({
  day:14+i,
  title:"아론의 입학통지서"
}));

const KEY="nazir_advent_preview_v2";
let state=JSON.parse(localStorage.getItem(KEY)||'{"name":"","savedGoods":[],"loggedIn":false}');
if(!Array.isArray(state.savedGoods)) state.savedGoods=Array.isArray(state.opened)?state.opened:[];
const $=s=>document.querySelector(s);
const calendar=$("#calendar"), modal=$("#giftModal"), archiveModal=$("#archiveModal"), authModal=$("#authModal"), welcomeLayer=$("#welcomeLayer");

function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function toast(msg){
  const el=$("#toast"); el.textContent=msg; el.classList.add("show");
  clearTimeout(toast.t); toast.t=setTimeout(()=>el.classList.remove("show"),2200);
}
function render(){
  $("#userName").value=state.name;
  $("#archiveCount").textContent=state.savedGoods.length;
  calendar.innerHTML="";
  DAYS.forEach((item,i)=>{
    const card=document.createElement("button");
    card.type="button"; card.className="day"+(state.savedGoods.includes(item.day)?" opened":"");
    card.innerHTML=`
      <span class="day-tape"></span>
      <div class="day-inner">
        <div>
          <div class="date-big">${item.day}</div>
          <div class="date-month">DECEMBER · 2026</div>
        </div>
        <div class="day-center">${state.savedGoods.includes(item.day)?"✦":"N"}</div>
        <div class="day-bottom">${state.savedGoods.includes(item.day)?"OPENED":"뜯어서 열어보기"}</div>
      </div>`;
    card.addEventListener("click",()=>openGift(item));
    calendar.appendChild(card);
  });
}
function resetTear(){
  const pkg=$("#package");
  pkg.classList.remove("torn","dragging","ripping");
  pkg.style.setProperty("--tear-progress","0");
  pkg.style.setProperty("--tear-x","0px");
  const grip=$("#tearGrip");
  grip.style.transform="translateX(0)";
}
function completeTear(){
  const pkg=$("#package");
  pkg.classList.remove("dragging");
  pkg.classList.add("ripping");
  pkg.style.setProperty("--tear-progress","1");
  setTimeout(()=>pkg.classList.add("torn"),520);
}
function openGift(item){
  if(!state.name){toast("먼저 이름을 입력해 주세요.");$("#userName").focus();return}
  $("#modalDate").textContent=`${item.day}`;
  $("#packageTitle").textContent=item.day;
  $("#giftDay").textContent=`DECEMBER ${item.day}`;
  $("#saveGiftBtn").disabled=state.savedGoods.includes(item.day);
  $("#saveGiftBtn").textContent=state.savedGoods.includes(item.day)?"내 굿즈함에 저장됨":"내 굿즈함에 저장하기";
  modal.dataset.day=item.day;
  modal.classList.remove("hidden");
  resetTear();
}
function saveGift(){
  const day=Number(modal.dataset.day);
  if(!state.loggedIn){
    authModal.classList.remove("hidden");
    authModal.dataset.day=day;
    return;
  }
  if(!state.savedGoods.includes(day)){state.savedGoods.push(day);state.savedGoods.sort((a,b)=>a-b);save();render()}
  $("#saveGiftBtn").disabled=true; $("#saveGiftBtn").textContent="내 굿즈함에 저장됨";
  toast("나지르 굿즈함에 저장되었습니다.");
}
function closeGift(){modal.classList.add("hidden")}
function closeAuth(){authModal.classList.add("hidden")}
function renderArchive(){
  const list=$("#archiveList");
  if(!state.savedGoods.length){
    list.innerHTML='<div class="archive-empty">아직 저장된 굿즈가 없습니다.</div>';
    return;
  }
  list.innerHTML=state.savedGoods.map((d,i)=>`<button class="archive-sticker sticker-${i%6}" data-day="${d}" type="button" aria-label="${d}일 굿즈 보기">
    <span class="sticker-edge"><img src="./assets/aron-admission.webp" alt="아론의 입학통지서" /></span>
    <span class="sticker-caption">ARON'S ADMISSION</span>
  </button>`).join("");
  list.querySelectorAll("[data-day]").forEach(b=>b.addEventListener("click",()=>showDetail(Number(b.dataset.day))));
}
function showDetail(day){
  $("#detailDate").textContent=`DECEMBER ${day} · NAZIR GOODS`;
  $("#detailTitle").textContent="아론의 입학통지서";
  $("#detailDescription").textContent="나지르국립학교의 28대 입학생이 된 아론에게 전달된 입학통지서입니다. 이야기 속에서 아론의 시작을 상징하는 작은 기록물입니다.";
  $("#detailModal").classList.remove("hidden");
}
function closeDetail(){$("#detailModal").classList.add("hidden")}
function closeArchive(){archiveModal.classList.add("hidden")}

$("#enterBtn").addEventListener("click",()=>{
  const n=$("#userName").value.trim();
  if(!n){toast("이름을 입력해 주세요.");$("#userName").focus();return}
  state.name=n;save();
  welcomeLayer.classList.add("leaving");
  setTimeout(()=>{welcomeLayer.classList.add("hidden")},520);
  toast(`${n}님, 나지르에 오신 것을 환영합니다.`);
  render();
});
$("#userName").addEventListener("keydown",e=>{if(e.key==="Enter")$("#enterBtn").click()});
const tearGrip=$("#tearGrip");
let tearStartX=null;
let tearPointerId=null;
let tearDragging=false;
function onTearPointerDown(e){
  if($("#package").classList.contains("torn")) return;
  tearStartX=e.clientX; tearPointerId=e.pointerId; tearDragging=true;
  $("#package").classList.add("dragging");
  tearGrip.setPointerCapture?.(e.pointerId);
  e.preventDefault();
}
function onTearPointerMove(e){
  if(!tearDragging || e.pointerId!==tearPointerId) return;
  const pkg=$("#package");
  const width=Math.max(260,pkg.clientWidth);
  const delta=Math.max(0,e.clientX-tearStartX);
  const maxPull=width*0.82;
  const progress=Math.min(delta/maxPull,1);
  const pull=Math.min(delta,maxPull);
  pkg.style.setProperty("--tear-progress",progress.toFixed(3));
  pkg.style.setProperty("--tear-x",`${pull}px`);
  tearGrip.style.transform=`translateX(${pull}px)`;
  if(progress>=.96){
    tearDragging=false;
    tearGrip.releasePointerCapture?.(e.pointerId);
    completeTear();
  }
}
function onTearPointerUp(e){
  if(e.pointerId!==tearPointerId) return;
  if(tearDragging){
    tearDragging=false;
    $("#package").classList.remove("dragging");
    $("#package").style.setProperty("--tear-progress","0");
    $("#package").style.setProperty("--tear-x","0px");
    tearGrip.style.transform="translateX(0)";
  }
  tearPointerId=null;
}
tearGrip.addEventListener("pointerdown",onTearPointerDown);
tearGrip.addEventListener("pointermove",onTearPointerMove);
tearGrip.addEventListener("pointerup",onTearPointerUp);
tearGrip.addEventListener("pointercancel",onTearPointerUp);

$("#saveGiftBtn").addEventListener("click",saveGift);
$("#closeModal").addEventListener("click",closeGift);
$("#closeArchive").addEventListener("click",closeArchive);
$("#closeDetail").addEventListener("click",closeDetail);
$("#closeAuth").addEventListener("click",closeAuth);
document.querySelectorAll(".modal-backdrop").forEach(x=>x.addEventListener("click",()=>{closeGift();closeArchive();closeAuth();closeDetail()}));
$("#archiveBtn").addEventListener("click",()=>{
  if(!state.loggedIn){authModal.classList.remove("hidden");authModal.dataset.fromArchive="1";return}
  renderArchive();archiveModal.classList.remove("hidden");
});

function finishLogin(provider){
  state.loggedIn=true;save();closeAuth();
  const day=Number(authModal.dataset.day||0);
  toast(`${provider} 로그인 완료`);
  if(day){
    if(!state.savedGoods.includes(day)){state.savedGoods.push(day);state.savedGoods.sort((a,b)=>a-b);save();render()}
    $("#saveGiftBtn").disabled=true;
    $("#saveGiftBtn").textContent="내 굿즈함에 저장됨";
    toast("나지르 굿즈함에 저장되었습니다.");
  } else if(authModal.dataset.fromArchive){
    authModal.dataset.fromArchive="";renderArchive();archiveModal.classList.remove("hidden");
  }
  authModal.dataset.day="";
}
$("#kakaoBtn").addEventListener("click",()=>finishLogin("카카오톡"));
$("#googleBtn").addEventListener("click",()=>finishLogin("Google"));

render();
