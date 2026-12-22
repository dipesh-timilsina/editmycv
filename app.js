(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const defaultData = () => ({
    name:"DIPESH TIMILSINA", role:"ENTRY-LEVEL IT / TECHNOLOGY CANDIDATE",
    contact:"Changunarayan-8, Bhaktapur  |  +977 9869399798  |  dipeshtimi66@gmail.com\nPortfolio: timilsinadipesh.com.np  |  GitHub: github.com/dipesh-timilsina",
    sections:[
      {id:uid(),title:"Professional Summary",content:"Bachelor of Information Management (BIM) student at Bhaktapur Multiple Campus with hands-on academic and personal project experience in web development and application development. Familiar with HTML, CSS, JavaScript, PHP, MySQL, and modern development tools. Seeking an entry-level opportunity where I can contribute, learn, and build practical skills in the technology sector."},
      {id:uid(),title:"Education",content:"Bachelor of Information Management (BIM) | Final semester examinations completed | Awaiting results\nBhaktapur Multiple Campus, Doodhpati, Bhaktapur\n\nHigher Secondary Education (+2) and Secondary Education Examination (SEE)\nShree Saraswati Secondary School, Changunarayan-8, Bhaktapur"},
      {id:uid(),title:"Projects",content:"Appointment Scheduler System | PHP, HTML, Tailwind CSS, JavaScript, MySQL\nDeveloped an appointment scheduling system for a skin and hair clinic as an academic project.\nWorked on patient and doctor workflows, appointment management, and database-backed functionality.\n\nPortfolio Website | HTML, CSS, JavaScript\nDesigned and developed a personal portfolio website to present projects and technical skills.\nPortfolio: https://timilsinadipesh.com.np/"},
      {id:uid(),title:"Technical Skills",content:"Web: HTML, CSS, JavaScript, PHP, Tailwind CSS\nProgramming: Python, C, Java (basic)\nBackend / Database: Node.js, Express, TypeScript, MySQL, PostgreSQL, Prisma\nPlatforms & Tools: GitHub, Shopify, WooCommerce"},
      {id:uid(),title:"Core Skills",content:"Communication\nTeamwork and collaboration\nProblem-solving\nTime management\nAdaptability\nCritical thinking"}
    ]
  });
  function uid(){return "s"+Math.random().toString(36).slice(2,10)}
  let data=defaultData(), template="ats", zoom=.85, toastTimer;
  const templateNames={ats:"ATS Classic",modern:"Modern Two-Column",minimal:"Minimalist",corporate:"Corporate Professional",creative:"Creative",dipesh:"My CV style"};
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast=msg=>{const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2300)};
  const save=()=>{try{localStorage.setItem("editmycv-v2",JSON.stringify({data,template,design:getDesign()}));$("#saveStatus").textContent="Saved in this browser"}catch(e){$("#saveStatus").textContent="Working in this session"}};
  const getDesign=()=>({font:$("#fontFamily").value,body:$("#bodySize").value,name:$("#nameSize").value,accent:$("#accentColor").value,text:$("#textColor").value,line:$("#lineSpacing").value,align:$("#textAlign").value});
  function load(){try{const s=JSON.parse(localStorage.getItem("editmycv-v2"));if(s?.data?.sections?.length){data=s.data;template=s.template||"ats";const d=s.design||{};$("#fontFamily").value=d.font||"Arial";$("#bodySize").value=d.body||"10";$("#nameSize").value=d.name||"26";$("#accentColor").value=d.accent||"#3157d5";$("#textColor").value=d.text||"#252a35";$("#lineSpacing").value=d.line||"1.35";$("#textAlign").value=d.align||"left"}}catch(e){}}
  function renderEditors(){
    $("#sectionEditors").innerHTML=data.sections.map((s,i)=>`<section class="section-card" data-id="${s.id}"><div class="section-card-head"><span class="drag-handle" title="Reorder">⠿</span><input aria-label="Section title" value="${esc(s.title)}" data-title="${s.id}"><button data-move="-1" data-id="${s.id}" title="Move up" ${i===0?"disabled":""}>↑</button><button data-move="1" data-id="${s.id}" title="Move down" ${i===data.sections.length-1?"disabled":""}>↓</button><button data-remove="${s.id}" title="Remove section">×</button></div><div class="section-card-body"><textarea data-content="${s.id}" aria-label="${esc(s.title)} content" placeholder="Add content here. Put each bullet or separate item on its own line.">${esc(s.content)}</textarea><div class="section-actions"><button data-bullet="${s.id}">＋ Add bullet</button><button data-clear="${s.id}">Clear content</button><button data-remove="${s.id}" class="remove-section">Remove section</button></div></div></section>`).join("");
  }
  function headerHTML(){return `<header class="cv-header"><h1 class="cv-name">${esc(data.name)}</h1><p class="cv-role">${esc(data.role)}</p><p class="cv-contact">${esc(data.contact).replace(/\n/g,"<br>")}</p></header>`}
  function sectionHTML(s){const lines=s.content.split(/\n/);let html="",paragraph=[];const flush=()=>{if(paragraph.length){html+=`<p>${paragraph.map(esc).join("<br>")}</p>`;paragraph=[]}};
    for(const line of lines){if(!line.trim()){flush();continue}if(/^\s*(?:[-•*]|\d+[.)])\s+/.test(line)){flush();const text=line.replace(/^\s*(?:[-•*]|\d+[.)])\s+/,"");html+=`<ul><li>${esc(text)}</li></ul>`}else paragraph.push(line)}flush();
    return `<section class="cv-section"><h3>${esc(s.title)}</h3>${html}</section>`
  }
  function renderPreview(){
    const paper=$("#cvPaper"),d=getDesign();paper.className="cv-paper template-"+template;paper.style.setProperty("--cv-accent",d.accent);paper.style.setProperty("--cv-text",d.text);paper.style.fontFamily='"'+d.font+'"';paper.style.fontSize=d.body+"pt";paper.style.lineHeight=d.line;paper.style.textAlign=d.align;
    paper.style.setProperty("--name-size",d.name+"pt");
    if(template==="modern"){const split=Math.max(1,Math.ceil(data.sections.length*.35));paper.innerHTML=headerHTML()+`<aside class="cv-sidebar">${data.sections.slice(0,split).map(sectionHTML).join("")}</aside><div class="cv-main">${data.sections.slice(split).map(sectionHTML).join("")}</div>`}
    else paper.innerHTML=headerHTML()+data.sections.map(sectionHTML).join("");
    $(".cv-name",paper).style.fontSize=d.name+"pt";
    requestAnimationFrame(()=>{const pages=Math.max(1,Math.ceil(paper.scrollHeight/1123));$("#pageCount").textContent=pages+" page"+(pages===1?"":"s")});
    $("#paperZoom").style.transform="scale("+zoom+")";$("#zoomValue").textContent=Math.round(zoom*100)+"%";save();
  }
  function setTemplate(name){template=name;$$(".template-option").forEach(b=>b.classList.toggle("active",b.dataset.template===name));renderPreview();if($("#templateDialog").open)$("#templateDialog").close()}
  function addSection(){const title=prompt("Section name (for example: Work Experience, Certifications, Languages):");if(!title?.trim())return;data.sections.push({id:uid(),title:title.trim(),content:""});renderEditors();renderPreview();toast("Section added")}
  $("#sectionEditors").addEventListener("input",e=>{const id=e.target.dataset.title||e.target.dataset.content;if(!id)return;const s=data.sections.find(x=>x.id===id);if(!s)return;if(e.target.dataset.title)s.title=e.target.value;else s.content=e.target.value;renderPreview()});
  $("#sectionEditors").addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;const id=b.dataset.id||b.dataset.remove||b.dataset.bullet||b.dataset.clear;
    if(b.dataset.remove){if(!confirm("Remove this section from your CV?"))return;data.sections=data.sections.filter(s=>s.id!==b.dataset.remove);renderEditors();renderPreview();return}
    if(b.dataset.move){const i=data.sections.findIndex(s=>s.id===id),j=i+Number(b.dataset.move);if(j<0||j>=data.sections.length)return;[data.sections[i],data.sections[j]]=[data.sections[j],data.sections[i]];renderEditors();renderPreview();return}
    if(b.dataset.bullet){const s=data.sections.find(x=>x.id===b.dataset.bullet);s.content+=(s.content?"\n":"")+"• ";renderEditors();renderPreview();const ta=$('[data-content="'+s.id+'"]');ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);return}
    if(b.dataset.clear){const s=data.sections.find(x=>x.id===b.dataset.clear);if(confirm("Clear all content in this section?")){s.content="";renderEditors();renderPreview()}}
  });
  $("#addSectionBtn").addEventListener("click",addSection);$("#addSectionBottom").addEventListener("click",addSection);
  $("#templateGrid").addEventListener("click",e=>{const b=e.target.closest("[data-template]");if(b)setTemplate(b.dataset.template)});
  const designIds=["fontFamily","bodySize","nameSize","accentColor","textColor","lineSpacing","textAlign"];designIds.forEach(id=>$("#"+id).addEventListener("input",renderPreview));
  $("#showTemplatesBtn").addEventListener("click",()=>$("#templateDialog").showModal());$("#closeTemplates").addEventListener("click",()=>$("#templateDialog").close());
  $("#dialogTemplates").innerHTML=Object.entries(templateNames).map(([id,name])=>`<button class="dialog-template" data-template="${id}"><span class="mini-page"><i></i><i></i><b></b><i></i><i></i></span>${name}</button>`).join("");
  $("#dialogTemplates").addEventListener("click",e=>{const b=e.target.closest("[data-template]");if(b)setTemplate(b.dataset.template)});
  $("#zoomIn").onclick=()=>{zoom=Math.min(1.2,zoom+.05);renderPreview()};$("#zoomOut").onclick=()=>{zoom=Math.max(.45,zoom-.05);renderPreview()};$("#fitPage").onclick=()=>{const available=$("#previewWorkspace").clientWidth-40;zoom=Math.min(.95,available/794);renderPreview()};
  $("#startOverBtn").onclick=()=>{if(!confirm("Start a new CV and replace your current browser draft?"))return;data=defaultData();template="ats";localStorage.removeItem("editmycv-v2");renderEditors();setTemplate(template);toast("New CV started")};
  $("#downloadPdfBtn").onclick=()=>{const old=zoom;zoom=1;renderPreview();document.body.classList.add("printing");setTimeout(()=>{window.print();zoom=old;renderPreview();document.body.classList.remove("printing")},100)};
  $("#downloadDocxBtn").onclick=downloadDocx;
  function downloadDocx(){
    if(!window.docx){toast("DOCX library did not load. Check your internet connection.");return}
    const D=window.docx,children=[];
    const p=(text,opts={})=>new D.Paragraph({children:[new D.TextRun({text,...opts})],spacing:{after:100}});
    children.push(new D.Paragraph({alignment:D.AlignmentType.CENTER,children:[new D.TextRun({text:data.name,bold:true,size:Number($("#nameSize").value)*2,color:$("#accentColor").value.replace("#",""),font:$("#fontFamily").value})],spacing:{after:70}}));
    children.push(new D.Paragraph({alignment:D.AlignmentType.CENTER,children:[new D.TextRun({text:data.role,bold:true,size:20})],spacing:{after:80}}));
    data.contact.split("\n").forEach(line=>children.push(new D.Paragraph({alignment:D.AlignmentType.CENTER,children:[new D.TextRun({text:line,size:18,color:"5E6675"})],spacing:{after:50}})));
    data.sections.forEach(s=>{children.push(new D.Paragraph({children:[new D.TextRun({text:s.title.toUpperCase(),bold:true,size:22,color:$("#accentColor").value.replace("#",""),font:$("#fontFamily").value})],border:{bottom:{style:D.BorderStyle.SINGLE,size:5,color:$("#accentColor").value.replace("#",""),space:3}},spacing:{before:220,after:100}}));
      s.content.split("\n").filter(Boolean).forEach(line=>{const bullet=/^\s*(?:[-•*]|\d+[.)])\s+/.test(line);const text=line.replace(/^\s*(?:[-•*]|\d+[.)])\s+/,"");children.push(new D.Paragraph({children:[new D.TextRun({text,size:Number($("#bodySize").value)*2,font:$("#fontFamily").value,color:$("#textColor").value.replace("#","")})],bullet:bullet?{indent:260}:undefined,spacing:{after:65,line:Number($("#lineSpacing").value)*240}}))});
    });
    const doc=new D.Document({sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:850,right:900,bottom:850,left:900}}},children}]});
    D.Packer.toBlob(doc).then(blob=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=(data.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")||"my")+"-cv.docx";a.click();URL.revokeObjectURL(a.href);toast("DOCX downloaded")}).catch(()=>toast("Could not create DOCX. Please try again."));
  }
  load();renderEditors();setTemplate(template);renderPreview();
})();