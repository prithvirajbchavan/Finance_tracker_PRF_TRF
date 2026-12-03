/* Finance Request Tracker - server. Paste into Apps Script (Code.gs), run setup() once. */
const TZ='Asia/Kolkata',META=['no','date','month','fy','by','locAcr'];
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
// ---- EDIT DROPDOWN OPTIONS HERE ----
const PS='New,In Review,Approved,Rejected,On Hold',BQ='Pending,Received,Not Required',PR='Pending,Received',PAY='Pending,Processed,Paid',SUB='Pending,Submitted,Not Applicable',INV='Pending,Received,Not Applicable',MODE='Flight,Train,Bus,Road,Other';
// spec: key|Label|type(t,e,n,d,s,ta,cb)|required(1/0)|options|showIf(key=v1,v2)
const P=s=>s.map(x=>{const a=x.split('|');return{k:a[0],l:a[1],t:a[2]||'t',r:a[3]=='1',o:a[4]?a[4].split(','):null,i:a[5]||''}});
const WHO=['rName|Requestor Name|t|1','rDesig|Requestor Designation|t|1','rEmail|Email ID|e|1','loc|Location|t|1','project|Project|t|1'];
const FUND=['fund1|Fund Code - 1|t|1','arc1|Arc Code - 1|t|1','al1|Allocation % - 1|n|1','fund2|Fund Code - 2|t|0','arc2|Arc Code - 2|t|0','al2|Allocation % - 2|n|0'];
const APPR=['aName|Approver Name|t|1','aDesig|Approver Designation|t|1','aEmail|Approver Email ID|e|1'];
const APR=['apD|Approval Decision|s|1|Pending,Approved,Rejected,Need Clarification','apC|Approver Comments|ta|0','apDt|Approval Date|d|0'];
const SOLE='ptype=Sole Source';
const CFG={
prf:{pre:'PRF',apr:P(APR),
req:P([...WHO,'vc|Vendor or Consultant|s|1|Vendor,Consultant','purpose|Purpose of Request|ta|1',...FUND,
'd1|Description/Particulars - 1|t|1','q1|Quantity - 1|n|1','d2|Description/Particulars - 2|t|0','q2|Quantity - 2|n|0','d3|Description/Particulars - 3|t|0','q3|Quantity - 3|n|0',
'budget|Maximum budget available (INR)|n|1','ptype|Procurement Type|s|1|Regular,Sole Source',
's1|Q1. Unique design/performance specifications not available elsewhere|cb|0||'+SOLE,'s2|Q2. Sole provider of an OEM product/service|cb|0||'+SOLE,'s3|Q3. Upgrade available only from manufacturer/dealer|cb|0||'+SOLE,'s4|Q4. Business reasons (on-site date, standardization)|cb|0||'+SOLE,'s5|Q5. Others|cb|0||'+SOLE,
'sj|Justification for Single/Sole Source|ta|1||'+SOLE,'recV|Recommended Vendor (optional)|t|0','recP|Vendor Contact Number (optional)|t|0','recE|Vendor Email ID (optional)|e|0',
'delLoc|Delivery Location|t|1','delBy|Expected Delivery Time|d|1',...APPR]),
adm:P(['vendor|Vendor Name|t|1','value|Procurement/Service Value (INR)|n|1','assigned|Assigned to|t|1','recv|PRF Received Date|d|1','status|PRF Status|s|1|'+PS,'pm|Status Update by PM|t|0',
'b1|Bid Analysis - 1st Quotation Status|s|1|'+BQ,'b2|Bid Analysis - 2nd Quotation Status|s|1|'+BQ,'b3|Bid Analysis - 3rd Quotation Status|s|1|'+BQ,'bid|Bid Analysis Status|s|1|Pending,Completed,Not Applicable','bidD|Bid Analysis Date|d|1',
'po|PO / Order / Contract Status|s|1|Pending,Released,Cancelled','poD|PO / Order / Contract Released Date|d|1','ack|PO Acknowledgement Status|s|1|'+PR,'ackD|PO Acknowledgement Received Date|d|1',
'del|Delivery Status|s|1|Pending,In Progress,Completed','inv|Invoice Status|s|1|'+PR,'invD|Invoice Date|d|1','invN|Invoice Number|t|1','pay|Payment Status|s|1|'+PAY,'rem|Admin Remarks|ta|0'])},
trf:{pre:'TRF',apr:P(APR),
req:P([...WHO,'purpose|Purpose Of Trip|ta|1',...FUND,'jt|Journey Type|s|1|One way,Round trip,Multi-city',
'm1|Travel Mode Onwards - 1|s|1|'+MODE,'td1|Travel Date - 1|d|1','dep1|Departure - 1|t|1','arr1|Arrival - 1|t|1','pt1|Preferred Departure Time - 1|t|0',
'm2|Travel Mode Onwards - 2|s|1|'+MODE+'|jt=Multi-city','td2|Travel Date - 2|d|1||jt=Multi-city','dep2|Departure - 2|t|1||jt=Multi-city','arr2|Arrival - 2|t|1||jt=Multi-city','pt2|Preferred Departure Time - 2|t|0||jt=Multi-city',
'mr|Travel Mode for Return|s|1|'+MODE+'|jt=Round trip','tdr|Return Travel Date|d|1||jt=Round trip','depr|Departure for Return|t|1||jt=Round trip','arrr|Arrival for Return|t|1||jt=Round trip','ptr|Preferred Departure Time for Return|t|0||jt=Round trip',
'h1|Hotel Suggested for Location 1|t|0','hl1|Hotel Location 1|t|0','hc1|Tentative Per Night Stay Charges (info)|n|0','ci1|Check-in Date for Location 1|d|0','co1|Check-out Date for Location 1|d|0',
'h2|Hotel Suggested for Location 2|t|0','hl2|Hotel Location 2|t|0','ci2|Check-in Date for Location 2|d|0','co2|Check-out Date for Location 2|d|0',
'cm|Additional Comments|ta|0','budget|Budget Available for Travel and Accommodation|n|1',...APPR]),
adm:P(['ea|Email Approval Received Status|s|1|'+PR,'vendor|Vendor Name|t|1','tk|Ticket Booking Status|s|1|Pending,Booked,Cancelled',
'fis|Invoice Status for Flight|s|0|'+INV,'fid|Invoice Received Date for Flight Booking|d|0','fam|Total Amount per Invoice for Flight Booking (INR)|n|0','bp|Boarding Pass Status|s|0|'+PR,'bpd|Boarding Pass Received Date|d|0','fsf|Invoice Submission to Finance for Flight Status|s|0|'+SUB,'fsd|Invoice Submission Date for Flight|d|0','fp|Payment Status for Flight Booking|s|0|'+PAY,
'tis|Invoice Status for Train/Bus|s|0|'+INV,'tid|Invoice Received Date for Train Booking|d|0','tam|Total Amount per Invoice for Train Booking (INR)|n|0','tsf|Invoice Submission to Finance for Train|s|0|'+SUB,'tsd|Invoice Submission Date for Train|d|0','tp|Payment Status for Train Booking|s|0|'+PAY,
'his|Invoice Status for Hotel|s|0|'+INV,'hid|Invoice Received Date for Hotel Booking|d|0','ham|Total Amount per Invoice for Hotel Booking (INR)|n|0','hinvd|Invoice Date|d|0','hinvn|Invoice Number|t|0','hsf|Invoice Submission to Finance for Hotel|s|0|'+SUB,'hsd|Invoice Submission Date for Hotel|d|0','hp|Payment Status for Hotel Booking|s|0|'+PAY,'rem|Remarks|ta|0'])}};
const allf=t=>[...CFG[t].req,...CFG[t].adm,...CFG[t].apr];
const keys=t=>META.concat(allf(t).map(f=>f.k));
const fmt=d=>Utilities.formatDate(d,TZ,'yyyy-MM-dd');
const fyOf=d=>{const y=d.getFullYear(),s=d.getMonth()>=3?y:y-1;return s+'-'+String(s+1).slice(2)};
const acr=l=>{const w=String(l||'').trim().split(/\s+/);return(w.length>1?w.map(x=>x[0]).join(''):w[0].slice(0,3)).toUpperCase()};
const hash=p=>'h'+Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(p)).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');
function sh(n,h){const ss=SpreadsheetApp.getActive();let s=ss.getSheetByName(n)||ss.insertSheet(n);if(h&&s.getLastRow()==0)s.appendRow(h);return s}
function rd(n){const v=sh(n).getDataRange().getValues(),h=v[0]||[];return v.slice(1).map(r=>{const o={};h.forEach((k,i)=>{let x=r[i];if(x instanceof Date)x=fmt(x);o[k]=x});return o})}
function setup(){['prf','trf'].forEach(t=>sh(CFG[t].pre,keys(t)));sh('Users',['name','email','role','pin']);sh('Audit_Log',['time','user','role','action','request','fields']);
 if(!rd('Users').length){const pin=String(Math.floor(1000+Math.random()*9000));sh('Users').appendRow(['Admin','admin@example.com','admin',hash(pin)]);Logger.log('First admin -> login: admin@example.com  PIN: '+pin)}}
function doGet(){return HtmlService.createHtmlOutputFromFile('Index').setTitle('Finance Request Tracker').addMetaTag('viewport','width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)}
function login(id,pin){const i=String(id).trim().toLowerCase(),h=hash(String(pin).trim()),u=rd('Users').find(x=>(String(x.name).toLowerCase()==i||String(x.email).toLowerCase()==i)&&x.pin==h);
 if(!u)throw new Error('Wrong name/email or PIN');const user={name:u.name,email:String(u.email).trim().toLowerCase(),role:u.role},tok=Utilities.getUuid();
 CacheService.getScriptCache().put(tok,JSON.stringify(user),21600);return{token:tok,user,cfg:CFG}}
function auth(tok){const s=CacheService.getScriptCache().get(tok);if(!s)throw new Error('Session expired - please sign in again');return JSON.parse(s)}
function list(tok,t){const u=auth(tok);let r=rd(CFG[t].pre);
 if(u.role=='requestor')r=r.filter(x=>x.by==u.email);
 else if(u.role=='approver')r=r.filter(x=>String(x.aEmail||'').trim().toLowerCase()==u.email);
 return r.sort((a,b)=>String(b.date).localeCompare(String(a.date)))}
const vis=(f,o)=>{if(!f.i)return true;const a=f.i.split('=');return a[1].split(',').includes(o[a[0]])};
function check(t,o){const bad=CFG[t].req.filter(f=>f.r&&vis(f,o)&&(o[f.k]===''||o[f.k]==null));if(bad.length)throw new Error('Missing required: '+bad.slice(0,4).map(f=>f.l).join(', '));
 if(o.al1!==''&&o.al1!=null&&Math.round((+o.al1||0)+(+o.al2||0))!=100)throw new Error('Allocation % must add up to 100');
 if(o.tdr&&o.td1&&o.tdr<o.td1)throw new Error('Return date is before the travel date');if(o.ci1&&o.co1&&o.co1<o.ci1)throw new Error('Check-out is before check-in')}
function nextNo(t,fy,rows){const p=CFG[t].pre+'-'+fy.replace('-','')+'-';let m=0;rows.forEach(x=>{if(String(x.no).indexOf(p)==0)m=Math.max(m,+String(x.no).split('-')[2]||0)});return p+('000'+(m+1)).slice(-4)}
function put(t,o){const s=sh(CFG[t].pre),h=keys(t),col=s.getRange(1,1,Math.max(s.getLastRow(),1),1).getValues().map(r=>r[0]),i=col.indexOf(o.no),row=h.map(k=>o[k]==null?'':o[k]);
 if(i>0)s.getRange(i+1,1,1,h.length).setValues([row]);else s.appendRow(row)}
function audit(u,a,no,f){sh('Audit_Log').appendRow([new Date(),u.email,u.role,a,no,f])}
function save(tok,t,id,d){const u=auth(tok),c=CFG[t],lk=LockService.getScriptLock();lk.waitLock(20000);try{
 const g=a=>a.map(f=>f.k),rows=rd(c.pre);let o=id?rows.find(x=>x.no==id):null,ks,isReq=false;
 if(!id){if(u.role=='approver')throw new Error('Approvers cannot create requests');ks=g(c.req);o={by:u.email};isReq=true}
 else{if(!o)throw new Error('Request not found');const acted=o.apD&&o.apD!='Pending';
  if(u.role=='admin')ks=g(c.adm);
  else if(u.role=='approver'){if(String(o.aEmail||'').trim().toLowerCase()!=u.email)throw new Error('Not your request');ks=g(c.apr)}
  else{if(o.by!=u.email||acted)throw new Error('You can no longer edit this request');ks=g(c.req);isReq=true}}
 ks.forEach(k=>{if(d&&k in d)o[k]=d[k]});
 if(isReq){check(t,o);o.locAcr=acr(o.loc);if(t=='prf'&&o.ptype!='Sole Source'){['s1','s2','s3','s4','s5'].forEach(k=>o[k]='No');o.sj=''}}
 if(!id){const n=new Date();o.date=fmt(n);o.month=MN[n.getMonth()];o.fy=fyOf(n);o.no=nextNo(t,o.fy,rows);o.apD='Pending'}
 if(u.role=='approver'&&o.apD&&o.apD!='Pending')o.apDt=fmt(new Date());
 put(t,o);audit(u,id?'update':'create',o.no,Object.keys(d||{}).filter(k=>ks.includes(k)).join(','));return o}finally{lk.releaseLock()}}
function importRows(tok,t,rows){const u=auth(tok);if(u.role!='admin')throw new Error('Admins only');const lk=LockService.getScriptLock();lk.waitLock(30000);try{
 const ex=rd(CFG[t].pre);let n=0,m=0;rows.forEach(r=>{let o=r.no?ex.find(x=>x.no==r.no):null;const isNew=!o;o=Object.assign(o||{by:u.email,apD:'Pending'},r);
  const dt=o.date?new Date(o.date+'T12:00:00'):new Date();o.date=o.date||fmt(dt);o.month=o.month||MN[dt.getMonth()];o.fy=o.fy||fyOf(dt);o.locAcr=acr(o.loc);
  if(!o.no)o.no=nextNo(t,o.fy,ex);put(t,o);if(isNew){ex.push(o);n++}else m++});
 audit(u,'import',t,n+' new, '+m+' updated');return{n,m}}finally{lk.releaseLock()}}
function users(tok){if(auth(tok).role!='admin')throw new Error('Admins only');return rd('Users').map(x=>({name:x.name,email:x.email,role:x.role}))}
function saveUser(tok,x){const u=auth(tok);if(u.role!='admin')throw new Error('Admins only');if(!x.name||!x.email||!x.pin||!['requestor','admin','approver'].includes(x.role))throw new Error('Fill name, email, role and PIN');
 const s=sh('Users'),col=s.getRange(1,2,s.getLastRow(),1).getValues().map(r=>String(r[0]).toLowerCase()),i=col.indexOf(x.email.toLowerCase()),row=[x.name,x.email.toLowerCase(),x.role,hash(x.pin)];
 if(i>0)s.getRange(i+1,1,1,4).setValues([row]);else s.appendRow(row);audit(u,'saveUser',x.email,x.role);return users(tok)}
function delUser(tok,email){const u=auth(tok);if(u.role!='admin')throw new Error('Admins only');if(String(email).toLowerCase()==u.email)throw new Error('You cannot delete yourself');
 const s=sh('Users'),col=s.getRange(1,2,s.getLastRow(),1).getValues().map(r=>String(r[0]).toLowerCase()),i=col.indexOf(String(email).toLowerCase());if(i>0)s.deleteRow(i+1);audit(u,'delUser',email,'');return users(tok)}


/* ---- HELPERS: run these from the editor when needed ---- */
function resetAdminPin(){
  const s=sh('Users',['name','email','role','pin']);
  const row=['Admin','admin@example.com','admin',hash('1234')];
  const col=s.getRange(1,2,Math.max(s.getLastRow(),1),1).getValues().map(r=>String(r[0]).toLowerCase());
  const i=col.indexOf('admin@example.com');
  if(i>0)s.getRange(i+1,1,1,4).setValues([row]);else s.appendRow(row);
  Logger.log('Login: admin@example.com  PIN: 1234');
}
function testLogin(){
  Logger.log('Users rows: '+JSON.stringify(rd('Users').map(u=>[u.name,u.email,u.role,String(u.pin).slice(0,6)])));
  Logger.log('Login result: '+JSON.stringify(login('admin@example.com','1234').user));
}
function checkApprovers(){
  const ap=rd('Users').filter(u=>u.role=='approver').map(u=>String(u.email).trim().toLowerCase());
  Logger.log('Approver emails in Users: '+JSON.stringify(ap));
  ['PRF','TRF'].forEach(n=>rd(n).forEach(x=>{
    const e=String(x.aEmail||'').trim().toLowerCase();
    if(!ap.includes(e))Logger.log(n+' '+x.no+' -> Approver Email "'+x.aEmail+'" matches no approver');
  }));
}
