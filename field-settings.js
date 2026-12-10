'use strict';
let fieldSettingsDraft=null,fieldSettingsSaving=false;
const fieldSettingsFilter={keyword:'',group:'',visible:''};
function fieldSettingsPage(){
  if(!fieldSettingsDraft||!fieldSettingsDraft.dirty){
    fieldSettingsDraft={fields:new Set(data.config.fields),revision:data.revision,dirty:false};
  }
  const draft=fieldSettingsDraft,filter=fieldSettingsFilter;
  const groups=[...new Set(data.fieldDefinitions.map(f=>f.group))];
  const rows=data.fieldDefinitions.filter(f=>(!filter.group||f.group===filter.group)&&textMatches([f.label],filter.keyword)&&(!filter.visible||(filter.visible==='yes')===draft.fields.has(f.key)));
  return `<section class="panel field-settings" id="field-settings-panel"><header class="field-settings-heading"><div><h2>账号资料字段</h2><p>字段来源：市场线索（自动同步）</p></div><span>自动同步线索字段</span></header><p class="field-settings-note">字段列表自动同步自市场线索，无需手动添加，不支持新增自定义字段。管理员只需设置是否在企微侧边栏显示，选择「是」显示、选择「否」隐藏，保存后生效。</p><form class="report-filters" onsubmit="event.preventDefault();filterProfileFields()"><label>字段名称<input id="field-keyword" type="search" placeholder="搜索已有字段" value="${esc(filter.keyword)}"></label><label>字段分组<select id="field-group"><option value="">全部分组</option>${groups.map(group=>`<option ${group===filter.group?'selected':''}>${esc(group)}</option>`).join('')}</select></label><label>是否在企微侧边栏显示<select id="field-visible"><option value="">全部</option><option value="yes" ${filter.visible==='yes'?'selected':''}>是</option><option value="no" ${filter.visible==='no'?'selected':''}>否</option></select></label><div class="report-filter-actions"><button class="primary" data-zq-button="primary">查询</button><button type="button" data-zq-button onclick="resetFieldFilter()">重置筛选</button></div></form>${table(['字段名称','字段分组','字段类型','字段来源','是否在企微侧边栏显示'],rows.map(f=>[esc(f.label),esc(f.group),esc(f.type),esc(f.source),`<select class="field-visibility" data-field-key="${esc(f.key)}" aria-label="${esc(f.label)}：是否在企微侧边栏显示" onchange="changeProfileField(this)" ${fieldSettingsSaving?'disabled':''}><option value="yes" ${draft.fields.has(f.key)?'selected':''}>是</option><option value="no" ${!draft.fields.has(f.key)?'selected':''}>否</option></select>`]),'没有符合条件的字段。')}<footer class="field-settings-footer"><div><span>共 ${data.fieldDefinitions.length} 个已有字段，显示 <strong id="enabled-field-count">${draft.fields.size}</strong> 个</span><p id="field-save-status" role="status">${draft.dirty?'有未保存的修改':'修改显示设置后，点击保存配置。'}</p><p id="field-save-error" role="alert"></p></div><div><button data-zq-button onclick="discardFieldChanges()" ${fieldSettingsSaving?'disabled':''}>取消修改</button><button class="primary" id="save-field-settings" data-zq-button="primary" onclick="saveProfileFields()" ${!draft.dirty||fieldSettingsSaving?'disabled':''}>${fieldSettingsSaving?'正在保存…':'保存配置'}</button></div></footer></section>`;
}
function filterProfileFields(){Object.assign(fieldSettingsFilter,{keyword:$('field-keyword').value.trim(),group:$('field-group').value,visible:$('field-visible').value});render();}
function resetFieldFilter(){Object.assign(fieldSettingsFilter,{keyword:'',group:'',visible:''});render();}
function changeProfileField(input){
  if(input.value==='yes')fieldSettingsDraft.fields.add(input.dataset.fieldKey);else fieldSettingsDraft.fields.delete(input.dataset.fieldKey);
  fieldSettingsDraft.dirty=true;
  $('enabled-field-count').textContent=fieldSettingsDraft.fields.size;
  $('field-save-status').textContent='有未保存的修改';$('field-save-error').textContent='';$('save-field-settings').disabled=false;
}
async function discardFieldChanges(){try{data=await request('/api/state');fieldSettingsDraft=null;render();}catch(error){$('field-save-error').textContent=error.message;}}
async function saveProfileFields(){
  if(fieldSettingsSaving||!fieldSettingsDraft?.dirty)return;
  const draft=fieldSettingsDraft;fieldSettingsSaving=true;render();
  try{
    data=await request('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'field-config',revision:draft.revision,fields:[...draft.fields]})});
    fieldSettingsDraft=null;fieldSettingsSaving=false;render();toast('字段配置已保存，企微侧边栏已同步更新。');
  }catch(error){fieldSettingsSaving=false;render();$('field-save-error').textContent=error.message;}
}
