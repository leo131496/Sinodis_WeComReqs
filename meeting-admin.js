'use strict';
const currentAdminRole='IT Admin';
const canManageBindings=()=>['销售主管','IT Admin'].includes(currentAdminRole);
function bindingState(r){return ReportModel.isBound(r)?r.bindingStatus:r.unboundAt?'unbound':'pending';}
function bindingCustomerName(r){
 const identity=r.lastCustomer||r;
 if(!ReportModel.bindingIdentity(identity))return '—';
 return data.people.find(p=>ReportModel.sameCustomer(identity,p))?.name||identity.name||r.customerName||data.reporting.contacts.find(p=>ReportModel.sameCustomer(identity,p))?.name||'—';
}
// The list and the export use the same field order. Each data field owns one column.
const relationshipFields=[
 'One ID','LeadsID','客户微信昵称','SF Contact Name','手机号码','Customer ID','角色',
 '公司名称','公司编码(From SF)','归属销售','销售 Office','渠道','客户类型','客户类别',
 'UnionID','企微销售用户ID','绑定企微销售姓名','绑定类型','绑定时间','解绑时间','绑定备注'
];
function relationshipSales(company){
 const owner=company?.owner
   ?data.bindingSalesUsers.find(m=>m.userName===company.owner)
   :data.bindingSalesUsers.find(m=>data.salesCompanyCustomers.some(s=>s.active&&s.companyId===company?.id&&s.salesUserId===m.userId));
 return {ownerName:company?.owner||owner?.userName,salesOffice:company?.salesOffice||owner?.salesOffice};
}
function bindingFields({user,record:r,company,sales=relationshipSales(company)}){
 const id=r.lastCustomer||r,active=ReportModel.isBound(r);
 const fmt=v=>v?time(v):'';
 return {
   'One ID':user.oneId,LeadsID:r.leadId,'客户微信昵称':bindingCustomerName(r),
   'SF Contact Name':user.sfContactName||user.name,'手机号码':user.phone,'Customer ID':user.customerId,'角色':user.role,
   '公司名称':company?.name,'公司编码(From SF)':company?.sfCompanyCode||company?.code,
   '归属销售':sales.ownerName,'销售 Office':sales.salesOffice,'渠道':user.customerChannel,
   '客户类型':user.customerType,'客户类别':user.customerCategory,UnionID:id.unionid,
   '企微销售用户ID':r.salesUserId,'绑定企微销售姓名':r.salesUserName,
   '绑定类型':active?loginBindingLabels[r.bindingStatus]:'',
   '绑定时间':fmt(r.boundAt),'解绑时间':fmt(r.unboundAt),
   '绑定备注':r.bindingRemark||(!active&&r.lastBinding?.remark)||''
 };
}
function relationshipValues(row){
 const fields=bindingFields(row);
 return relationshipFields.map(key=>fields[key]??'');
}
function relationshipRow(row){
 const {record:r,user}=row,values=bindingFields(row);
 const display=key=>{
   const value=values[key];
   if(key==='客户微信昵称'&&value!=='—')return `<button class="binding-detail-link" data-binding-detail="${esc(r.id)}" title="查看绑定详情">${esc(value)}</button>`;
   if(key==='绑定备注')return `<span class="binding-note-cell" title="${esc(value)}">${esc(value||'—')}</span>`;
   return esc(value||'—');
 };
 const cells=relationshipFields.map(display);
 let action='';
 if(canManageBindings()&&r.bindingStatus==='manual'&&ReportModel.isBound(r))action=`<button class="relation-action relation-unbind" aria-label="解绑 ${esc(values['客户微信昵称'])} 的账号 ${esc(user.customerId)}" data-login-id="${esc(r.id)}">解绑</button>`;
 if(canManageBindings()&&!ReportModel.isBound(r)&&user.customerId)action=`<button class="relation-action relation-bind" aria-label="绑定账号 ${esc(user.customerId)}" data-rebind-id="${esc(r.id)}">绑定</button>`;
 return [...cells,action];
}
function bindingDetail(id){
 const row=visibleLoginHistory({keyword:''}).find(r=>r.record.id===id);if(!row)return;
 const values=bindingFields(row);
 openDialog('绑定详情',`<dl class="relation-confirm binding-detail-list">${relationshipFields.map(i=>`<div><dt>${i}</dt><dd>${esc(values[i]||'—')}</dd></div>`).join('')}</dl><div class="relation-dialog-actions"><button data-zq-button onclick="closeDialog()">关闭</button></div>`);
}
document.addEventListener('click',e=>{
 const detail=e.target.closest('[data-binding-detail]');if(detail)bindingDetail(detail.dataset.bindingDetail);
 const row=e.target.closest('[data-rebind-id]');
 if(row&&canManageBindings())location.hash='login-history/customers/'+encodeURIComponent(row.dataset.rebindId);
});
function customerBindingPage(encodedId){
 const row=visibleLoginHistory({}).find(r=>encodeURIComponent(r.record.id)===encodedId);
 const back='<a class="customer-back" href="#login-history">返回尊享购绑定关系</a>';
 if(!canManageBindings()||!row?.user.customerId||ReportModel.isBound(row.record)){
   return '<div class="panel empty">该记录不可绑定，请返回列表核对最新记录。　'+back+'</div>';
 }
 const {record,user,company}=row;
 const suggested=record.suggestedCustomer;
 const query=suggested?.name||'';
 return `<section id="customer-page" class="panel" data-binding-id="${esc(record.id)}">
   <div class="customer-target">
    <strong>绑定 EC 账号</strong><span>Customer ID　<b>${esc(user.customerId)}</b></span>
    <span>SF 联系人　<b>${esc(user.sfContactName||user.name)}</b></span>
    <span>公司　<b>${esc(company?.name||'—')}</b></span>${back}
   </div>
   <form id="customer-form">
   <div class="customer-filters">
    <select id="customer-kind" aria-label="企微客户类型"><option value="">全部企微客户</option><option value="wechat">微信客户</option><option value="wecom">企业微信客户</option></select>
    <input id="customer-search" type="search" aria-label="搜索企微客户信息或添加人" placeholder="搜索企微客户信息 / 添加人" value="${esc(query)}">
    <button type="button" id="customer-reset" data-zq-button>重置筛选</button>
    <span id="customer-count" aria-live="polite"></span>
   </div>
   <div class="customer-scroll"><table><thead><tr>${['选择','企微客户信息','添加人','添加渠道','企微来源','流失状态','添加时间'].map(name=>'<th scope="col">'+name+'</th>').join('')}</tr></thead><tbody id="customer-list"></tbody></table></div>
   <div class="customer-paging" hidden><button type="button" id="customer-prev">上一页</button><span id="customer-index"></span><button type="button" id="customer-next">下一页</button></div>
   <div class="customer-actions"><div class="customer-feedback"><span id="customer-choice" aria-live="polite"></span><span id="customer-error" role="alert"></span></div>
    <button type="button" id="customer-cancel" data-zq-button>取消</button><button id="customer-confirm" type="submit" class="primary" disabled>确认绑定</button>
   </div></form></section>`;
}
function initCustomerBinding(){
 const page=$('customer-page');
 if(!page)return;
 const id=page.dataset.bindingId;
 const {record,user}=visibleLoginHistory({}).find(r=>r.record.id===id);
 const accountRows=new Set(data.directory.users.filter(u=>u.customerId===user.customerId).map(u=>u.id));
 const bound=data.directory.records.filter(r=>accountRows.has(r.id)&&ReportModel.isBound(r));
 const preferred=c=>Number(ReportModel.sameCustomer(record.suggestedCustomer,c));
 const contacts=data.customerLinks.map(c=>({...c,duplicate:bound.some(r=>ReportModel.sameCustomer(c,r))}))
  .sort((a,b)=>preferred(b)-preferred(a));
 const list=$('customer-list'),confirm=$('customer-confirm'),feedback=$('customer-choice'),error=$('customer-error');
 const search=$('customer-search'),kind=$('customer-kind'),limit=10;
 let selected=null,busy=false,current=1,shown=[];
 function selection(){
   confirm.disabled=busy||!selected;
   error.textContent='';
   feedback.textContent=selected?'已选客户　'+selected.name+'　　添加人　'+selected.salesUserName+'（'+selected.salesUserId+'）':'请勾选一条客户记录，该行添加人将作为绑定销售。';
 }
 function filter(reset=true){
   if(reset)current=1;
   selected=null;
   const q=search.value.trim();
   const matches=contacts.filter(c=>(!kind.value||kind.value===(c.unionid?'wechat':'wecom'))&&textMatches([c.name,c.unionid,c.externalId,c.salesUserName,c.salesUserId],q));
   const pages=Math.max(1,Math.ceil(matches.length/limit));
   current=Math.max(1,Math.min(current,pages));
   shown=matches.slice((current-1)*limit,current*limit);
   list.innerHTML=shown.map((c,i)=>{
     const disabled=c.duplicate||!c.active;
     const label=c.duplicate?'已关联':!c.active?(c.lost?'已流失':'不可用'):'';
     return `<tr class="${disabled?'customer-locked':''}">
     <td><input type="radio" value="${i}" name="customer" aria-label="${esc(c.name+'，添加人'+c.salesUserName)}" ${disabled?'disabled':''}></td>
     <td><div class="customer-label"><span class="customer-photo" aria-hidden="true">${c.unionid==='ui-X'?'<img src="./customer-avatar.png" alt="">':esc(c.name.slice(0,1))}</span>
      <div><strong>${esc(c.name)}</strong> <span class="contact-origin">${c.unionid?'微信':'企微'}</span>${label?'<em>'+label+'</em>':''}
      <small>${c.unionid?'UnionID':'外部联系人 ID'}　${esc(c.unionid||c.externalId)}</small></div></div></td>
     <td>${esc(c.salesUserName)}</td><td>${esc(c.channel)}</td><td>${esc(c.source)}</td><td>${c.lost?'已流失':'未流失'}</td><td>${esc(time(c.addedAt))}</td></tr>`;
   }).join('')||'<tr><td colspan="7" class="empty">未找到匹配的企微客户，请更换关键词或重置筛选。</td></tr>';
   $('customer-count').textContent='共 '+matches.length+' 条记录';
   $('customer-index').textContent=current+' / '+pages;
   $('customer-prev').disabled=current===1;$('customer-next').disabled=current===pages;
   page.querySelector('.customer-paging').hidden=pages<=1;
   page.querySelector('.customer-scroll').scrollTop=0;
   selection();
 }
 search.oninput=kind.onchange=()=>filter();
 $('customer-reset').onclick=()=>{search.value='';kind.value='';filter();search.focus();};
 $('customer-prev').onclick=()=>{current--;filter(false);};
 $('customer-next').onclick=()=>{current++;filter(false);};
 $('customer-cancel').onclick=()=>location.replace('#login-history');
 list.onclick=e=>{
   const radio=e.target.closest('tr')?.querySelector('input');
   if(!radio||busy)return;
   const contact=shown[Number(radio.value)];
   if(radio.disabled){error.textContent=contact.duplicate?ReportModel.duplicateMessage:'客户与添加人的关系不可用，请重新选择。';return;}
   radio.checked=true;selected=contact;selection();
 };
 list.onchange=e=>{selected=shown[Number(e.target.value)];selection();};
 $('customer-form').onsubmit=async e=>{
   e.preventDefault();
   if(busy||confirm.disabled||!selected||!canManageBindings())return;
   busy=true;confirm.disabled=true;
   const contact=selected;
   const body={action:'bind-customer',actor:currentAdminRole,id,contactKey:contact.key,bindingVersion:record.bindingVersion};
   try{
     data=await request('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
     if(page.isConnected)location.replace('#login-history');
     toast('绑定成功，企微客户为'+contact.name+'，绑定销售为'+contact.salesUserName+'。');
   }catch(err){busy=false;confirm.disabled=!selected;error.textContent=err.message;}
 };
 filter();
}
