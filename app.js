(() => {
'use strict';
const $=s=>document.querySelector(s);
const state={type:null,original:null,zip:null,xml:null,fileName:'my-cv',pdfPages:[],additions:[],docxSections:[],pasteMode:'match',zoom:1,mobileView:'editor',pageIndex:0};
let timer,previewTimer;
function toast(s){const e=$('#toast');e.textContent=s;e.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>e.classList.remove('show'),3000)}
function status(s){$('#fileStatus').textContent=s}
function setZoom(next){state.zoom=Math.max(.6,Math.min(1.5,next));$('#previewScale').style.zoom=String(state.zoom);$('#zoomLabel').textContent=Math.round(state.zoom*100)+'%'}
$('#zoomIn').addEventListener('click',()=>setZoom(state.zoom+.1));$('#zoomOut').addEventListener('click',()=>setZoom(state.zoom-.1));
function previewPages(){return [...document.querySelectorAll('#documentHost .pdf-page, #documentHost .docx-wrapper > section.docx')]}function updatePageLabel(){const pages=previewPages();$('#pageLabel').textContent='Page '+(pages.length?state.pageIndex+1:1)+' / '+(pages.length||1);$('#pagePrev').disabled=state.pageIndex<=0;$('#pageNext').disabled=state.pageIndex>=pages.length-1||!pages.length}function goPage(delta){const pages=previewPages();if(!pages.length)return;state.pageIndex=Math.max(0,Math.min(pages.length-1,state.pageIndex+delta));pages[state.pageIndex].scrollIntoView({behavior:'smooth',block:'start'});updatePageLabel()}$('#pagePrev').addEventListener('click',()=>goPage(-1));$('#pageNext').addEventListener('click',()=>goPage(1));
function setMobileView(view){state.mobileView=view;$('.editor-pane').classList.toggle('mobile-hidden',view!=='editor');$('.preview-pane').classList.toggle('mobile-hidden',view!=='preview');$('#showEditor').classList.toggle('active',view==='editor');$('#showPreview').classList.toggle('active',view==='preview')}
$('#showEditor').addEventListener('click',()=>setMobileView('editor'));$('#showPreview').addEventListener('click',()=>setMobileView('preview'));
$('#pasteMode').addEventListener('change',e=>{state.pasteMode=e.target.value;$('#notice').textContent=state.pasteMode==='match'?'Smart paste: pasted text is cleaned and adopts the target section’s original paragraph styling.':state.pasteMode==='plain'?'Plain text: pasted styling is removed; line breaks and bullet characters are kept as text.':'Keep text structure: paragraph breaks and readable text are retained, while the target CV section keeps its own styling.'});
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}
function open(){ $('#editorModal').classList.remove('hidden');document.body.style.overflow='hidden'}
function close(){ $('#editorModal').classList.add('hidden');document.body.style.overflow=''}
['#topStart','#heroCreate','#bottomStart'].forEach(s=>$(s).addEventListener('click',open));
$('#heroUpload').addEventListener('click',()=>{open();setTimeout(()=>$('#cvFile').click(),100)});
$('#welcomeUpload').addEventListener('click',()=>$('#cvFile').click());
$('#closeEditor').addEventListener('click',close);
$('#editorModal').addEventListener('click',e=>{if(e.target===$('#editorModal'))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
function exports(){
 $('#downloadDocx').disabled=state.type!=='docx';
 $('#downloadPdf').disabled=state.type!=='pdf';
 $('#addSection').disabled=!state.type;
 $('#addEntry').disabled=!state.type;
}
$('#cvFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(f)await load(f)});
async function load(f){
 const ext=f.name.split('.').pop().toLowerCase();
 if(!['docx','pdf'].includes(ext)){toast('Choose a DOCX or PDF file.');return}
 state.type=ext;state.fileName=f.name.replace(/\.(docx|pdf)$/i,'')||'my-cv';state.original=await f.arrayBuffer();state.pdfPages=[];state.additions=[];state.docxSections=[];state.zip=null;state.xml=null;$('#sectionEditor').classList.add('hidden');$('#sectionEditor').innerHTML='';
 $('#documentHost').innerHTML='';exports();status('Loading '+f.name+'…');
 try{if(ext==='docx')await loadDocx();else await loadPdf();status(f.name+' · Click text to edit');toast('Imported. You can now edit and add sections.')}
 catch(e){console.error(e);status(e.message);toast(e.message);state.type=null;exports()}
}
async function loadDocx(){
 if(!window.JSZip||!window.docx||typeof window.docx.renderAsync!=='function')throw Error('DOCX libraries did not load. Refresh the page and try again.');
 state.zip=await JSZip.loadAsync(state.original);
 const file=state.zip.file('word/document.xml');if(!file)throw Error('Could not find Word document content.');
 state.xml=await file.async('string');
 const host=$('#documentHost');
 await window.docx.renderAsync(state.original,host,null,{className:'docx',inWrapper:true,ignoreWidth:false,ignoreHeight:false,breakPages:true,renderHeaders:true,renderFooters:true,renderFootnotes:true,renderEndnotes:true});state.pageIndex=0;updatePageLabel();
 host.querySelectorAll('.docx p').forEach(p=>{p.contentEditable='false';p.removeAttribute('data-editable')});
 buildDocxSections();
 $('#notice').textContent='DOCX: edit sections on the left and watch the original document update on the right. Match original paste mode is selected by default.';
}
async function loadPdf(){
 if(!window.pdfjsLib)throw Error('PDF reader library did not load.');
 const pdf=await pdfjsLib.getDocument({data:new Uint8Array(state.original.slice(0))}).promise,host=$('#documentHost');
 $('#notice').textContent='PDF: click text fragments in the live preview to edit. New sections are added after the original pages; check layout before export.';
 for(let n=1;n<=pdf.numPages;n++){
  const page=await pdf.getPage(n),scale=1.3,vp=page.getViewport({scale}),wrap=document.createElement('div');wrap.className='pdf-page';wrap.style.width=vp.width+'px';wrap.style.height=vp.height+'px';
  const canvas=document.createElement('canvas');canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);canvas.style.width=vp.width+'px';canvas.style.height=vp.height+'px';wrap.append(canvas);host.append(wrap);await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
  const layer=document.createElement('div');layer.className='pdf-layer';wrap.append(layer);const content=await page.getTextContent();
  for(const it of content.items){if(!it.str?.trim())continue;const t=pdfjsLib.Util.transform(vp.transform,it.transform),h=Math.hypot(t[2],t[3]),x=t[4],y=t[5]-h,w=Math.max(it.width*scale,10),el=document.createElement('textarea');
   Object.assign(el.style,{left:x+'px',top:y+'px',width:Math.max(w,12)+'px',height:Math.max(h+3,11)+'px',fontSize:Math.max(h,6)+'px',lineHeight:Math.max(h,6)+'px'});
   el.className='pdf-edit';el.value=it.str;el.dataset.original=it.str;el.dataset.page=String(n-1);el.dataset.x=String(x);el.dataset.y=String(vp.height-y-h);el.dataset.w=String(w);el.dataset.h=String(h);el.dataset.fs=String(Math.max(h,6));
   el.addEventListener('focus',()=>{el.style.color='#17221f';el.style.background='#fff'});el.addEventListener('blur',()=>{if(el.value===el.dataset.original){el.style.color='transparent';el.style.background='transparent'}});layer.append(el);
  }
  state.pdfPages.push({width:vp.width,height:vp.height});
 }
 buildPdfSections();state.pageIndex=0;updatePageLabel();
}

const knownHeadings=/^(profile|summary|professional summary|career objective|objective|about me|experience|work experience|employment history|education|academic background|projects|personal projects|technical skills|skills|core skills|certifications?|courses|training|achievements?|awards|languages|interests|references|volunteer experience|internships?)$/i;
function paragraphText(p){return [...p.getElementsByTagNameNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main','t')].map(t=>t.textContent).join('');}
function looksLikeHeading(p,text){
 const style=p.getElementsByTagNameNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main','pStyle')[0]?.getAttributeNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main','val')||'';
 const outline=p.getElementsByTagNameNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main','outlineLvl').length>0;
 const bold=p.getElementsByTagNameNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main','b').length>0;
 const clean=text.trim();
 return !!clean&&(knownHeadings.test(clean)||outline||/heading|title/i.test(style)||(clean.length<48&&clean===clean.toUpperCase()&&/[A-Z]/.test(clean))||(clean.length<42&&bold&&p.getElementsByTagNameNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main','t').length===1));
}
function buildDocxSections(){
 const doc=new DOMParser().parseFromString(state.xml,'application/xml'),ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const body=doc.getElementsByTagNameNS(ns,'body')[0],paras=[...(body?.getElementsByTagNameNS(ns,'p')||[])];
 let current=null;
 paras.forEach((p,index)=>{
  const text=paragraphText(p);
  if(looksLikeHeading(p,text)){current={kind:'docx',heading:text.trim(),headingIndex:index,items:[]};state.docxSections.push(current)}
  else {if(!current){current={kind:'docx',heading:'General information',headingIndex:null,items:[]};state.docxSections.push(current)}if(text.trim()||current.items.length)current.items.push({index,text})}
 });
 renderSectionEditor();
}
function buildPdfSections(){
 const edits=[...document.querySelectorAll('.pdf-edit')];let current=null;
 edits.forEach(el=>{
  const value=el.value.trim();if(!value)return;
  const heading=knownHeadings.test(value)||((value.length<42&&value===value.toUpperCase()&&/[A-Z]/.test(value)));
  if(heading){current={kind:'pdf',heading:value,headingEl:el,items:[]};state.docxSections.push(current)}
  else {if(!current){current={kind:'pdf',heading:'General information',items:[]};state.docxSections.push(current)}current.items.push(el)}
 });
 renderSectionEditor();
}
function renderSectionEditor(){
 const root=$('#sectionEditor');root.innerHTML='';root.classList.remove('hidden');
 if(!state.docxSections.length){root.innerHTML='<div class="section-empty">No clear section headings were detected. You can still add sections using the toolbar.</div>';return}
 state.docxSections.forEach((section,si)=>{
  const card=document.createElement('section');card.className='section-card';
  const head=document.createElement('div');head.className='section-card-head';
  const label=document.createElement('strong');label.textContent=section.heading||'Untitled section';
  const count=document.createElement('small');count.textContent=section.kind==='pdf'?'PDF':'DOCX';
  head.append(label,count);card.append(head);
  if(section.kind==='docx'){
   if(section.headingIndex!==null){
    const h=document.createElement('input');h.className='section-heading-edit';h.value=section.heading;h.setAttribute('aria-label','Section heading');h.addEventListener('input',()=>{section.heading=h.value;label.textContent=h.value;if(section.headingEl)section.headingEl.value=h.value;scheduleLivePreview()});h.addEventListener('paste',e=>handleSmartPaste(e,h));card.append(h);
   }
   const content=document.createElement('textarea');content.className='section-content-edit';content.value=section.items.map(x=>x.text).join('\n');content.placeholder='Add section content, one paragraph per line…';content.setAttribute('aria-label',section.heading+' content');
   content.addEventListener('input',()=>{section.editedLines=content.value.split(/\r?\n/);scheduleLivePreview()});content.addEventListener('paste',e=>handleSmartPaste(e,content));card.append(content);
  }else{
   if(section.heading){const h=document.createElement('input');h.className='section-heading-edit';h.value=section.heading;h.addEventListener('input',()=>{section.heading=h.value;label.textContent=h.value;if(section.headingEl)section.headingEl.value=h.value});card.append(h)}
   section.items.forEach((el,i)=>{const line=document.createElement('textarea');line.className='section-content-edit pdf-section-line';line.rows=1;line.value=el.value;line.setAttribute('aria-label','Text line '+(i+1));line.addEventListener('input',()=>{el.value=line.value});card.append(line)});
  }
  root.append(card);
 });
}
function handleSmartPaste(event,field){
 const mode=state.pasteMode;event.preventDefault();const data=event.clipboardData;let value=data.getData('text/plain');
 if(mode==='match')value=value.replace(/[\t ]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
 if(mode==='plain')value=value.replace(/\r/g,'').replace(/[\u200B-\u200D\uFEFF]/g,'');
 if(mode==='keep'){const html=data.getData('text/html');if(html){const parsed=new DOMParser().parseFromString(html,'text/html');value=parsed.body.innerText||value;value=value.replace(/\n{3,}/g,'\n\n')}}
 const start=field.selectionStart??field.value.length,end=field.selectionEnd??field.value.length;field.setRangeText(value,start,end,'end');field.dispatchEvent(new Event('input',{bubbles:true}));
}
function setParagraphText(p,value,doc){
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',texts=[...p.getElementsByTagNameNS(ns,'t')];
 if(!texts.length){if(!value)return;const run=doc.createElementNS(ns,'w:r'),t=doc.createElementNS(ns,'w:t');t.textContent=value;t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');run.append(t);p.append(run);return}
 const old=texts.map(t=>t.textContent),total=old.reduce((n,s)=>n+s.length,0);let cursor=0;
 texts.forEach((t,i)=>{let take;if(i===texts.length-1)take=value.slice(cursor);else{take=value.slice(cursor,cursor+old[i].length);cursor+=old[i].length}t.textContent=take;t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve')});
 if(value.length>total){texts[texts.length-1].textContent+=value.slice(total)}
}

function scheduleLivePreview(){if(state.type!=='docx')return;clearTimeout(previewTimer);previewTimer=setTimeout(renderLiveDocxPreview,220)}
function buildEditedXml(){
 const doc=new DOMParser().parseFromString(state.xml,'application/xml'),ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',body=doc.getElementsByTagNameNS(ns,'body')[0],paras=[...(body?.getElementsByTagNameNS(ns,'p')||[])];
 state.docxSections.forEach(section=>{if(section.headingIndex!==null){const hp=paras[section.headingIndex];if(hp)setParagraphText(hp,section.heading,doc)}if(section.editedLines){const lines=section.editedLines;section.items.forEach((item,i)=>{const p=paras[item.index];if(p)setParagraphText(p,lines[i]??'',doc)});if(lines.length>section.items.length&&section.items.length){const template=paras[section.items[section.items.length-1].index];let anchor=template;for(let i=section.items.length;i<lines.length;i++){const clone=template.cloneNode(true);setParagraphText(clone,lines[i],doc);anchor.parentNode.insertBefore(clone,anchor.nextSibling);anchor=clone}}}});
 if(!body)throw Error('Could not locate the Word document body.');const sectPr=[...body.children].find(n=>n.localName==='sectPr');
 state.additions.forEach(item=>{const p=doc.createElementNS(ns,'w:p'),r=doc.createElementNS(ns,'w:r'),rp=doc.createElementNS(ns,'w:rPr'),t=doc.createElementNS(ns,'w:t');if(item.kind==='section')rp.append(doc.createElementNS(ns,'w:b'));if(item.kind==='section')r.append(rp);t.textContent=item.title;t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');r.append(t);p.append(r);if(sectPr)body.insertBefore(p,sectPr);else body.append(p);(item.body||'').split(/\r?\n/).filter(Boolean).forEach(line=>{const bp=doc.createElementNS(ns,'w:p'),br=doc.createElementNS(ns,'w:r'),bt=doc.createElementNS(ns,'w:t');bt.textContent=line;bt.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');br.append(bt);bp.append(br);if(sectPr)body.insertBefore(bp,sectPr);else body.append(bp)})});
 return new XMLSerializer().serializeToString(doc);
}
function capturePreviewPosition(){
 const pane=$('.preview-pane'),outer=$('.document-scroll');
 const snapshot={paneTop:pane?.scrollTop||0,outerTop:outer?.scrollTop||0,pageIndex:state.pageIndex,relativeTop:0};
 const pages=previewPages();
 if(pane&&pages.length){
  const pr=pane.getBoundingClientRect();
  let index=pages.findIndex(p=>p.getBoundingClientRect().bottom>pr.top+2);
  if(index<0)index=Math.max(0,pages.length-1);
  snapshot.pageIndex=index;
  snapshot.relativeTop=pages[index].getBoundingClientRect().top-pr.top;
 }
 return snapshot;
}
function restorePreviewPosition(snapshot){
 const pane=$('.preview-pane'),outer=$('.document-scroll'),pages=previewPages();
 if(pane)pane.scrollTop=snapshot.paneTop;
 if(outer)outer.scrollTop=snapshot.outerTop;
 if(pane&&pages.length){
  const page=pages[Math.min(snapshot.pageIndex,pages.length-1)];
  if(page){
   const pr=pane.getBoundingClientRect(),actual=page.getBoundingClientRect().top-pr.top;
   pane.scrollTop+=actual-snapshot.relativeTop;
  }
 }
 state.pageIndex=Math.min(snapshot.pageIndex,Math.max(0,pages.length-1));
 updatePageLabel();
}
async function renderLiveDocxPreview(){
 const scrollSnapshot=capturePreviewPosition();
 try{
  const zip=await JSZip.loadAsync(state.original),xml=buildEditedXml();
  zip.file('word/document.xml',xml);
  const bytes=await zip.generateAsync({type:'arraybuffer'});
  const host=$('#documentHost');
  host.innerHTML='';
  await window.docx.renderAsync(bytes,host,null,{className:'docx',inWrapper:true,ignoreWidth:false,ignoreHeight:false,breakPages:true,renderHeaders:true,renderFooters:true,renderFootnotes:true,renderEndnotes:true});
  renderAdditions();
  requestAnimationFrame(()=>requestAnimationFrame(()=>restorePreviewPosition(scrollSnapshot)));
 }catch(err){console.warn('Live preview refresh failed',err)}
}
function addBlock(kind){
 if(!state.type)return;
 let title='',body='';
 if(kind==='section'){
  title=prompt('Section heading (for example, Projects or Certifications):');if(!title||!title.trim())return;
  body=prompt('Optional introduction or description for this section:')||'';
 }else{
  const section=prompt('Which section does this entry belong to? (for example, Projects)');if(section===null)return;
  title=prompt('Entry title (for example, EditMyCV — CV editor):');if(!title||!title.trim())return;
  body=prompt('Entry details, responsibilities, technologies or dates:')||'';
  if(!state.additions.some(item=>item.kind==='section'&&item.title.toLowerCase()===section.trim().toLowerCase()))state.additions.push({kind:'section',title:section.trim(),body:'',id:crypto.randomUUID()});
 }
 state.additions.push({kind,title:title.trim(),body,id:crypto.randomUUID()});
 renderAdditions();scheduleLivePreview();
 status(state.fileName+' · '+state.additions.length+' added item(s)');
}
function renderAdditions(){
 let box=$('#addedContent');if(!box){box=document.createElement('section');box.id='addedContent';box.className='added-content';$('#documentHost').append(box)}
 box.innerHTML='';
 if(!state.additions.length){box.remove();return}
 const heading=document.createElement('div');heading.className='added-page-label';heading.textContent=state.type==='pdf'?'ADDED CONTENT · EXPORTS ON A NEW PAGE':'ADDED CONTENT';box.append(heading);
 state.additions.forEach((item,index)=>{
  const card=document.createElement('article');card.className='added-card';
  const type=document.createElement('div');type.className='added-kind';type.textContent=item.kind==='section'?'SECTION':'ENTRY';
  const title=document.createElement('input');title.className='added-title';title.value=item.title;title.setAttribute('aria-label','Heading');
  const body=document.createElement('textarea');body.className='added-body';body.value=item.body;body.placeholder='Add details here…';body.setAttribute('aria-label','Details');
  const remove=document.createElement('button');remove.className='added-remove';remove.type='button';remove.textContent='Remove';remove.addEventListener('click',()=>{state.additions.splice(index,1);renderAdditions()});
  title.addEventListener('input',()=>item.title=title.value);body.addEventListener('input',()=>item.body=body.value);
  card.append(type,title,body,remove);box.append(card);
 });
}
$('#addSection').addEventListener('click',()=>addBlock('section'));
$('#addEntry').addEventListener('click',()=>addBlock('entry'));
function appendXmlParagraph(doc,body,text,bold=false){
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',p=doc.createElementNS(ns,'w:p'),r=doc.createElementNS(ns,'w:r'),t=doc.createElementNS(ns,'w:t');
 if(bold){const rp=doc.createElementNS(ns,'w:rPr');rp.append(doc.createElementNS(ns,'w:b'));r.append(rp)}
 t.textContent=text;t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');r.append(t);p.append(r);body.append(p);
}
$('#downloadDocx').addEventListener('click',async()=>{
 try{
  const xml=buildEditedXml();state.zip.file('word/document.xml',xml);
  const blob=await state.zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  download(blob,state.fileName+'-edited.docx');toast('DOCX exported. Review the new sections in Word.');
 }catch(e){console.error(e);toast('DOCX export failed: '+e.message)}
});
$('#downloadPdf').addEventListener('click',async()=>{
 try{
  if(state.type!=='pdf')return;if(!window.PDFLib)throw Error('PDF export library did not load.');
  const doc=await PDFLib.PDFDocument.load(state.original.slice(0)),font=await doc.embedFont(PDFLib.StandardFonts.Helvetica),pages=doc.getPages();
  [...document.querySelectorAll('.pdf-edit')].forEach(el=>{if(el.value===el.dataset.original)return;const i=Number(el.dataset.page),p=pages[i],pd=state.pdfPages[i];if(!p)return;const sx=p.getWidth()/pd.width,sy=p.getHeight()/pd.height,x=Number(el.dataset.x)*sx,y=Number(el.dataset.y)*sy,w=Number(el.dataset.w)*sx,h=Number(el.dataset.h)*sy,fs=Number(el.dataset.fs)*sy;
   p.drawRectangle({x,y,width:Math.max(w,12),height:Math.max(h+2,10),color:PDFLib.rgb(1,1,1)});
   p.drawText(el.value.replace(/\n/g,' '),{x,y:y+1,font,size:Math.max(5,Math.min(fs,28)),color:PDFLib.rgb(.08,.1,.09),maxWidth:Math.max(w+40,35)});
  });
  if(state.additions.length){
   const base=pages[0],margin=48,size=12,line=17;let target=doc.addPage([base.getWidth(),base.getHeight()]),y=target.getHeight()-margin;
   for(const item of state.additions){
    if(y<margin+line*2){target=doc.addPage([base.getWidth(),base.getHeight()]);y=target.getHeight()-margin;}
    target.drawText(item.title,{x:margin,y,size:item.kind==='section'?16:13,font, color:PDFLib.rgb(.10,.22,.17),maxWidth:target.getWidth()-margin*2});y-=line+3;
    const paragraphs=(item.body||'').split(/\r?\n/);
    for(const para of paragraphs){const words=para.split(/\s+/);let row='';for(const word of words){const test=row?row+' '+word:word;if(font.widthOfTextAtSize(test,size)>target.getWidth()-margin*2){target.drawText(row,{x:margin,y,size,font,color:PDFLib.rgb(.15,.17,.16)});y-=line;row=word}else row=test}if(row){target.drawText(row,{x:margin,y,size,font,color:PDFLib.rgb(.15,.17,.16)});y-=line}}
    y-=10;
   }
  }
  download(new Blob([await doc.save()],{type:'application/pdf'}),state.fileName+'-edited.pdf');toast('PDF exported with added content on a new page. Review layout before sending.');
 }catch(e){console.error(e);toast('PDF export failed: '+e.message)}
});
$('#year').textContent=new Date().getFullYear();if(window.matchMedia&&window.matchMedia('(max-width:650px)').matches)setMobileView('editor');
})();