(() => {
'use strict';
const $=s=>document.querySelector(s), state={type:null,original:null,zip:null,xml:null,fileName:'my-cv',pdfPages:[]};
let timer;
function toast(s){const e=$('#toast');e.textContent=s;e.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>e.classList.remove('show'),2800)}
function status(s){$('#fileStatus').textContent=s}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}
function open(){ $('#editorModal').classList.remove('hidden');document.body.style.overflow='hidden'}
function close(){ $('#editorModal').classList.add('hidden');document.body.style.overflow=''}
['#topStart','#heroCreate','#bottomStart'].forEach(s=>$(s).addEventListener('click',open));
$('#heroUpload').addEventListener('click',()=>{open();setTimeout(()=>$('#cvFile').click(),100)});
$('#welcomeUpload').addEventListener('click',()=>$('#cvFile').click());
$('#closeEditor').addEventListener('click',close);
$('#editorModal').addEventListener('click',e=>{if(e.target===$('#editorModal'))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
function exports(){ $('#downloadDocx').disabled=state.type!=='docx';$('#downloadPdf').disabled!==false;$('#downloadPdf').disabled=state.type!=='pdf'}
$('#cvFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;await load(f)});
async function load(f){
 const ext=f.name.split('.').pop().toLowerCase();state.type=ext;state.fileName=f.name.replace(/\.(docx|pdf)$/i,'')||'my-cv';state.original=await f.arrayBuffer();state.pdfPages=[];$('#documentHost').innerHTML='';exports();status('Loading '+f.name+'…');
 try{if(ext==='docx')await loadDocx();else if(ext==='pdf')await loadPdf();else throw Error('Choose a DOCX or PDF file.');status(f.name+' · Click text to edit');toast('Imported. You can now edit text in the preview.')}
 catch(e){console.error(e);status(e.message);toast(e.message);state.type=null;exports()}
}
async function loadDocx(){
 if(!window.JSZip||!window.docx?.renderAsync)throw Error('DOCX libraries did not load. Check your connection.');
 state.zip=await JSZip.loadAsync(state.original);const file=state.zip.file('word/document.xml');if(!file)throw Error('Could not find Word document content.');
 state.xml=await file.async('string');const host=$('#documentHost');
 await docx.renderAsync(state.original,host,null,{className:'docx',inWrapper:true,ignoreWidth:false,ignoreHeight:false,breakPages:true,renderHeaders:true,renderFooters:true,renderFootnotes:true,renderEndnotes:true});
 host.querySelectorAll('.docx p').forEach(p=>{p.contentEditable='true';p.spellcheck=true;p.dataset.editable='1'});
 $('#notice').textContent='DOCX: click a paragraph to edit. The original document structure, tables, bullets and paragraph styles are retained. Editing a paragraph with mixed inline formatting may simplify its run formatting on export.';
}
async function loadPdf(){
 if(!window.pdfjsLib)throw Error('PDF reader library did not load.');
 const pdf=await pdfjsLib.getDocument({data:new Uint8Array(state.original.slice(0))}).promise,host=$('#documentHost');
 $('#notice').textContent='PDF: click a text fragment to edit it. Original page artwork is retained underneath. Best results with text-based PDFs and plain backgrounds.';
 for(let n=1;n<=pdf.numPages;n++){
  const page=await pdf.getPage(n),scale=1.3,vp=page.getViewport({scale}),wrap=document.createElement('div');wrap.className='pdf-page';wrap.style.width=vp.width+'px';wrap.style.height=vp.height+'px';
  const canvas=document.createElement('canvas');canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);canvas.style.width=vp.width+'px';canvas.style.height=vp.height+'px';wrap.append(canvas);host.append(wrap);await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
  const layer=document.createElement('div');layer.className='pdf-layer';wrap.append(layer);const content=await page.getTextContent();
  for(const it of content.items){if(!it.str?.trim())continue;const t=pdfjsLib.Util.transform(vp.transform,it.transform),h=Math.hypot(t[2],t[3]),x=t[4],y=t[5]-h,w=Math.max(it.width*scale,10),el=document.createElement('textarea');
   Object.assign(el.style,{left:x+'px',top:y+'px',width:Math.max(w,12)+'px',height:Math.max(h+3,11)+'px',fontSize:Math.max(h,6)+'px',lineHeight:Math.max(h,6)+'px'});
   el.className='pdf-edit';el.value=it.str;el.dataset.original=it.str;el.dataset.page=String(n-1);el.dataset.x=String(x);el.dataset.y=String(vp.height-y-h);el.dataset.w=String(w);el.dataset.h=String(h);el.dataset.fs=String(Math.max(h,6));el.addEventListener('focus',()=>{el.style.color='#17221f';el.style.background='#fff'});el.addEventListener('blur',()=>{if(el.value===el.dataset.original){el.style.color='transparent';el.style.background='transparent'}});layer.append(el);
  }
  state.pdfPages.push({width:vp.width,height:vp.height});
 }
}
$('#downloadDocx').addEventListener('click',async()=>{
 try{
  const doc=new DOMParser().parseFromString(state.xml,'application/xml'),ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',paras=[...doc.getElementsByTagNameNS(ns,'p')],edited=[...$('#documentHost').querySelectorAll('[data-editable="1"]')];
  edited.forEach((p,i)=>{const target=paras[i];if(!target)return;const runs=[...target.getElementsByTagNameNS(ns,'t')],value=p.innerText.replace(/\r?\n/g,' ');if(runs.length){runs[0].textContent=value;runs[0].setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');runs.slice(1).forEach(r=>r.textContent='')}else if(value){const run=doc.createElementNS(ns,'w:r'),t=doc.createElementNS(ns,'w:t');t.textContent=value;run.append(t);target.append(run)}});
  state.zip.file('word/document.xml',new XMLSerializer().serializeToString(doc));const blob=await state.zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});download(blob,state.fileName+'-edited.docx');toast('DOCX exported. Review it in Word before sending.');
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
  download(new Blob([await doc.save()],{type:'application/pdf'}),state.fileName+'-edited.pdf');toast('PDF exported. Please review text placement and font matching.');
 }catch(e){console.error(e);toast('PDF export failed: '+e.message)}
});
$('#year').textContent=new Date().getFullYear();
})();