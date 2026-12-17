(function(root){
  'use strict';
  const unique=values=>[...new Set(values.filter(v=>v!==null&&v!==undefined&&v!==''))];
  const deliveryLabels={sent:'已发送',pending:'待执行',failed:'发送失败',unknown:'回执待同步'};
  const personKey=t=>(t.corpId||'demo-corp')+':'+(t.unionid||t.externalId||t.id||'');
  const leadPeople=lead=>lead.unlinked?[]:Array.isArray(lead.unionids)?unique(lead.unionids):lead.unionid?[lead.unionid]:[];
  const hasCompanyCode=company=>String(company.code??'').trim()!=='';
  const companyFields=['customerStatus','companyStatus','owner','channel'];
  const customerStatusValues=['Active','Sleep','Dead'];
  function prepareCompanyDetails(directory){
    let changed=false;
    for(const company of directory.companies){
      const match=/^COMPANY_([A-L])$/.exec(company.id||'');
      if(!match||company.code!=='CODE_'+match[1])continue;
      const i=match[1].charCodeAt(0)-65;
      const example={customerStatus:customerStatusValues[Math.floor(i/3)%3],companyStatus:i===11?'停用':'正常',owner:['销售示例','张敏','李晨'][i%3],channel:['烘焙','餐饮','经销商','酒店','零售','经销商','餐饮','经销商','餐饮','零售','餐饮','烘焙'][i]};
      for(const field of companyFields)if(company[field]===undefined){company[field]=example[field];changed=true;}
    }
    // Add missing display fields without rebuilding saved recipients or delivery results.
    for(const task of directory.tasks)for(const company of task.ledger?.companies||[]){
      const source=directory.companies.find(c=>c.id===company.id&&c.code===company.code);
      for(const field of companyFields)if(company[field]===undefined&&source?.[field]!==undefined){company[field]=source[field];changed=true;}
    }
    // Replace only the obsolete seed labels; keep edited attributes and historical delivery facts.
    for(const company of [...directory.companies,...directory.tasks.flatMap(task=>task.ledger?.companies||[])]){
      const match=/^COMPANY_([A-L])$/.exec(company.id||'');
      if(!match||company.code!=='CODE_'+match[1])continue;
      const i=match[1].charCodeAt(0)-65;
      if(company.customerStatus===(i%3===2?'潜在客户':'正式客户')){company.customerStatus=customerStatusValues[Math.floor(i/3)%3];changed=true;}
    }
    return changed;
  }
  function coverage(ledger){
    const companies=ledger.companies.filter(hasCompanyCode);
    const count=rows=>unique(rows.map(c=>String(c.code).trim())).length;
    return {expected:count(companies.filter(c=>c.users.some(u=>u.sent||(u.delivery&&u.delivery!=='not_targeted')))),actual:count(companies.filter(c=>c.sent))};
  }
  // A category is a complete token inside paired Chinese or English parentheses.
  function taskCategory(name){
    const m=String(name||'').match(/（\s*(正式_促销|测试-促销)\s*）|\(\s*(正式_促销|测试-促销)\s*\)/u);
    return m?(m[1]||m[2]):'-';
  }
  function bindingIdentity(item){
    if(!item)return '';
    const uid=String(item.unionid||'').trim();
    if(uid)return 'union:'+uid;
    const ext=String(item.externalUserId||item.externalId||'').trim(),corp=String(item.corpId||'').trim();
    return corp&&ext?'wecom:'+JSON.stringify([corp,ext]):'';
  }
  function isBound(r){return Boolean(r&&['automatic','manual'].includes(r.bindingStatus)&&bindingIdentity(r));}
  function sameCustomer(a,b){
    const ka=bindingIdentity(a),kb=bindingIdentity(b);
    if(!ka||!kb)return false;
    if(ka===kb)return true;
    if(a.unionid&&b.unionid)return false;
    return Boolean(a.corpId&&a.corpId===b.corpId&&(a.externalUserId||a.externalId)&&(a.externalUserId||a.externalId)===(b.externalUserId||b.externalId));
  }
  // Look up a customer in an account's active rows. A seller is never part of either key.
  const externalKey=c=>{
    const id=String(c?.externalUserId||c?.externalId||'').trim(),corp=String(c?.corpId||'').trim();
    return id&&corp?JSON.stringify([corp,id]):'';
  };
  function matchingBinding(records,customerId,customer){
    const account=String(customerId??'').trim();
    if(!account||!customer)return null;
    const rows=records.filter(r=>isBound(r)&&String(r.customerId??'').trim()===account);
    const uid=String(customer.unionid||'').trim();
    const byUnion=uid&&rows.find(r=>String(r.unionid||'').trim()===uid);
    if(byUnion)return byUnion;
    const ext=externalKey(customer);
    return ext&&rows.find(r=>externalKey(r)===ext)||null;
  }
  const duplicateMessage='该用户已被关联，不能再次关联';
  const friendKey=person=>(person.corpId||'demo-corp')+':'+person.externalId;
  // Work from the task snapshot, never from today's contacts or the number of EC accounts.
  function friendCounts(targets,roster){
    const selected=new Set(),sent=new Set();
    for(const target of targets){
      if(!target.externalId||target.isFriend===false)continue;
      const key=friendKey(target);
      if(!roster.has(key))continue;
      selected.add(key);
      if(target.delivery==='sent')sent.add(key);
    }
    return {selectedFriends:selected.size,sentFriends:sent.size};
  }
  function prepareMeetingReports(directory){
    let changed=false;
    const friends=new Set(directory.contacts.filter(c=>c.externalId&&c.isFriend!==false).map(friendKey));
    for(const task of directory.tasks){
      // Save the friend roster at selection so later contact changes cannot rewrite this task.
      if(!Array.isArray(task.friendKeys)){
        task.friendKeys=unique(task.targets.filter(t=>t.externalId&&t.isFriend!==false&&
          (t.isFriend===true||friends.has(friendKey(t)))).map(friendKey));
        changed=true;
      }
      if(!task.categoryExampleVersion){
        const sample=/^SAMPLE-(\d+)$/.exec(task.id);
        if(sample){
          const i=Number(sample[1])-1,original=['新品资料定向推送','客户关怀与服务回访','节前备货提醒','产品资料补充通知','会员权益更新'][i%5]+'（'+['一','二','三'][Math.floor(i/5)]+'）';
          if(task.name===original&&i>=0&&i<15){
            const next=original.slice(0,-3)+['','第二期','第三期'][Math.floor(i/5)]+['（正式_促销）','(测试-促销)','（一）','','（正式_促销）'][i%5];
            if(task.attachment?.title===original+'资料')task.attachment.title=next+'资料';
            if(task.ledger?.name===original)task.ledger.name=next;
            task.name=next;
          }
        }
        task.categoryExampleVersion=1;changed=true;
      }
      if(task.meetingMetricsVersion===1)continue;
      task.messageType=task.messageType||(/关怀|回访/.test(task.name)?'客户关怀':/备货|权益/.test(task.name)?'促销活动':/新品|冬季/.test(task.name)?'趋势报告':'产品资讯');
      if(/^SAMPLE-/.test(task.id)&&!task.attachment)task.attachment={type:'link',title:task.name+'资料',description:'SCRM 短链接点击示例'};
      task.clickTracking=Boolean(task.attachment?.type==='link');
      if(!task.clicks)task.clicks=task.clickTracking?taskRows(directory,task).filter(r=>r.target.delivery==='sent').filter((r,i)=>i%3===0).map(r=>({personKey:r.key,time:r.target.deliveryTime,source:'SCRM 短链接点击示例'})):[];
      for(const company of task.ledger?.companies||[])for(const [i,user] of company.users.entries()){
        if(!user.role)user.role=['Admin','采购','Chef'][i%3];
      }
      task.conversionStatus='pending-source';task.meetingMetricsVersion=1;changed=true;
    }
    return changed;
  }
  function taskCompanies(task,owner=''){
    const clicked=new Set((task.clicks||[]).map(c=>c.personKey));
    const roster=new Set(task.friendKeys||[]);
    const targetsByUser=new Map();
    for(const t of task.targets){
      if(owner&&t.sender!==owner)continue;
      const key=personKey(t);
      if(!targetsByUser.has(key))targetsByUser.set(key,[]);
      targetsByUser.get(key).push(t);
    }
    return task.ledger.companies.filter(hasCompanyCode).map(company=>{
      const users=company.users.filter(u=>u.delivery!=='not_targeted').flatMap(user=>{
        const receipts=targetsByUser.get(user.key)||[];
        if(!receipts.length)return [];
        const receipt=receipts.find(t=>t.delivery==='sent')||receipts.find(t=>t.delivery==='failed')||receipts[0];
        const sent=receipts.some(t=>t.delivery==='sent');
        return [{...user,sent,delivery:receipt.delivery,senders:unique(receipts.map(t=>t.sender)),clicked:task.clickTracking?(sent&&clicked.has(user.key)):null}];
      });
      const coveredUsers=users.filter(u=>u.sent).length;
      const counts=friendCounts(users.flatMap(u=>targetsByUser.get(u.key)),roster);
      return {...company,...counts,users,sent:coveredUsers>0,coveredUsers,taskOwners:unique(users.flatMap(u=>u.senders)),expectedUsers:users.length,
        linkedCustomers:unique(users.flatMap(u=>u.customerIds)).length,successRate:users.length?coveredUsers/users.length:null,
        clickedUsers:task.clickTracking?users.filter(u=>u.clicked).length:null};
    }).filter(c=>c.users.length);
  }
  function taskMetrics(task){
    const recipients=new Map();
    for(const target of task.targets){const key=personKey(target),existing=recipients.get(key);if(!existing||target.delivery==='sent')recipients.set(key,target);}
    const successful=[...recipients.values()].filter(t=>t.delivery==='sent').length;
    const clicks=new Set((task.clicks||[]).map(c=>c.personKey).filter(key=>recipients.get(key)?.delivery==='sent'));
    const companies=taskCompanies(task);
    const counts=friendCounts(task.targets,new Set(task.friendKeys||[]));
    return {...counts,addedFriends:counts.selectedFriends,accounts:unique(task.targets.map(t=>t.sender)).length,recipients:recipients.size,linkedCustomers:unique(companies.flatMap(c=>c.users.flatMap(u=>u.customerIds))).length,
      successful,successRate:recipients.size?successful/recipients.size:null,clicked:task.clickTracking?clicks.size:null,ctr:task.clickTracking&&successful?clicks.size/successful:null};
  }
  function bindingOverview(state){
    const companies=new Map(),companyCodes=new Map();
    for(const company of state.reporting.companies){
      const code=String(company.code??'').trim();
      if(!code)continue;
      companyCodes.set(company.id,code);
      if(!companies.has(code))companies.set(code,{code,name:company.name,automatic:new Set(),manual:new Set()});
    }
    const users=new Map(state.directory.users.map(user=>[user.id,user]));
    for(const record of state.directory.records){
      const identity=bindingIdentity(record),company=companies.get(companyCodes.get(users.get(record.id)?.companyId));
      // Use the current binding, not the source person's UnionID retained after unbinding.
      if(company&&isBound(record))company[record.bindingStatus].add(identity);
    }
    const rows=[...companies.values()].map(company=>{
      const automatic=company.automatic.size,manual=company.manual.size;
      return {code:company.code,name:company.name,users:new Set([...company.automatic,...company.manual]).size,automatic,manual,mode:automatic&&manual?'mixed':automatic?'automatic':manual?'manual':'unbound'};
    });
    return {companies:rows,total:rows.length,bound:rows.filter(c=>c.users>0).length,automatic:rows.filter(c=>c.automatic>0).length,manual:rows.filter(c=>c.manual>0).length,mixed:rows.filter(c=>c.mode==='mixed').length,unbound:rows.filter(c=>c.mode==='unbound').length};
  }
  function demoData(){
    const contacts=['X','Y','Z','W','Q','R'].map((id,index)=>({id,name:id+' 好友',phone:'138****100'+(index+1),email:id.toLowerCase()+'@example.com',uid:'uid-'+id,corpId:'demo-corp',externalId:'wm-'+id,unionid:id==='R'?'':'ui-'+id,sender:'销售示例'}));
    const companies=[
      {id:'COMPANY_A',code:'CODE_A',name:'示例烘焙公司 A',customerIds:['A','A2']},
      {id:'COMPANY_B',code:'CODE_B',name:'示例餐饮公司 B',customerIds:['B']},
      {id:'COMPANY_C',code:'CODE_C',name:'示例食品公司 C',customerIds:['C']}
    ];
    const leads=[['X','A'],['Y','A2'],['Z','B'],['W','C']].map(([id,customerId])=>({id:'LEAD-'+id,unionid:'ui-'+id,customerId}));
    const target=(id,delivery,deliveryTime=null)=>({...contacts.find(p=>p.id===id),delivery,deliveryTime});
    const tasks=[
      {id:'WECOM-001',name:'冬季烘焙产品资讯',time:'2026-11-30T02:00:00.000Z',message:'您好，本期烘焙产品资讯已更新。欢迎了解奶油、黄油与芝士的应用方案，详情请联系您的专属销售。',attachment:{type:'link',title:'冬季烘焙应用方案',description:'产品资讯与应用建议 · 示例链接卡片'},targets:[target('X','sent','2026-11-30T02:05:00.000Z'),target('Y','pending')]},
      {id:'WECOM-002',name:'餐饮客户月末关怀',time:'2026-11-29T06:30:00.000Z',message:'您好，月末备货计划开始啦。如需了解餐饮产品库存及配送安排，请联系专属销售。',targets:[target('Z','failed')]},
      {id:'WECOM-003',name:'客户资料核对提醒',time:'2026-11-28T01:30:00.000Z',message:'您好，请协助核对公司及账号资料，以便提供产品与服务资讯。',targets:[target('Q','sent','2026-11-28T01:35:00.000Z'),target('R','sent','2026-11-28T01:36:00.000Z')]}
    ];
    const companyNames=['示例烘焙公司 A','示例餐饮公司 B','示例食品公司 C','示例酒店公司 D','示例零售公司 E','示例供应链公司 F','示例咖啡公司 G','示例商贸公司 H','示例连锁公司 I','示例食品公司 J','示例餐饮公司 K','示例烘焙公司 L'];
    const names=['张晨','李欣','王宁','陈悦','刘洋','赵敏','周航','吴桐','徐佳','孙睿','胡静','郑凯'];
    for(let i=0;i<companyNames.length;i++){
      const letter=String.fromCharCode(65+i);
      let company=companies.find(c=>c.code==='CODE_'+letter);
      if(!company){company={id:'COMPANY_'+letter,code:'CODE_'+letter,name:companyNames[i],customerIds:[]};companies.push(company);}
      const existing=leads.filter(l=>company.customerIds.includes(l.customerId)).length;
      for(let j=existing;j<12;j++){
        const suffix=letter+String(j+1).padStart(2,'0'),id='USER-'+suffix,customerId='CUST-'+suffix;
        contacts.push({id,name:names[j],phone:'139****'+String((i+1)*100+j+1).padStart(4,'0'),email:suffix.toLowerCase()+'@example.com',uid:'uid-'+suffix,corpId:'demo-corp',externalId:'wm-'+suffix,unionid:'ui-'+suffix,sender:'销售示例'});
        leads.push({id:'LEAD-'+suffix,unionid:'ui-'+suffix,customerId});company.customerIds.push(customerId);
      }
    }
    const subjects=['新品资料定向推送','客户关怀与服务回访','节前备货提醒','产品资料补充通知','会员权益更新'];
    for(let batch=0;batch<3;batch++)for(let stateIndex=0;stateIndex<5;stateIndex++){
      const state=['sent','partial','pending','failed','unknown'][stateIndex],index=batch*5+stateIndex;
      const minute=50-stateIndex*10;
      const sentAt=`2026-11-${30-batch}T03:${minute+2}:00.000Z`,createdAt=`2026-11-${30-batch}T03:${minute}:00.000Z`;
      const targets=[];
      for(let offset=0;offset<6;offset++){
        const company=companies[(batch*3+offset)%companies.length];
        const ids=leads.filter(l=>company.customerIds.includes(l.customerId)).map(l=>l.unionid);
        contacts.filter(p=>ids.includes(p.unionid)).slice(0,8).forEach((p,j)=>{
          const delivery=state==='partial'?(offset<3&&j<4?'sent':['pending','failed','unknown'][j%3]):state;
          targets.push({...p,delivery,deliveryTime:delivery==='sent'?sentAt:null});
        });
      }
      tasks.push({id:'SAMPLE-'+String(index+1).padStart(3,'0'),name:subjects[stateIndex]+'（'+['一','二','三'][batch]+'）',time:createdAt,message:'您好，'+subjects[stateIndex]+'信息已更新。本期提供产品资料、应用建议及服务安排，请查收；如有需要，请联系您的专属销售。',targets});
    }
    const directory={sampleVersion:2,companies,leads,contacts,tasks,companySource:'市场线索－公司',syncedAt:'2026-11-30T04:00:00.000Z'};
    prepareCompanyDetails(directory);saveLedgers(directory);prepareMeetingReports(directory);return directory;
  }
  function resolve(target,directory){
    // Historical data without a relationship snapshot uses the original lead match.
    // For new tasks resolve both source types from the effective view at selection time.
    if(!bindingIdentity(target))return {matches:[],issues:['缺少客户身份信息']};
    const leads=directory.bindingRecords
      ?directory.bindingRecords.filter(r=>isBound(r)&&sameCustomer(target,r))
        .map(r=>({id:r.leadId||r.id,customerId:r.customerId}))
      :directory.leads.filter(l=>target.unionid&&leadPeople(l).includes(target.unionid));
    if(!leads.length)return {matches:[],issues:[target.unionid?'UnionID 未匹配到有效关联':'外部联系人未匹配到有效绑定']};
    const matches=[],issues=[];
    for(const lead of leads){
      if(!lead.customerId){issues.push('线索缺少 Customer ID');continue;}
      const records=directory.companies.filter(c=>(c.customerIds||[]).includes(lead.customerId));
      if(!records.length){issues.push('Customer ID 未匹配到公司对象');continue;}
      if(records.some(c=>!hasCompanyCode(c))){issues.push('公司对象缺少 Customer Code');continue;}
      const codes=unique(records.map(c=>c.code));
      if(codes.length!==1){issues.push('Customer ID 对应多个 Customer Code，需核对');continue;}
      const companies=directory.companies.filter(c=>c.code===codes[0]);
      if(unique(companies.map(c=>c.name)).length>1){issues.push('Customer Code 对应不同公司信息，需核对');continue;}
      const company=companies[0];
      if(!matches.some(m=>m.leadId===lead.id&&m.companyCode===company.code))matches.push({leadId:lead.id,customerId:lead.customerId,companyCode:company.code,company:company.name});
    }
    return {matches,issues:unique(issues)};
  }
  function linkedLeads(directory){
    return directory.leads.filter(lead=>!lead.unlinked).flatMap(lead=>{
      const unionids=leadPeople(lead);
      return (unionids.length?unionids:['']).map(unionid=>{
      const person=unionid?directory.contacts.find(p=>p.unionid===unionid):null;
      const companies=lead.customerId?directory.companies.filter(c=>(c.customerIds||[]).includes(lead.customerId)):[];
      const codes=unique(companies.map(c=>c.code)),names=unique(companies.map(c=>c.name));
      const matched=codes.length===1&&names.length<=1&&companies.every(c=>c.code);
      const personCompany=directory.companies.find(c=>c.id===person?.companyId);
      return {id:lead.id,unionid,name:person?.name??lead.name??'',phone:person?.phone??lead.phone??'',company:personCompany?.name||(matched?(names[0]||''):companies.length?'待核对':''),customerId:lead.customerId||'',customerCode:matched?codes[0]:''};
      });
    });
  }
  function taskRows(directory,task){
    const recipients=new Map();
    task.targets.forEach((target,index)=>{
      const key=target.unionid||target.externalId||target.id?personKey(target):'unidentified-'+index;
      const previous=recipients.get(key);
      // A successful receipt remains authoritative when another sender has not sent.
      if(!previous||previous.delivery!=='sent'||(target.delivery==='sent'&&(target.deliveryTime||'')>(previous.deliveryTime||'')))recipients.set(key,target);
    });
    return [...recipients].map(([key,target])=>({key,target,...resolve(target,directory)}));
  }
  function userRecord(person,matches,receipt){
    return {key:personKey(person),name:person.name||'',phone:person.phone||'',email:person.email||'',uid:person.uid||'',unionid:person.unionid||'',customerIds:unique(matches.map(m=>m.customerId)),sent:receipt?.target.delivery==='sent',delivery:receipt?.target.delivery||'not_targeted',deliveryTime:receipt?.target.deliveryTime||null};
  }
  function buildLedger(directory,task){
    const rows=taskRows(directory,task);
    const people=new Map(directory.contacts.map(p=>[personKey(p),p]));
    for(const row of rows)people.set(row.key,{...row.target,...people.get(row.key)});
    const companies=directory.companies.filter(hasCompanyCode).map((company,index)=>{
      const users=[];
      for(const person of people.values()){
        const matches=resolve(person,directory).matches.filter(m=>company.code&&m.companyCode===company.code);
        if(matches.length)users.push(userRecord(person,matches,rows.find(r=>r.key===personKey(person))));
      }
      return {id:company.id||company.code||'missing-'+index,name:company.name,code:company.code||'',...Object.fromEntries(companyFields.map(field=>[field,company[field]||''])),users,sent:users.some(u=>u.sent),coveredUsers:users.filter(u=>u.sent).length};
    });
    const counts={};for(const row of rows){const status=row.target.delivery in deliveryLabels?row.target.delivery:'unknown';counts[status]=(counts[status]||0)+1;}
    const successful=counts.sent||0;
    const status=!rows.length?'pending':successful===rows.length?'sent':successful?'partial':counts.pending?'pending':counts.unknown?'unknown':'failed';
    const sentTimes=rows.filter(r=>r.target.delivery==='sent').map(r=>r.target.deliveryTime).filter(Boolean).sort();
    return {version:1,recordedAt:directory.syncedAt||directory.pulledAt||new Date().toISOString(),companies,coveredCompanies:unique(companies.filter(c=>c.sent).map(c=>c.code)).length,status,sendTime:task.sendTime||sentTimes[0]||null,counts,unmatched:rows.filter(r=>!r.matches.length).map(r=>({...userRecord({...r.target,...people.get(r.key)},[],r),issues:r.issues}))};
  }
  function saveLedgers(directory,bindingRecords){
    let changed=false;
    const snapshot={...directory,bindingRecords};
    // Later changes of account or seller cannot modify a saved campaign.
    for(const task of directory.tasks)if(!task.ledger){task.ledger=buildLedger(snapshot,task);changed=true;}
    return changed;
  }
  const taskStatusLabels={sent:'已发送',partial:'部分发送',pending:'待发送',failed:'发送失败',unknown:'待同步'};
  function snapshotTarget(target,state) {
    const associations=state.accounts.flatMap(account=>{
      if(state.blocked.some(r=>r.person===target.person&&r.account===account.id))return [];
      const sources=[];
      if(state.events.some(e=>e.person===target.person&&e.account===account.id))sources.push('历史登录');
      if(state.manualBindings?.some(r=>isBound(r)&&r.customerId===account.id&&sameCustomer(r,state.people.find(c=>c.id===target.person))))sources.push('人工绑定');
      if(!sources.length)return [];
      return [{leadId:account.leadId||'DEMO-LEAD-'+account.id,customerId:account.id,customerCode:account.code||'',company:account.company||'',sfContactId:account.sfContactId||'',salesName:account.salesName||'',salesId:account.salesId||'',salesOffice:account.salesOffice||'',region:account.region||'待同步',leadStatus:account.status||'待同步',sources,matched:target.accounts.includes(account.id)}];
    });
    return {...target,corpId:'demo-corp',associations,delivery:'unknown',deliveryTime:null,issue:associations.length?'':'没有有效关联线索'};
  }
  const model={matchingBinding,bindingIdentity,sameCustomer,isBound,duplicateMessage,taskCategory,prepareMeetingReports,taskCompanies,taskMetrics,demoData,resolve,linkedLeads,taskRows,buildLedger,saveLedgers,deliveryLabels,taskStatusLabels,personKey,snapshotTarget,hasCompanyCode,prepareCompanyDetails,coverage,bindingOverview,customerStatusValues};
  if(typeof module!=='undefined')module.exports=model;else root.ReportModel=model;
})(globalThis);
