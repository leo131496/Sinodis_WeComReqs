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
 if(row&&canManageBindings())openCustomerBinding(row.dataset.rebindId);
});
function openCustomerBinding(id){
 const row=visibleLoginHistory({}).find(r=>r.record.id===id);
 if(!canManageBindings()||!row?.user.customerId||ReportModel.isBound(row.record))return;
 const {record,user}=row;
 const dialog=$('dialog');
 const title='企微客户列表';
 const columns=['企微客户信息','添加人','添加渠道','企微来源','流失状态','添加时间'];
 const source=$('login-history-list').querySelector('.table-wrap');
 const scrollX=source.scrollLeft,scrollY=source.scrollTop;
 dialog.classList.add('customer-picker');
 openDialog(title,`<form id="customer-form">
  <div class="customer-filters">
   <select id="customer-kind" aria-label="企微客户类型"><option value="">全部企微客户</option><option value="wechat">微信客户</option><option value="wecom">企业微信客户</option></select>
   <label class="customer-query"><input id="customer-search" type="search" autocomplete="off" aria-label="搜索企微客户信息或添加人" placeholder="请搜索企微客户信息/添加人"></label>
   <button type="button" id="customer-more" aria-label="筛选流失状态" aria-expanded="false" aria-controls="customer-status"><svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.35"><path d="M2 4h16M2 10h16M2 16h16"/><g fill="white"><circle cx="6" cy="4" r="1.6"/><circle cx="14" cy="10" r="1.6"/><circle cx="8" cy="16" r="1.6"/></g></svg></button>
   <select id="customer-status" hidden aria-label="流失状态"><option value="">全部流失状态</option><option value="active">未流失</option><option value="lost">已流失</option></select>
  </div>
  <div class="customer-scroll"><table aria-label="企微客户列表"><thead><tr>${columns.map(name=>'<th scope="col">'+name+'</th>').join('')}</tr></thead><tbody id="customer-list"></tbody></table></div>
  <div class="customer-paging"><span id="customer-count" aria-live="polite"></span><label>每页 <select id="customer-limit" aria-label="每页记录数"><option>10</option><option selected>20</option><option>50</option></select> 条记录</label><nav id="customer-pages" aria-label="客户列表分页"></nav></div>
  <div class="customer-actions"><span id="customer-error" role="alert"></span>
   <button type="button" id="customer-cancel">取消</button><button id="customer-confirm" type="submit" disabled>确认绑定</button>
  </div></form>`);
 const form=$('customer-form'),list=$('customer-list'),confirm=$('customer-confirm'),error=$('customer-error');
 const search=$('customer-search'),kind=$('customer-kind'),status=$('customer-status'),pager=$('customer-pages');
 const sync=document.createElement('div');
 sync.className='customer-sync';
 sync.innerHTML='<span id="customer-synced"></span><button type="button" id="customer-sync">同步企微客户</button>';
 $('dialog-title').after(sync);
 const closeButton=dialog.querySelector('header button.icon-btn');
 let selected=null,busy=false,current=1,shown=[],contacts=[];
 const preventBusyClose=e=>{if(busy)e.preventDefault();};
 const leave=()=>{if(dialog.open)dialog.close();};
 dialog.addEventListener('cancel',preventBusyClose);
 window.addEventListener('hashchange',leave);
 dialog.addEventListener('close',()=>{
   dialog.removeEventListener('cancel',preventBusyClose);
   window.removeEventListener('hashchange',leave);
   dialog.classList.remove('customer-picker');
   closeButton.disabled=false;
   sync.remove();form.remove();
 },{once:true});
 function readContacts(state){
   const accountRows=new Set(state.directory.users.filter(u=>u.customerId===user.customerId).map(u=>u.id));
   const bound=state.directory.records.filter(r=>accountRows.has(r.id)&&ReportModel.isBound(r));
   contacts=state.customerLinks.map(c=>({...c,duplicate:bound.some(r=>ReportModel.sameCustomer(c,r))}));
   $('customer-synced').textContent='最后一次同步时间：'+time(Date.now()).replaceAll('/','-');
 }
 function selection(){
   confirm.disabled=busy||!selected;
   error.textContent='';
 }
 function pageButtons(pages){
   const button=(to,text,label,attrs='')=>`<button type="button" data-page="${to}" aria-label="${label}" ${attrs}>${text}</button>`;
   const items=[button(current-1,'‹','上一页',current===1?'disabled':'')];
   for(let i=1;i<=pages;i++){
     if(i!==1&&i!==pages&&Math.abs(current-i)>2){
       if(items.at(-1)!=='<span>…</span>')items.push('<span>…</span>');
       continue;
     }
     items.push(button(i,i,'第 '+i+' 页',i===current?'aria-current="page"':''));
   }
   items.push(button(current+1,'›','下一页',current===pages?'disabled':''));
   pager.innerHTML=items.join('');
 }
 function linkFields(links){
   const one=f=>{const values=new Set(links.map(f));return values.size===1?[...values][0]:'—';};
   return [one(c=>c.channel),one(c=>c.source),one(c=>c.lost?'已流失':'未流失'),one(c=>time(c.addedAt).replaceAll('/','-'))];
 }
 function filter(reset=true){
   if(reset)current=1;
   selected=null;
   const q=search.value.trim(),limit=Number($('customer-limit').value);
   const groups=new Map();
   for(const c of contacts){
     if(kind.value&&kind.value!==(c.unionid?'wechat':'wecom'))continue;
     if(status.value&&status.value!==(c.lost?'lost':'active'))continue;
     if(!textMatches([c.name,c.unionid,c.externalId,c.salesUserName,c.salesUserId],q))continue;
     const key=ReportModel.bindingIdentity(c);
     if(!key)continue;
     if(!groups.has(key))groups.set(key,[]);
     const group=groups.get(key);
     if(!group.some(item=>item.salesUserId===c.salesUserId))group.push(c);
   }
   const matches=[...groups.values()];
   const pages=Math.max(1,Math.ceil(matches.length/limit));
   current=Math.max(1,Math.min(current,pages));
   shown=matches.slice((current-1)*limit,current*limit);
   list.innerHTML=shown.map((links,i)=>{
     const c=links[0],blocked=c.duplicate||!links.some(item=>item.active);
     const reason=c.duplicate?ReportModel.duplicateMessage:blocked?'客户与添加人的关系不可用，请重新选择。':'';
     const avatar=c.unionid==='ui-X'?'<img src="./customer-avatar.png" alt="">':esc(c.name.slice(0,1));
     const adder=links.length===1?esc(c.salesUserName):`<select class="customer-adder" aria-label="${esc(c.name)}的添加人" ${blocked?'disabled':''}><option value="">请选择添加人（${links.length}）</option>${links.map((item,k)=>`<option value="${k}" ${item.active?'':'disabled'}>${esc(item.salesUserName)}</option>`).join('')}</select>`;
     return `<tr data-index="${i}" ${reason?'class="customer-locked" title="'+esc(reason)+'"':''}>
      <td><label class="customer-label"><input type="radio" name="customer" value="${i}" aria-label="${esc(c.name)}" ${blocked?'disabled':''}>
      <span class="customer-photo" aria-hidden="true">${avatar}</span>${esc(c.name)}</label></td>
      <td>${adder}</td>${linkFields(links).map(value=>'<td>'+esc(value)+'</td>').join('')}</tr>`;
   }).join('')||'<tr><td colspan="6" class="empty">未找到匹配的企微客户</td></tr>';
   $('customer-count').innerHTML='共 <b>'+matches.length+'</b> 条记录';
   pageButtons(pages);
   form.querySelector('.customer-scroll').scrollTop=0;
   selection();
 }
 $('customer-more').onclick=function(){status.hidden=!status.hidden;this.setAttribute('aria-expanded',String(!status.hidden));if(!status.hidden)status.focus();};
 search.oninput=kind.onchange=status.onchange=$('customer-limit').onchange=()=>filter();
 pager.onclick=e=>{const b=e.target.closest('button[data-page]');if(!b||b.disabled)return;current=Number(b.dataset.page);filter(false);};
 $('customer-cancel').onclick=closeDialog;
 $('customer-sync').onclick=async function(){
   this.disabled=true;
   try{
     const next=await request('/api/state');
     if(!dialog.open||!form.isConnected)return;
     readContacts(next);filter();
   }catch(err){error.textContent=err.message;}
   finally{this.disabled=false;}
 };
 function choose(tr){
   const links=shown[Number(tr.dataset.index)],input=tr.querySelector('input'),adder=tr.querySelector('select');
   if(input.disabled){selected=null;list.querySelectorAll('input:checked').forEach(x=>x.checked=false);selection();error.textContent=tr.title;return;}
   input.checked=true;
   selected=adder&&adder.value===''?null:links[adder?Number(adder.value):0];
   linkFields(selected?[selected]:links).forEach((field,i)=>tr.cells[i+2].textContent=field);
   selection();
   if(!selected){error.textContent='请选择添加人';adder.focus();}
 }
 list.onclick=e=>{
   const tr=e.target.closest('tr[data-index]');
   if(tr&&!busy&&!e.target.closest('select'))choose(tr);
 };
 list.onchange=e=>{const tr=e.target.closest('tr[data-index]');if(tr&&!busy)choose(tr);};
 form.onsubmit=async e=>{
   e.preventDefault();
   if(busy||confirm.disabled||!selected||!canManageBindings())return;
   busy=true;confirm.disabled=true;closeButton.disabled=true;form.inert=true;
   const contact=selected;
   const body={action:'bind-customer',actor:currentAdminRole,id,contactKey:contact.key,bindingVersion:record.bindingVersion};
   try{
     data=await request('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
     closeDialog();render();
     const wrap=$('login-history-list')?.querySelector('.table-wrap');
     if(wrap){wrap.scrollLeft=scrollX;wrap.scrollTop=scrollY;}
     toast('绑定成功，企微客户为'+contact.name+'，绑定销售为'+contact.salesUserName+'。');
   }catch(err){busy=false;closeButton.disabled=false;form.inert=false;confirm.disabled=!selected;error.textContent=err.message;}
 };
 readContacts(data);filter();
 search.focus({preventScroll:true});
}
