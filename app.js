"use strict";
const $=id=>document.getElementById(id);
const titles=Array.from(document.querySelectorAll('ol li'),n=>n.textContent);
const online=delivery.enabled && location.protocol==='https:' && delivery.courts.length && delivery.notice;
let page=-1, values={}, count=0, groups=[], busy=false, key, locked=false;
const questions={
 police_investigated:"Have police investigated this incident?",
 previous_information:"Have you previously sworn an Information or filed a statement of allegation about this matter?",
 previous_refusal:"Has another Justice of the Peace refused to issue process for this offence?",
 new_evidence:"Do you have new evidence about this offence?"
};
if(online){
 $('privacy').textContent=delivery.notice;
 $('status').textContent='Independent guide · Optional electronic delivery';
}
$('menu').onclick=()=>{
 $('links').hidden=!$('links').hidden;
 $('menu').setAttribute('aria-expanded',String(!$('links').hidden));
};
$('accept').checked=false;
$('accept').onchange=()=>$('start').disabled=!$('accept').checked;
$('start').onclick=()=>{if($('accept').checked)show(0)};
$('back').onclick=()=>show(page-1);
$('clear').onclick=()=>{if(!busy && confirm('Clear all entries and return to the terms? Downloaded files will remain on your device.'))location.reload()};
$('next').onclick=()=>{if(validate())show(page+1)};
function node(tag,parent,text,cls){
 const n=document.createElement(tag); if(text)n.textContent=text;if(cls)n.className=cls;
 parent.append(n);return n;
}
function btn(parent,text,fn,cls){
 const b=node('button',parent,text,cls);b.onclick=fn;return b;
}
const panel=$('fields');
function edit(id,val){values[id]=val;key=null;$('message').textContent=''}
function field(parent,id,label,wide=false,lines=0,required=false){
 const l=node('label',parent,label+(required?' *':''),wide?'wide':'');
 const n=node(lines?'textarea':'input',l);
 n.id=id;n.autocomplete='off';n.spellcheck=false;n.required=required;
 if(lines)n.rows=lines;
 n.value=values[id]||'';
 n.oninput=()=>edit(id,n.value);
 groups[page].push([id,label]);
}
function grid(title){
 if(title)node('h2',panel,title);
 return node('div',panel,'','grid');
}
function people(){
 node('p',panel,'* Required to continue. Enter dates as YYYY-MM-DD. Leave unknown details blank and check with the court.');
 for(const who of ['informant','accused']){
  const g=grid(who==='informant'?'Your details (informant)':'Accused person');
  for(const [k,l] of Object.entries({name:who==='informant'?'Your full name':'Name(s) of accused',dob:'Date of birth',phone:'Telephone',address:'Street address',city:'City or town',postal:'Postal code'})){
   field(g,who+'_'+k,l,['name','address'].includes(k),0,k==='name');
  }
  if(who==='accused')field(g,'relationship','Relationship to you or the victim',true);
 }
}
function offence(){
 node('p',panel,'* Required to continue. Describe what you saw or heard and when and where it happened.');
 const g=grid();
 field(g,'offence_date','Date or date range',false,0,true);
 field(g,'offence_location','Location',false,0,true);
 field(g,'offences_alleged','Offence(s) alleged',true,0,true);
 field(g,'statement','Your statement',true,10,true);
 node('p',panel,'Your statement continues onto page 3 as needed. You’ll be warned if it exceeds the available space.');
}
function witnesses(){
 node('p',panel,'Add up to nine witnesses whose evidence you intend to rely on. If there are none, continue to the next step.');
 for(let i=1;i<=count;i++){
  const g=grid('Witness '+i+' (* name required)');
  for(const [k,l] of Object.entries({name:'Full name',phone:'Telephone',address:'Address'}))field(g,'witness_'+i+'_'+k,l,k==='address',0,k==='name');
  btn(panel,'Remove witness '+i,()=>{
   if(!confirm('Remove this witness?'))return;
   for(let j=i;j<=count;j++)for(const k of ['name','phone','address'])edit('witness_'+j+'_'+k,values['witness_'+(j+1)+'_'+k]||'');
   count--;show(2);
  },'link');
 }
 if(count<9)btn(panel,'+ Add witness',()=>{count++;show(2);$('witness_'+count+'_name').focus()});
}
function historyFields(){
 node('p',panel,'* Answer each question to continue.');
 for(const [id,title] of Object.entries(questions)){
  const f=node('fieldset',panel);node('legend',f,title+' *');
  groups[page].push([id,title]);
  const c=node('div',f,'','choice');
  for(const v of ['Yes','No']){
   const l=node('label',c),r=node('input',l);l.append(v);
   r.type='radio';r.name=id;r.id=id+v;r.checked=values[id]===v;
   r.onchange=()=>{
    edit(id,v);
    if(v==='No')for(const k of extras(id))delete values[k];
    show(3,true);$(id+v).focus();
   };
  }
  if(values[id]==='Yes'){
   const g=node('div',f,'','grid');
   if(id==='police_investigated')field(g,'occurrence_number','Incident or occurrence number, if known',true);
   else if(id==='new_evidence')field(g,'evidence','New evidence details',true,5,true);
   else {field(g,id+'_when','When?',false,0,true);field(g,id+'_where','Where?',false,0,true)}
  }
 }
}
function extras(id){return id==='police_investigated'?['occurrence_number']:id==='new_evidence'?['evidence']:[id+'_when',id+'_where']}
function validate(){
 for(const [id,label] of groups[page]){
  const n=$(id)||$(id+'Yes');
  if((n.required||questions[id])&&!values[id]?.trim()){
   $('message').textContent='Please complete “'+label+'”.';n.focus();n.setAttribute('aria-invalid','true');return false;
  }
  n.removeAttribute('aria-invalid');
 }
 return true;
}
function show(i,stay=false){
 if(busy)return;
 page=i;panel.replaceChildren();$('message').textContent='';
 $('welcome').hidden=i>=0;$('wizard').hidden=i<0;
 if(i<0){$('accept').checked=false;$('start').disabled=true;window.scrollTo(0,0);return}
 $('progress').value=i+1;$('heading').textContent=titles[i];
 $('step').textContent='Step '+(i+1)+' of 5 · '+(online?'Optional delivery':'Draft only');
 $('next').hidden=i===4;groups[i]=[];
 [people,offence,witnesses,historyFields,review][i]();
 if(!stay){$('heading').focus({preventScroll:true});window.scrollTo(0,0)}
}
function review(){
 node('h2',panel,'Check your answers');
 node('p',panel,'Open each section to review your entries. Confirm missing information with the court.');
 for(let i=0;i<4;i++){
  const d=node('details',panel);
  node('summary',d,titles[i]+(i===2?' ('+count+')':''));
  const dl=node('dl',d);
  for(const [id,label] of groups[i]){
   node('dt',dl,id.startsWith('witness_')?'Witness '+id.split('_')[1]+' · '+label:label);
   node('dd',dl,values[id]?.trim()||'Not entered');
  }
  btn(d,'Edit '+titles[i].toLowerCase(),()=>show(i),'link');
 }
 node('h2',panel,'Download your draft');
 node('p',panel,'This is an unsigned copy based on CAO-507.1 (May 2015). Read page 1, check every page and ask the court how to sign and date pages 1 and 4. Leave court sections blank.','lead');
 btn(panel,'Download PDF',()=>run(async()=>{
  const url=URL.createObjectURL(await makePDF());
  const a=document.createElement('a');a.href=url;a.download='Private-Information-Draft.pdf';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  return 'Download requested. Downloading does not file your application.';
 }));
 node('h2',panel,'Filing instructions');
 node('p',panel,'Ontario lists email, mail or courier, and in-person delivery. Verify the current form, destination and signing requirements before sending anything.');
 const a=node('a',panel,'Read Ontario’s private prosecution instructions ↗');
 a.href='https://www.ontario.ca/page/private-prosecutions';a.target='_blank';a.rel='noopener';
 if(online && !locked)sendControls();
}
async function run(fn){
 if(busy)return;busy=true;$('wizard').inert=true;
 try{$('message').textContent=await fn()}catch(e){$('message').textContent=e.userMessage||'Unable to prepare the PDF. Check your entries and try again.'}
 finally{busy=false;$('wizard').inert=false;$('message').scrollIntoView({block:'nearest'})}
}
function sendControls(){
 node('h2',panel,'Optional delivery of unsigned PDF');
 node('p',panel,delivery.notice);
 const label=node('label',panel,'Court'),s=node('select',label);
 s.add(new Option('Select a court…',''));
 for(const c of delivery.courts)s.add(new Option(c.name,c.code));
 const l=node('label',panel,'','agree'),agree=node('input',l);agree.type='checkbox';
 l.append('I reviewed the PDF and consent to sending it to the selected court.');
 s.onchange=()=>{agree.checked=false;key=null};
 const send=btn(panel,'Send unsigned PDF',()=>run(async()=>{
  if(!s.value||!agree.checked)return 'Select a court and confirm consent.';
  const pdf=await makePDF();
  if(!confirm('Send the unsigned PDF to '+s.selectedOptions[0].text+' now?'))return 'Cancelled. Nothing was sent.';
  key ||= crypto.randomUUID();locked=true;send.disabled=true;
  try{return 'Delivery receipt '+await transmit(pdf,s.value,key)+'. This does not confirm filing or acceptance.'}
  catch{return 'Delivery unconfirmed. Contact the receiving office before trying again.'}
 }));
}
function issue(msg){throw {userMessage:msg}}
async function makePDF(){
 const doc=await PDFLib.PDFDocument.load(template),pages=doc.getPages();
 const font=await doc.embedFont(PDFLib.StandardFonts.Helvetica);
 let label;
 function width(t,size){
  try{return font.widthOfTextAtSize(t,size)}
  catch{issue('The PDF font cannot display a character in '+label+'. Use the supplied form if needed.')}
 }
 function write(id,t){
  const [p,x,y,w]=boxes[id];
  const size=Math.min(10,10*(w-5)/Math.max(1,width(t,10)));
  if(size<7)issue(label+' is too long for its PDF field. Edit it before downloading.');
  pages[p].drawText(t,{font,size,x:x+2,y:792-y-11});
 }
 function wrap(t,slots){
  let index=0;
  function room(){
   if(index>=slots.length)issue(label+' exceeds the PDF space. Keep a separate copy of any extra text and consult the court about additional pages.');
   return slots[index];
  }
  for(let line of t.split('\n')){
   do{
    const [p,x,y,w]=room();let n=0;
    while(n<line.length && width(line.slice(0,n+1),10)<=w)n++;
    if(n<line.length && line.lastIndexOf(' ',n)>0)n=line.lastIndexOf(' ',n);
    if(n===0 && line)issue('Check the text in '+label);
    pages[p].drawText(line.slice(0,n),{font,size:10,x,y:792-y});
    index++;line=line.slice(n).trimStart();
   }while(line);
  }
 }
 const rows=(n,p,x,y,h,w)=>Array.from({length:n},(_,i)=>[p,x,y+i*h,w]);
 for(const [id,l] of groups.slice(0,4).flat()){
  label=l;
  const t=values[id]?.trim().normalize().replace(/\t/g,' ');
  if(!t)continue;
  if(questions[id]){
   const [,x,y]=boxes[id+'_'+t.toLowerCase()];
   pages[3].drawText('X',{font,size:10,x:x+1,y:792-y-9});
  }else if(id==='statement')wrap(t,[...rows(9,1,125,511,15,405),...rows(26,2,58,62,25,493)]);
  else if(id==='evidence')wrap(t,rows(8,3,173,553,22,373));
  else write(id,t);
 }
 doc.setTitle('Private Information – unsigned draft');
 return new Blob([await doc.save()],{type:'application/pdf'});
}
