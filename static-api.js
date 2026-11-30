/* Browser-only transport for the GitHub Pages demo. Business rules are inserted by build-pages.cjs. */
(()=>{
  'use strict';
  const reportModel=window.ReportModel;
  const storageKey='sinodis.integrated-demo.v1';
  let state;
  const snapshots=new Map();
  const fieldDefinitions=[['company','公司'],['customerid','CustomerID'],['code','SF Customer Code'],['status','客户状态'],['channel','客户渠道'],['sales','销售人'],['sfstatus','SF线索状态'],['days','最近一次购买距今天数'],['purchaseChannel','最近一次购买渠道'],['inactive','是否14天未下单'],['online','近90天线上下单百分比'],['frequency','近90天Frequency'],['categories','近90天购买产品一级类目数'],['brands','近90天购买品牌数'],['quantity','近90天平均件数'],['amount','近90天购买总金额'],['average','近90天购买平均金额'],['eligible','是否符合会员资格'],['joined','入会时间'],['upgrade','距离升级还需消费金额'],['maintain','距离保级还需消费金额'],['points','总积分'],['expiringPoints','30天内到期积分'],['expiringCoupons','30天内到期优惠券'],['coupons','当前可用优惠券']].map(([key,label])=>({key,label,required:['company','customerid','code'].includes(key)}));
function initialState(){return {schema:1,revision:1,reporting:reportModel.demoData(),accounts:[{id:'A',code:'CODE_A',company:'示例烘焙公司 A',amount:'8,890',status:'Assigned',coupons:'1',days:'45',frequency:'2'},{id:'B',code:'CODE_B',company:'示例餐饮公司 B',amount:'12,600',status:'Qualified',coupons:'2',days:'12',frequency:'4'}],people:['X','Y','Z'].map(id=>({id,name:id+' 好友',unionid:'ui-'+id,externalId:'wm-'+id,reachable:true,sender:'销售示例'})),events:[['X','A'],['Y','A'],['Z','A'],['Z','B']].map(([person,account],i)=>({id:'LOG-'+String(i+1).padStart(4,'0'),person,account,time:`2026-11-20T01:${String(i*10).padStart(2,'0')}:00.000Z`,source:'小程序'})),bindings:[],blocked:[],config:{phase:'long',objectName:'EC账号登录记录',customerIdIdentity:false,cards:{market:true,manual:true,history:true,sf:true},fields:fieldDefinitions.map(f=>f.key)},tasks:[],audit:[]}}

function prepareDirectory(){
  if(state.directory){
    for(const user of state.directory.users)if(!user.companyId)user.companyId=state.reporting.companies.find(c=>c.customerIds.includes(user.customerId))?.id;
    return;
  }
  const users=[],records=[];
  for(const lead of state.reporting.leads){
    const contact=state.reporting.contacts.find(p=>p.unionid&&p.unionid===lead.unionid);
    const company=state.reporting.companies.find(c=>c.customerIds.includes(lead.customerId));
    if(!contact||!company)continue;
    const id='REL-'+lead.id;
    users.push({id,contactId:'ct-'+contact.id,name:contact.name,phone:contact.phone,oneId:'one-'+contact.id,unionid:contact.unionid,companyId:company.id,customerId:lead.customerId});
    records.push({id,customerId:lead.customerId,leadId:lead.id,modifiedAt:state.reporting.syncedAt,version:1});
  }
  state.directory={users,records};
}
function fail(message,status=400){const e=Error(message);e.status=status;throw e}
function text(v,max=300){if(typeof v!=='string'||!v.trim()||v.length>max)fail('请填写有效内容');return v.trim()}
function person(id){return state.people.find(p=>p.id===id)||fail('好友不存在')}
function account(id){return state.accounts.find(a=>a.id===id)||fail('账号不存在')}
function pair(b){person(b.person);account(b.account);return b.person+':'+b.account}
const blocked=(p,a)=>state.blocked.some(x=>x.person===p&&x.account===a);
const hasLogin=(p,a)=>state.events.some(e=>e.person===p&&e.account===a);
function latest(a){return state.events.filter(e=>e.account===a).sort((x,y)=>x.time.localeCompare(y.time)||x.id.localeCompare(y.id)).at(-1)?.person}
function relations(){const keys=new Set([...state.events,...state.bindings].map(e=>e.person+':'+e.account));return [...keys].map(key=>{const [p,a]=key.split(':'),logs=state.events.filter(e=>e.person===p&&e.account===a).sort((x,y)=>x.time.localeCompare(y.time)||x.id.localeCompare(y.id)),binding=state.bindings.find(b=>b.person===p&&b.account===a),current=latest(a)===p;return {person:p,account:a,code:account(a).code,company:account(a).company,unionid:person(p).unionid,login:logs.length>0,manual:!!binding,blocked:blocked(p,a),count:logs.length,first:logs[0]?.time||null,last:logs.at(-1)?.time||null,current,binding:binding||null}})}
function view(){return {...state,relations:relations(),fieldDefinitions,accounts:state.accounts.map(a=>({...a,lastPerson:latest(a.id),loginPeople:[...new Set(state.events.filter(e=>e.account===a.id).map(e=>e.person))]}))}}

function preview(b){if(!['short','long'].includes(b.mode))fail('请选择短期或长期圈选');const input=text(b.codes,30000);const normalized=input.replace(/^\uFEFF/,'').split(/\r?\n/).filter(line=>!/^\s*"?(?:customer[ _]?code|code)"?\s*$/i.test(line)).join('\n');const codes=[...new Set(normalized.split(/[\s,，;；]+/).map(s=>s.trim().replace(/^"|"$/g,'')).filter(Boolean))];if(!codes.length)fail('请至少提供一个客户编码');if(codes.length>1000)fail('演示最多支持1000个编码');const exceptions=[],hits=new Map(),mapped=[];for(const code of codes){const matches=state.accounts.filter(a=>a.code===code);if(!matches.length){exceptions.push({code,reason:'未找到编码对应的EC账号'});continue}for(const a of matches){mapped.push({code,account:a.id,company:a.company});const ps=b.mode==='short'?[latest(a.id)].filter(Boolean):[...new Set(state.events.filter(e=>e.account===a.id).map(e=>e.person))];if(!ps.length)exceptions.push({code,account:a.id,reason:'没有可匹配的登录人'});for(const id of ps){const p=person(id);if(blocked(id,a.id)){exceptions.push({code,account:a.id,person:id,reason:'账号关系已停用'});continue}if(!p.reachable){exceptions.push({code,account:a.id,person:id,reason:'企微好友不可触达'});continue}if(!hits.has(id))hits.set(id,{person:id,name:p.name,externalId:p.externalId,sender:p.sender,accounts:[],codes:[]});const hit=hits.get(id);if(!hit.accounts.includes(a.id))hit.accounts.push(a.id);if(!hit.codes.includes(code))hit.codes.push(code)}}}
 const result={id:crypto.randomUUID(),revision:state.revision,time:new Date().toISOString(),mode:b.mode,codes,mapped,candidates:[...hits.values()],exceptions};snapshots.set(result.id,result);if(snapshots.size>100)snapshots.delete(snapshots.keys().next().value);return result}
function action(b){const actor=b.actor;if(b.action==='link-lead'||b.action==='unlink-lead'){
  const user=state.directory.users.find(u=>u.id===b.id),record=state.directory.records.find(r=>r.id===b.id);
  if(!user||!record)fail('对应关系不存在',404);
  if(b.version!==record.version)fail('对应关系已更新，请刷新后重试',409);
  if(b.action==='link-lead'){
    if(record.leadId)return view();
    if(!user.customerId)fail('该人员缺少 Customer ID，请先补充资料');
    const matches=state.reporting.leads.filter(l=>l.customerId===user.customerId);
    if(matches.length!==1)fail(matches.length?'匹配到多条线索，请先核对 Customer ID':'未找到对应线索，请等待同步后重试');
    const lead=matches[0];
    if(lead.unionid&&lead.unionid!==user.unionid)fail('该线索已关联其他人员，请先核对',409);
    lead.unionid=user.unionid;delete lead.unlinked;
    record.customerId=user.customerId;record.leadId=lead.id;
  }else{
    if(!record.leadId)return view();
    const lead=state.reporting.leads.find(l=>l.id===record.leadId);
    const shared=state.directory.records.some(r=>r.id!==record.id&&r.leadId===record.leadId);
    if(lead&&lead.unionid===user.unionid&&!shared){lead.unionid='';lead.unlinked=true;}
    record.customerId=null;record.leadId=null;
  }
  record.modifiedAt=new Date().toISOString();record.version++;
  commit(b.action==='link-lead'?'关联市场线索':'解绑对应关系',user.id,'仅更新当前线索关联；保留登录记录与已保存的群发流水',actor);
}else if(b.action==='bind'){pair(b);const reason=text(b.reason);if(state.bindings.some(x=>x.person===b.person&&x.account===b.account))return view();if(blocked(b.person,b.account))fail('关系已停用，请先恢复关系');state.bindings.push({id:crypto.randomUUID(),person:b.person,account:b.account,reason,time:new Date().toISOString(),actor:actor==='企微销售'?'企微销售':'后台管理员'});commit('新增人工绑定',`${b.person} ↔ ${b.account}`,reason,actor)}
 else if(b.action==='unbind'){pair(b);const existing=state.bindings.find(x=>x.person===b.person&&x.account===b.account);if(!existing)return view();const reason=text(b.reason);state.bindings=state.bindings.filter(x=>x!==existing);commit('解除人工绑定',`${b.person} ↔ ${b.account}`,reason+(hasLogin(b.person,b.account)?'；历史登录关系保留':''),actor)}
 else if(b.action==='block'||b.action==='restore'){pair(b);const reason=text(b.reason);if(!hasLogin(b.person,b.account)&&!state.bindings.some(x=>x.person===b.person&&x.account===b.account))fail('没有可操作的关系');state.blocked=state.blocked.filter(x=>!(x.person===b.person&&x.account===b.account));if(b.action==='block')state.blocked.push({person:b.person,account:b.account,reason,time:new Date().toISOString()});commit(b.action==='block'?'停用账号关系':'恢复账号关系',`${b.person} ↔ ${b.account}`,reason,actor)}
 else if(b.action==='login'){pair(b);const eventId=b.eventId?text(b.eventId,80):crypto.randomUUID();const existing=state.events.find(e=>e.id===eventId);if(existing){if(existing.person!==b.person||existing.account!==b.account)fail('事件ID已被其他登录记录使用',409);return view()}state.events.push({id:eventId,person:b.person,account:b.account,time:new Date().toISOString(),source:'模拟小程序登录'});commit('模拟登录',`${b.person} 登录 ${b.account}`,'不删除历史登录关系',actor)}
 else if(b.action==='config'){if(b.revision!==state.revision)fail('配置已发生变化，请刷新后重新保存',409);const c=b.config;if(!c||!['short','long'].includes(c.phase)||!c.cards||!Array.isArray(c.fields))fail('配置格式无效');const name=text(c.objectName,30);if(c.customerIdIdentity!==false)fail('CustomerID不能参与自然人身份归并');const valid=new Set(fieldDefinitions.map(f=>f.key));if(c.fields.some(k=>!valid.has(k))||fieldDefinitions.some(f=>f.required&&!c.fields.includes(f.key)))fail('字段配置不合法，公司、CustomerID和Customer Code必须保留');for(const key of ['market','manual','history','sf'])if(typeof c.cards[key]!=='boolean')fail('卡片开关无效');state.config={phase:c.phase,objectName:name,customerIdIdentity:false,cards:{market:c.cards.market,manual:c.cards.manual,history:c.cards.history,sf:c.cards.sf},fields:[...new Set(c.fields)]};commit('保存360展示配置',name,`阶段：${c.phase==='short'?'短期':'长期'}；启用${c.fields.length}个字段`,actor)}
 else if(b.action==='reachability'){const p=person(b.person);if(typeof b.reachable!=='boolean')fail('好友状态无效');p.reachable=b.reachable;commit('修改演示好友状态',p.name,b.reachable?'企微关系有效':'企微好友不可触达',actor)}
 else if(b.action==='task'){const existing=state.tasks.find(t=>t.snapshotId===b.snapshotId);if(existing)return {...view(),createdTask:existing};const snap=snapshots.get(b.snapshotId);if(!snap)fail('预览已失效，请重新生成',409);if(snap.revision!==state.revision)fail('关系或配置已更新，请重新生成名单',409);if(!Array.isArray(b.people)||!b.people.length)fail('请至少选择一位好友');const targets=[...new Set(b.people)];if(targets.some(id=>!snap.candidates.some(p=>p.person===id)))fail('名单包含预览之外的好友');const task={id:'DEMO-'+crypto.randomUUID().slice(0,8).toUpperCase(),snapshotId:snap.id,name:text(b.name,80),message:text(b.message,1000),mode:snap.mode,time:new Date().toISOString(),targets:snap.candidates.filter(p=>targets.includes(p.person)).map(p=>reportModel.snapshotTarget(p,state)),reportVersion:1,snapshotAt:new Date().toISOString(),status:'模拟完成',codes:snap.codes};state.tasks.unshift(task);commit('创建演示群发任务',task.id,`${targets.length}位好友，仅模拟，不发送消息`,actor);return {...view(),createdTask:task}}
 else if(b.action==='reset'){const oldRevision=state.revision;state=initialState();prepareDirectory();state.revision=oldRevision;snapshots.clear();commit('重置演示数据','全局','恢复X/Y/Z与账号A/B初始示例',actor)}else fail('不支持的操作');return view()}

  function loadState(){
    let saved;
    try{saved=localStorage.getItem(storageKey);}catch{fail('浏览器无法读取演示数据，请允许网站存储后重试',503);}
    try{state=saved?JSON.parse(saved):initialState();}catch{fail('已保存的演示数据无法读取，请清除此网站的存储后重试',503);}
    if(state.schema!==1||!state.reporting||!state.config)fail('演示数据版本不兼容，请清除此网站的存储后重试',503);
    prepareDirectory();
  }
  function commit(action,target,reason,actor='后台管理员'){
    state.revision++;
    state.audit.unshift({id:crypto.randomUUID(),time:new Date().toISOString(),actor:actor==='企微销售'?'企微销售':'后台管理员',action,target,reason:reason||''});
    try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{fail('未能保存操作，请检查浏览器存储空间后重试',503);}
  }
  function response(value,status=200){return new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8'}});}
  function request(path,options){
    try{
      loadState();
      const method=(options.method||'GET').toUpperCase();
      if(path==='/api/state'&&method==='GET')return response(view());
      if(method!=='POST'||!['/api/actions','/api/preview'].includes(path))fail('不支持的请求',405);
      if(!new Headers(options.headers).get('content-type')?.startsWith('application/json'))fail('仅支持JSON请求',415);
      if(typeof options.body!=='string')fail('请求格式无效');
      if(new TextEncoder().encode(options.body).length>65536)fail('请求过大',413);
      let body;try{body=JSON.parse(options.body);}catch{fail('请求格式无效');}
      if(!body||typeof body!=='object'||Array.isArray(body))fail('请求格式无效');
      return response(path==='/api/preview'?preview(body):action(body));
    }catch(error){return response({error:error.status?error.message:'演示数据暂时不可用，请刷新后重试'},error.status||500);}
  }
  const nativeFetch=window.fetch.bind(window);
  window.fetch=function(input,options={}){
    const url=new URL(typeof input==='string'?input:input.url,location.href);
    if(url.origin!==location.origin||!['/api/state','/api/actions','/api/preview'].includes(url.pathname))return nativeFetch(input,options);
    // Serialize changes across frames and tabs before reading the latest stored version.
    if(navigator.locks)return navigator.locks.request(storageKey,()=>request(url.pathname,options));
    return Promise.resolve(response({error:'请使用新版 Chrome、Edge 或 Safari 打开演示。'},503));
  };
})();
