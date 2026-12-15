'use strict';
let data,toastTimer;
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const time=value=>value?new Date(value).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):'—';
const tag=(label,color='')=>`<span class="tag ${color||'success'}">${esc(label)}</span>`;
function table(headers,rows,empty='暂无记录'){return `<div class="table-wrap"><table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${headers.length}" class="empty">${empty}</td></tr>`}</tbody></table></div>`;}
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4000);}
async function request(url,options={}){const response=await fetch(url,{cache:'no-store',...options});const result=await response.json();if(!response.ok)throw Error(result.error||'加载失败，请重试');return result;}
async function refresh(){
  $('sync-status').textContent='正在加载…';
  $('body').setAttribute('aria-busy','true');
  const retry=$('load-retry');if(retry){retry.disabled=true;retry.textContent='正在重试…';}
  try{data=await request('/api/state');$('sync-status').textContent='演示数据已加载';render();}
  catch(error){$('sync-status').textContent='加载失败';$('body').innerHTML=`<div class="empty" role="alert"><p>${esc(error.message||'演示数据加载失败，请重试。')}</p><button id="load-retry" onclick="refresh()">重试</button></div>`;}
  finally{$('body').removeAttribute('aria-busy');}
}
function render(){
  if(!data)return;
  const body=$('body');
  body.innerHTML=dashboardPage();
  window.mountDemoButtons?.(body);
}
function openDialog(title,content){$('dialog').classList.remove('report-dialog');$('dialog-title').textContent=title;$('dialog-content').innerHTML=content;window.mountDemoButtons?.($('dialog-content'));if(!$('dialog').open)$('dialog').showModal();}
function closeDialog(){$('dialog').close();}
async function syncUpdates(){
  if(!data||document.hidden||window.frameElement?.parentElement?.hidden||$('dialog').open)return;
  try{const next=await request('/api/state',{headers:{'X-Demo-Revision':String(data.revision)}});if(next.revision===data.revision)return;
    if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)){$('sync-status').textContent='数据有更新，点击刷新';return;}
    data=next;render();$('sync-status').textContent='已同步最新变更';
  }catch{$('sync-status').textContent='加载异常，点击重试';}
}
$('sync-status').setAttribute('role','button');$('sync-status').tabIndex=0;$('sync-status').onclick=refresh;
$('sync-status').onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();refresh();}};
window.addEventListener('focus',syncUpdates);setInterval(syncUpdates,2000);refresh();
