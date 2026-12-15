'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const dimensions=[['type','客户类型','CUSTOMERTYPE'],['channel','客户渠道','CUSTOMERCHANNEL'],['status','客户状态','CUSTOMERSTATUS'],['category','客户类别','CUSTOMERCATEGORY'],['office','销售 Office','REGION'],['owner','销售人名称','OWNERNAME']];
const modes={automatic:'仅自动关联',manual:'仅人工关联',mixed:'两种关联都有',unbound:'未绑定'};
let state,base=[],dataset=[],visible=[],page=1,tab='binding',exportRows=[];
const fields=Object.fromEntries(dimensions.map(([key])=>[key,new Set()]));
const distinct=values=>[...new Set(values.filter(Boolean))];
const date=value=>value?new Date(value).toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'}):'';
const text=v=>String(v??'').trim().toLowerCase();
const names={automatic:'自动关联',manual:'人工关联'};
function buildBase(){
 const companyById=new Map(state.reporting.companies.filter(ReportModel.hasCompanyCode).map(c=>[c.id,c]));
 const byCode=new Map();
 for(const c of companyById.values()){
   const code=String(c.code).trim();
   if(!byCode.has(code))byCode.set(code,{code,name:c.name,profiles:[],records:[]});
   const company=byCode.get(code);
   const employees=state.directory.users.filter(u=>u.companyId===c.id&&!u.sourceUserId);
   const owner=state.bindingSalesUsers.find(s=>c.owner?s.userName===c.owner:state.salesCompanyCustomers.some(r=>r.active&&r.companyId===c.id&&r.salesUserId===s.userId));
   for(const u of employees.length?employees:[{}]){
     const p={type:c.customerType||u.customerType,category:c.customerCategory||u.customerCategory,channel:c.channel||u.customerChannel,
       status:c.customerStatus||u.customerStatus,office:c.salesOffice||owner?.salesOffice||c.region,owner:c.owner||owner?.userName};
     company.profiles.push(p);
   }
 }
 const users=new Map(state.directory.users.map(u=>[u.id,u]));
 for(const r of state.directory.records){
   if(!ReportModel.isBound(r))continue;
   const u=users.get(r.id),company=byCode.get(String(companyById.get(u?.companyId)?.code??'').trim());
   if(!company)continue;
   const person=state.people.find(p=>ReportModel.sameCustomer(r,p))||state.reporting.contacts.find(p=>ReportModel.sameCustomer(r,p));
   company.records.push({id:ReportModel.bindingIdentity(r),account:u.customerId,name:person?.name||r.customerName||u.name,
    source:r.bindingStatus,sales:r.salesUserName,day:date(r.boundAt||r.bindingUpdatedAt||r.modifiedAt)});
 }
 base=[...byCode.values()];
}
function choices(){
 $('dimensions').innerHTML=dimensions.map(([k,label,api])=>{
   const values=distinct(base.flatMap(c=>c.profiles.map(p=>p[k]))).sort((a,b)=>a.localeCompare(b,'zh'));
   return `<div class="filter" id="label-${k}">${label}<small>${api}</small></div><details id="filter-${k}"><summary aria-labelledby="label-${k}"></summary><div class="options">${values.map(v=>`<label><input type="checkbox" data-dimension="${k}" value="${esc(v)}" ${fields[k].has(v)?'checked':''}>${esc(v)}</label>`).join('')}</div></details>`;
 }).join('');
}
function range(){
 const period=$('period').value;
 if(!period)return ['',''];
 if(period==='custom')return [$('from').value,$('to').value];
 return [date(Date.now()-(Number(period)-1)*86400000),date(Date.now())];
}
function summarize(){
 const [start,end]=range();
 $('dates').hidden=$('period').value!=='custom';
 const bad=start&&end&&start>end;
 $('message').hidden=!bad;
 if(bad)$('message').textContent='起始日期不能晚于结束日期，请调整时间范围。';
 for(const [k,label] of dimensions){
   $('filter-'+k).querySelector('summary').innerHTML=fields[k].size?[...fields[k]].map(v=>'<span>'+esc(v)+'</span>').join(''):'全部'+label;
 }
 dataset=[];
 for(const company of base){
   const profiles=company.profiles.filter(p=>dimensions.every(([k])=>!fields[k].size||fields[k].has(p[k])));
   if(bad||!profiles.length)continue;
   const records=company.records.filter(r=>(!start&&!end)||r.day&&(!start||r.day>=start)&&(!end||r.day<=end));
   const n=kind=>distinct(records.filter(r=>!kind||r.source===kind).map(r=>r.id)).length;
   const users=n(),automatic=n('automatic'),manual=n('manual');
   const attributes=Object.fromEntries(dimensions.map(([k])=>[k,distinct(profiles.map(p=>p[k])).join('、')]));
   dataset.push({code:company.code,name:company.name,...attributes,users,automatic,manual,
    mode:automatic&&manual?'mixed':automatic?'automatic':manual?'manual':'unbound',records});
 }
 const all=dataset.length,amount=k=>dataset.filter(c=>c[k]>0).length;
 const totals={users:amount('users'),automatic:amount('automatic'),manual:amount('manual')};
 const pct=n=>all?(n/all*100).toFixed(1)+'%':'—';
 const mixed=dataset.filter(c=>c.mode==='mixed').length;
 $('metrics').innerHTML=[['users','全部绑定（去重）'],['automatic','自动关联'],['manual','人工关联']].map(([key,label])=>{
   const n=totals[key];
   return `<div class="metric" data-metric="${key}"><h3>${label}</h3><div class="metric-value"><span><strong>${n}</strong> 家</span><b>${pct(n)}</b></div>
     <div class="track"><i style="width:${all?n/all*100:0}%"></i></div><small>公司绑定率　${n} / ${all} 家</small></div>`;
 }).join('');
 $('base-total').textContent='已绑定 '+totals.users+' 家 / 共 '+all+' 家';
 $('bars').innerHTML=[['automatic','var(--b)'],['manual','var(--c)'],['mixed','var(--a)']].map(([key,color])=>{
   const n=dataset.filter(c=>c.mode===key).length;
   return `<div class="bar" data-group="${key}"><span>${modes[key]}</span><div class="track"><i style="--color:${color};width:${all?n/all*100:0}%"></i></div><b>${n} 家</b><small>${pct(n)}</small></div>`;
 }).join('');
 $('mixed-detail').innerHTML=`<div class="count"><strong>${mixed}</strong> 家</div><p>同一公司有两种关联时，自动、人工各计一次，全部绑定只计一家。</p><div class="sumline">${totals.automatic} ＋ ${totals.manual} − ${mixed} ＝ ${totals.users} 家已绑定</div>`;
 $('show-mixed').disabled=!mixed;
 $('download').disabled=!all;
 page=1;ledger();
}
function ledger(){
 const kw=text($('keyword').value),mode=$('mode').value;
 visible=dataset.filter(c=>text(c.name+' '+c.code).includes(kw)&&(!mode||(mode==='bound'?c.users>0:['automatic','manual'].includes(mode)?c[mode]>0:c.mode===mode)));
 const pages=Math.max(1,Math.ceil(visible.length/10));
 page=Math.min(pages,Math.max(page,1));
 $('rows').innerHTML=visible.slice((page-1)*10,page*10).map(c=>`<tr><td>${esc(c.name)}</td><td>${esc(c.code)}</td><td>${esc(c.owner||'—')}</td><td>${esc(c.office||'—')}</td><td>${c.users}</td><td>${c.automatic}</td><td>${c.manual}</td><td>${modes[c.mode]}</td><td><button class="plain" data-code="${esc(c.code)}">查看记录</button></td></tr>`).join('')||'<tr><td class="empty" colspan="9">没有符合条件的公司</td></tr>';
 $('ledger-count').textContent=visible.length+' 家';
 $('page').textContent=page+' / '+pages;
 $('prev').disabled=page===1;$('next').disabled=page===pages;
 $('download-list').disabled=!visible.length;
}
function csv(title,rows){
 const cell=v=>'"'+String(v??'').replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';
 const body=rows.map(row=>row.map(cell).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',body],{type:'text/csv;charset=utf-8'}));
 a.download=title+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function exportCompanies(title,rows){
 const [from,to]=range();
 csv(title,[['Customer Code','公司名称',...dimensions.map(d=>d[1]),'绑定客户数','自动关联客户数','人工关联客户数','关联情况','已绑定','有自动关联','有人工关联','统计开始日','统计结束日'],
 ...rows.map(c=>[c.code,c.name,...dimensions.map(([k])=>c[k]),c.users,c.automatic,c.manual,modes[c.mode],+!!c.users,+!!c.automatic,+!!c.manual,from,to])]);
}
function showBoard(){
 $('board').hidden=tab!=='binding';$('other').hidden=tab==='binding';
 $('message').hidden=true;
 document.querySelectorAll('[data-panel]').forEach(b=>b.setAttribute('aria-current',b.dataset.panel===tab?'page':'false'));
 if(tab==='binding'){summarize();return;}
 const links=state.customerLinks.filter(c=>tab==='staff'||/CIIE/i.test(c.channel||''));
 const people=state.bindingSalesUsers.map(m=>{
   const related=links.filter(l=>l.salesUserId===m.userId);
   return [m.department,m.userName,related.length,related.filter(r=>r.lost).length];
 }).filter(row=>row[2]>0);
 exportRows=[['部门','添加人','添加好友数','流失好友数'],...people];
 $('download').disabled=!people.length;
 $('other').innerHTML='<h2>'+esc(document.querySelector('[data-panel="'+tab+'"]').textContent)+'</h2>'+(people.length?'<div class="table-scroll"><table>'+exportRows.map((row,i)=>'<tr>'+row.map(v=>i?'<td>'+esc(v)+'</td>':'<th>'+esc(v)+'</th>').join('')+'</tr>').join('')+'</table></div>':'<p class="empty">当前演示数据中暂无 CIIE 活动记录</p>');
}
async function refresh(event){
 if($('refresh').disabled)return;
 $('refresh').disabled=true;
 try{
   const res=await fetch('/api/state',{cache:'no-store'});if(!res.ok)throw Error();
   const next=await res.json();
   if(event?.type==='focus'&&state&&state.revision===next.revision)return;
   state=next;buildBase();choices();showBoard();
 }catch{ $('message').hidden=false;$('message').textContent='数据加载失败，请点击刷新重试。'; }
 finally{$('refresh').disabled=false;}
}
document.addEventListener('click',event=>{
 const target=event.target;
 for(const item of document.querySelectorAll('details[open]'))if(!item.contains(target))item.open=false;
 const theme=target.closest('[data-panel]');if(theme&&state){tab=theme.dataset.panel;showBoard();}
 const code=target.closest('[data-code]')?.dataset.code;if(!code)return;
 const c=visible.find(c=>c.code===code);if(!c)return;
 $('company-title').textContent=c.name+' · '+code;
 $('records').innerHTML='<table><thead><tr><th>Customer ID</th><th>客户微信昵称</th><th>绑定类型</th><th>绑定企微销售姓名</th><th>绑定日期</th></tr></thead><tbody>'+ (c.records.map(r=>'<tr>'+[r.account,r.name,names[r.source],r.sales,r.day].map(v=>'<td>'+esc(v||'—')+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="5" class="empty">暂无有效绑定记录</td></tr>')+'</tbody></table>';
 $('detail').showModal();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const el of document.querySelectorAll('details[open]'))el.open=false;});
$('dimensions').onchange=e=>{const input=e.target,f=fields[input.dataset.dimension];if(!f)return;if(input.checked)f.add(input.value);else f.delete(input.value);summarize();};
$('period').onchange=$('from').onchange=$('to').onchange=summarize;
$('reset').onclick=()=>{for(const s of Object.values(fields))s.clear();$('from').value=$('to').value=$('period').value=$('keyword').value=$('mode').value='';choices();summarize();};
$('show-mixed').onclick=()=>{$('mode').value='mixed';$('keyword').value='';page=1;ledger();$('ledger').scrollIntoView({block:'start'});};
$('keyword').oninput=$('mode').onchange=()=>{page=1;ledger();};
$('clear-ledger').onclick=()=>{$('keyword').value=$('mode').value='';page=1;ledger();};
$('next').onclick=()=>{page++;ledger();};$('prev').onclick=()=>{page--;ledger();};
$('download-list').onclick=()=>exportCompanies('公司绑定清单',visible);
$('download').onclick=()=>tab==='binding'?exportCompanies('公司绑定情况数据集',dataset):csv('添加好友数据',exportRows);
$('refresh').onclick=refresh;
if(parent!==window)document.querySelector('.back').onclick=e=>{e.preventDefault();parent.location.hash='admin';};
window.addEventListener('focus',refresh);
refresh();
