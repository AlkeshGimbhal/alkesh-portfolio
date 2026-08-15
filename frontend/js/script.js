const skills = [
  {icon:"◈", title:"Frontend", text:"HTML, CSS, JavaScript, responsive UI and modern web design."},
  {icon:"⌘", title:"JavaScript", text:"DOM, APIs, async programming, validation and interactive interfaces."},
  {icon:"◆", title:"Backend", text:"Node.js, Express, REST APIs and server-side application development."},
  {icon:"▣", title:"Database", text:"MySQL, SQL queries, database design and CRUD operations."},
  {icon:"◉", title:"Python", text:"Python fundamentals, data handling and automation projects."},
  {icon:"⌁", title:"Git & GitHub", text:"Version control, repositories, branches and project collaboration."},
  {icon:"◫", title:"React", text:"Component-based frontend development and reusable UI architecture."},
  {icon:"⚙", title:"Tools", text:"VS Code, MySQL Workbench, Android Studio and development tooling."}
];

const projects = [
  {num:"01", category:"FULL STACK", title:"Expense Tracker Pro", desc:"A practical expense management dashboard designed to track spending, organize transactions and visualize financial data.", tech:["HTML","CSS","JavaScript","Node.js","MySQL"]},
  {num:"02", category:"WEB APPLICATION", title:"Local Store Marketplace", desc:"An all-in-one local store platform concept for discovering nearby shops, checking products, offers, ratings and orders.", tech:["HTML","CSS","JavaScript","Node.js","MySQL"]},
  {num:"03", category:"PYTHON / AI", title:"Jarvis Assistant", desc:"A voice-driven Python assistant that uses speech recognition and automation to perform useful desktop commands.", tech:["Python","Speech Recognition","Automation"]},
  {num:"04", category:"DATA SCIENCE", title:"Student Analytics", desc:"A data analysis project exploring student performance with Pandas, NumPy, Matplotlib and machine learning concepts.", tech:["Python","Pandas","NumPy","Matplotlib"]}
];

const journey = [
  {date:"2025 — PRESENT", title:"B.Voc Software Development", place:"College / University", text:"Building a strong foundation in programming, databases, web development, networking, IoT, Android and data science."},
  {date:"PROJECT WORK", title:"Full Stack Development", place:"Personal Projects", text:"Creating practical applications using HTML, CSS, JavaScript, Node.js, Express and MySQL."},
  {date:"CONTINUOUS", title:"Learning & Experimentation", place:"GitHub / Self Learning", text:"Improving problem-solving skills through projects, coding practice and exploration of modern technologies."}
];

document.getElementById("skillsGrid").innerHTML = skills.map((s,i)=>`
  <article class="skill-card">
    <div class="skill-number">0${i+1}</div>
    <div class="skill-icon">${s.icon}</div>
    <h3>${s.title}</h3>
    <p>${s.text}</p>
  </article>
`).join("");

document.getElementById("projectsGrid").innerHTML = projects.map(p=>`
  <article class="project-card reveal">
    <div class="project-visual">
      <div class="project-window">
        <div class="window-bar"><i></i><i></i><i></i></div>
        <div class="mock-lines"></div><div class="mock-lines short"></div>
        <div class="mock-boxes"><div class="mock-box"></div><div class="mock-box"></div><div class="mock-box"></div></div>
      </div>
    </div>
    <div class="project-content">
      <div class="project-meta"><span>${p.num} / ${p.category}</span><span>↗</span></div>
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
      <div class="project-tech">${p.tech.map(t=>`<span>${t}</span>`).join("")}</div>
    </div>
  </article>
`).join("");

document.getElementById("timeline").innerHTML = journey.map(j=>`
  <article class="timeline-item">
    <div class="timeline-date">${j.date}</div>
    <h3>${j.title}</h3>
    <h4>${j.place}</h4>
    <p>${j.text}</p>
  </article>
`).join("");

const typed = document.getElementById("typedText");
const roles = ["Software Developer","Full Stack Enthusiast","Problem Solver","Web Developer"];
let roleIndex=0, charIndex=0, deleting=false;
function typeLoop(){
  const current=roles[roleIndex];
  typed.textContent=deleting ? current.slice(0,--charIndex) : current.slice(0,++charIndex);
  let delay=deleting?45:85;
  if(!deleting && charIndex===current.length){delay=1300;deleting=true}
  else if(deleting && charIndex===0){deleting=false;roleIndex=(roleIndex+1)%roles.length;delay=350}
  setTimeout(typeLoop,delay);
}
typeLoop();

const observer = new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting) {
      entry.target.classList.add("visible");
      if(entry.target.matches(".stat strong") && !entry.target.dataset.done) animateCounter(entry.target);
    }
  });
},{threshold:.15});
document.querySelectorAll(".reveal,.stat strong").forEach(el=>observer.observe(el));

function animateCounter(el){
  el.dataset.done="true";
  const target=+el.dataset.count;
  let n=0;
  const step=Math.max(1,Math.ceil(target/30));
  const timer=setInterval(()=>{
    n+=step;
    if(n>=target){n=target;clearInterval(timer)}
    el.textContent=n+"+";
  },35);
}

const menuToggle=document.getElementById("menuToggle");
const nav=document.getElementById("nav");
menuToggle.addEventListener("click",()=>nav.classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>nav.classList.remove("open")));

const sections=document.querySelectorAll("section[id]");
const navLinks=document.querySelectorAll(".nav-link");
window.addEventListener("scroll",()=>{
  let current="";
  sections.forEach(section=>{
    if(scrollY>=section.offsetTop-180) current=section.id;
  });
  navLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+current));
});

const themeToggle=document.getElementById("themeToggle");
const savedTheme=localStorage.getItem("portfolio-theme");
if(savedTheme==="light") document.body.classList.add("light");
themeToggle.addEventListener("click",()=>{
  document.body.classList.toggle("light");
  localStorage.setItem("portfolio-theme",document.body.classList.contains("light")?"light":"dark");
  themeToggle.textContent=document.body.classList.contains("light")?"☾":"☼";
});

document.addEventListener("mousemove",e=>{
  const glow=document.querySelector(".cursor-glow");
  glow.style.left=e.clientX+"px"; glow.style.top=e.clientY+"px";
});

document.getElementById("contactForm").addEventListener("submit", async e=>{
  e.preventDefault();
  const form=e.target;
  const message=document.getElementById("formMessage");
  const button=form.querySelector("button[type=submit]");
  button.disabled=true; message.textContent="Sending...";
  try {
    const data=Object.fromEntries(new FormData(form).entries());
    const res=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    const body=await res.json();
    if(!res.ok) throw new Error(body.message||"Unable to send message.");
    message.textContent=body.message;
    form.reset();
  } catch(err) { message.textContent=err.message; }
  finally { button.disabled=false; }
});

document.getElementById("year").textContent=new Date().getFullYear();

// Global backend-powered engagement counters.
const viewCount=document.getElementById("viewCount");
const likeBtn=document.getElementById("likeBtn");
const likeIcon=document.getElementById("likeIcon");
const likeCount=document.getElementById("likeCount");
async function loadEngagement(){
  try{
    const stats=await fetch("/api/stats").then(r=>r.json());
    viewCount.textContent=Number(stats.views||0).toLocaleString();
    likeCount.textContent=Number(stats.likes||0).toLocaleString();
  }catch{}
  try{
    const stats=await fetch("/api/track/view",{method:"POST"}).then(r=>r.json());
    if(typeof stats.views!=="undefined") viewCount.textContent=Number(stats.views).toLocaleString();
  }catch{}
}
likeBtn.addEventListener("click",async()=>{
  likeBtn.disabled=true;
  try{
    const res=await fetch("/api/engagement/like",{method:"POST"});
    const data=await res.json();
    if(!res.ok) throw new Error(data.message||"Unable to update like.");
    likeCount.textContent=Number(data.likes||0).toLocaleString();
    likeIcon.textContent=data.liked?"♥":"♡";
    likeBtn.classList.toggle("liked",!!data.liked);
  }catch(err){ console.error(err); }
  finally{likeBtn.disabled=false;}
});
loadEngagement();
