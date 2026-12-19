import {lessons,commands,own,head,history,ordered,unstaged,staged,tree,sync,seed,run,judge,advice,teammate,validFile} from './git.mjs'
import {icon,alien,fileIcon,pixelFlag} from './icons.mjs'

const $=sel=>document.querySelector(sel), $$=sel=>Array.from(document.querySelectorAll(sel))
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const fmt=t=>esc(t).replace(/\|([^|]+)\|/g,'<code>$1</code>')
const num=i=>String(i+1).padStart(2,'0')
const storeName='gitquest:tw:v1'
const load=()=>{try{return JSON.parse(localStorage.getItem(storeName))}catch{return null}}
const initial={level:0,last:0,won:[],sessions:{},sound:false}
const data=load()||initial
function save(){
  try{localStorage.setItem(storeName,JSON.stringify(data))}catch{if(!storeWarn){notify('瀏覽器無法儲存，這次進度只留在本頁。');storeWarn=true}}
}
let storeWarn=false,session,s,level,recallIndex,draft='',timer,ctx
const cmd=$('#command'),output=$('#output'),screen=$('#screen'),repo=$('#repository'),modal=$('#overlay')
$$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
$('#miniAlien').innerHTML=alien
function notify(str){
  const el=$('#toast');el.textContent=str;el.classList.add('show');clearTimeout(timer)
  timer=setTimeout(()=>el.classList.remove('show'),2400)
}
function play(tone){
  if(!data.sound)return
  try{
    ctx||=new AudioContext();if(ctx.state==='suspended')ctx.resume()
    const freqs=tone==='pass'?[523,659,784,1046]:tone==='error'?[246,196]:[587,784]
    for(const [i,freq] of freqs.entries()){
      const osc=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime+i*.075
      osc.type='triangle';osc.frequency.value=freq;vol.gain.setValueAtTime(.07,t)
      vol.gain.exponentialRampToValueAtTime(.001,t+.15)
      osc.connect(vol).connect(ctx.destination);osc.start(t);osc.stop(t+.16)
    }
  }catch{notify('瀏覽器目前無法播放音效')}
}
function soundIcon(){
  const el=$('#audio');el.innerHTML=icon(data.sound?'sound':'mute')
  el.title=data.sound?'關閉音效':'開啟音效';el.setAttribute('aria-label',el.title)
}
$('#audio').onclick=()=>{data.sound=!data.sound;soundIcon();play();save();notify(data.sound?'音效已開啟':'音效已關閉')}
soundIcon()
function side(){
  $('#count').textContent=data.won.length
  $('.track').setAttribute('aria-valuenow',data.won.length)
  $('#fill').style.width=(data.won.length/8*100)+'%'
  $('#lessonList').innerHTML=[...new Set(lessons.map(l=>l.group))].map(g=>`<div class="group"><h3>${g}</h3>${lessons.map((l,i)=>{
    if(l.group!==g)return ''
    const done=data.won.includes(i)
    return `<button data-level="${i}" class="level ${i===level?'current':''} ${done?'done':''}" ${i===level?'aria-current="step"':''} aria-label="第 ${i+1} 關 ${l.name}${done?' 已完成':''}"><span class="num">${done?icon('check',16):num(i)}</span>${l.name}${i===level?'<i class="play"></i>':''}</button>`
  }).join('')}</div>`).join('')
  for(const id of ['guided','free']){
    const b=$('#'+id),active=(id==='free')===(level<0)
    b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)
  }
}
function hero(){
  const free=level<0,l=lessons[level],done=session.pass
  const alt=level===7?(data.won.length===8?'完成回顧':'繼續練習'):'下一關'
  const tag=free?'SANDBOX':'LEVEL '+num(level)
  const title=free?'自由練習場':l.name
  let task=free?'編輯檔案，自由測試 Git 指令。到「遠端同步」可模擬隊友提交。':l.task
  if(done)task=l.win
  if(!done&&level===5&&s.branch==='main')task='已切回 |main|！現在把 |feature| 合併到目前分支。'
  $('#mission').innerHTML=`<div class="moon"></div><div class="kicker">${done?icon('check',20):pixelFlag} ${tag}<span>${free?'模擬環境':done?'關卡完成':l.group}</span></div>
    <h1>${title}</h1><p class="task">${fmt(task)}</p>
    <div class="actions">
    ${free?`<button class="btn primary" id="edit">${icon('pencil',17)}編輯檔案</button>`:done?`<button class="btn primary" id="next">${icon(level===7?'trophy':'flag',18)}${alt}</button>`:`<button class="btn primary" id="hint">${icon('bulb')}查看提示</button>`}
    <button class="btn" id="reset">${icon('reset',17)}${free?'重設環境':'重設關卡'}</button></div>`
  if(free)$('#edit').onclick=()=>fileList()
  else if(done)$('#next').onclick=()=>level===7?data.won.length===8?finish():select(lessons.findIndex((l,i)=>!data.won.includes(i))):select(level+1)
  else $('#hint').onclick=hint
  $('#reset').onclick=()=>{
    if(free&&session.entries.length){
      dialog('重設自由練習',`<div class="modalText">將清除自由練習中的檔案修改、分支和指令紀錄。各關卡的進度會保留。</div>
      <div class="actions"><button class="btn primary" id="confirmReset">確認重設</button><button class="btn" id="cancel">取消</button></div>`)
      $('#confirmReset').onclick=()=>{closeModal();reset()};$('#cancel').onclick=closeModal
    }else reset()
  }
}
function reset(){
  delete data.sessions[level];select(level)
  notify(level<0?'已重設自由練習環境':'已重設第 '+(level+1)+' 關的檔案和分支')
}
function startSession(i){
  return {repo:seed(i),view:i<3?'files':i<6?'graph':'remote',entries:[],commands:[],pass:false,cleared:false}
}
function select(i,first=false){
  level=i;data.level=i;if(i>=0)data.last=i
  session=data.sessions[i]??=startSession(i)
  s=session.repo;recallIndex=session.commands.length;draft=''
  cmd.value='';updateField();drawer(false)
  side();hero();renderRepo();renderAll()
  if(!first){window.scrollTo({top:0});focusDesktop();save()}
}
$('#guided').onclick=()=>{if(level<0)select(data.last);else if(matchMedia('(max-width: 960px)').matches)drawer(true)}
$('#free').onclick=()=>select(-1)
function drawer(show){
  document.body.classList.toggle('drawer',show)
  $('#menu').setAttribute('aria-expanded',String(show))
  $('#menu').setAttribute('aria-label',show?'關閉課程選單':'打開課程選單')
  $('#menu').innerHTML=icon(show?'x':'menu',22)
}
$('#menu').onclick=()=>drawer(!document.body.classList.contains('drawer'))
$('#cover').onclick=()=>drawer(false)
$('#lessonList').onclick=e=>{const b=e.target.closest('[data-level]');if(b)select(+b.dataset.level)}
function prompt(branch){
  return `<div class="prompt">${icon('folder',17)}~/my-project <span class="branchName">${icon('branch',16)}${esc(branch)}</span></div>`
}
function drawEntry(r){
  if(r.hint)return `<div class="hintMsg"><strong>${icon('bulb',17)}過關提示</strong>${esc(r.text)}${r.suggestion?pasteButton(r.suggestion):''}</div>`
  return `<div class="entry">${r.input?prompt(r.branch)+`<div class="commandText"><span>$</span>${esc(r.input)}</div>`:''}${r.text?`<pre class="output ${r.error?'error':''}">${esc(r.text)}</pre>`:''}
    ${r.tip?`<div class="feedback ${r.pass?'success':''}">${icon(r.pass?'check':r.error?'bulb':'info',16)}${r.pass?'過關！':''}${esc(r.tip)}</div>`:''}</div>`
}
function renderAll(){
  $('#intro').hidden=session.cleared
  output.innerHTML=session.entries.map(drawEntry).join('')
  $('#prompt').innerHTML=prompt(s.branch)
  bottom()
}
function append(r){
  session.entries.push(r);output.insertAdjacentHTML('beforeend',drawEntry(r))
  if(session.entries.length>60){session.entries.shift();output.firstElementChild?.remove()}
  $('#prompt').innerHTML=prompt(s.branch);bottom();save()
}
function focusDesktop(){if(matchMedia('(pointer:fine)').matches)cmd.focus({preventScroll:true})}
function bottom(){screen.scrollTop=screen.scrollHeight}
function updateField(){$('#placeholder').hidden=!!cmd.value;cmd.style.caretColor=cmd.value?'var(--mint)':'transparent'}
function fillInput(text,focus=true){
  cmd.value=text;updateField()
  if(focus){cmd.focus();cmd.setSelectionRange(text.length,text.length)}
  bottom()
}
function pasteButton(text){return `<button class="suggest" data-paste="${esc(text)}">${esc(text)}<span>填入指令</span></button>`}
function hint(){
  const [text,suggestion]=advice(level,s)
  if(!session.entries.at(-1)?.hint||session.entries.at(-1).text!==text)append({hint:true,text,suggestion})
  bottom();focusDesktop();$('#terminal').scrollIntoView({block:'nearest'})
}
function clear(){
  session.entries=[];session.cleared=true;renderAll();focusDesktop();save()
}
$('#clear').onclick=clear
function zoom(){
  const on=$('#terminal').classList.toggle('max'),b=$('#zoom')
  b.innerHTML=icon(on?'shrink':'expand');b.title=on?'縮小終端機':'放大終端機'
  b.setAttribute('aria-label',b.title);bottom();focusDesktop()
}
$('#zoom').onclick=zoom
window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||modal.open)return
  if($('#terminal').classList.contains('max'))zoom()
  if(document.body.classList.contains('drawer'))drawer(false)
})
screen.addEventListener('click',e=>{
  if(!e.target.closest('button')&&!window.getSelection().toString())cmd.focus()
})
cmd.addEventListener('input',()=>{updateField();recallIndex=session.commands.length;draft=cmd.value})
cmd.addEventListener('focus',bottom)
function recall(dir){
  if(!session.commands.length){notify('還沒有執行過指令');return}
  if(recallIndex===session.commands.length)draft=cmd.value
  recallIndex=Math.max(0,Math.min(session.commands.length,recallIndex+dir))
  fillInput(session.commands[recallIndex]??draft)
}
function complete(){
  const v=cmd.value.trimStart(),parts=v.split(/\s+/),prefix=parts.pop()
  let list=['git','help','clear','ls','cat']
  if(parts[0]==='git'){
    if(parts.length===1)list=commands
    else if(['switch','merge','branch'].includes(parts[1]))list=Object.keys(s.branches)
    else if(['pull','push'].includes(parts[1]))list=parts.length===2?['origin']:Object.keys(parts[1]==='pull'?s.remote:s.branches)
    else if(parts[1]==='commit')list=['-m']
    else list=['.',...Object.keys(s.files)]
  }else if(parts[0]==='cat')list=Object.keys(s.files)
  const options=list.filter(k=>k.startsWith(prefix))
  if(options.length===1)fillInput(v.slice(0,v.length-prefix.length)+options[0]+' ')
  else if(options.length){append({text:options.join('  ')});cmd.focus()}
  else{notify('找不到可補全的項目');cmd.focus()}
}
$('#recall').onclick=()=>recall(-1)
$('#tab').onclick=complete
cmd.onkeydown=e=>{
  if(e.isComposing||e.keyCode===229)return
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();recall(e.key==='ArrowUp'?-1:1)}
  else if(e.key==='Tab'&&!e.shiftKey&&cmd.value.trim()){e.preventDefault();complete()}
  else if(e.ctrlKey&&e.key.toLowerCase()==='l'){e.preventDefault();clear()}
  else if(e.key==='Escape'){cmd.value='';updateField()}
}
$('#line').onsubmit=e=>{
  e.preventDefault()
  const input=cmd.value.trim()
  if(!input){cmd.focus();return}
  const branch=s.branch
  const r=run(s,input)
  session.commands.push(input)
  if(session.commands.length>100)session.commands.shift()
  recallIndex=session.commands.length;draft='';fillInput('')
  if(r.clear){clear();return}
  const check=session.pass?null:judge(level,s,r)
  if(check?.pass){
    session.pass=true
    if(!data.won.includes(level))data.won.push(level)
    play('pass');side()
  }else if(r.error)play('error')
  if(r.view)session.view=r.view
  if(check?.pass||level===5)hero()
  if(!r.error)renderRepo()
  append({branch,input,text:r.text,error:r.error,tip:r.tip||check?.feedback,pass:check?.pass})
}
function sectionTitle(name,label,count,tail=''){
  return `<div class="sectionTitle">${icon(name,18)}${label}${count!=null?`<span class="count">${count}</span>`:''}${tail}</div>`
}
function badge(){return `<span class="branchBadge" title="目前分支 ${esc(s.branch)}">${icon('branch',14)}<span class="ellipsis">${esc(s.branch)}</span></span>`}
function fileRows(index){
  const list=index?staged(s):unstaged(s)
  if(!list.length)return `<div class="empty">${index?'尚無暫存檔案':'工作區沒有待暫存的變更'}</div>`
  const before=index?tree(s):s.index,after=index?s.index:s.files
  return list.map(f=>{
    const st=own(after,f)?own(before,f)?'M':index?'A':'U':'D'
    const label={M:'已修改',A:'新增',U:'未追蹤',D:'已刪除'}[st]
    return `<button class="file" data-diff="${esc(f)}" data-staged="${index}">${fileIcon(f)}<span class="ellipsis">${esc(f)}</span><span class="status ${st}"><b>${st}</b>${label}</span></button>`
  }).join('')
}
function filesView(){
  const ids=history(s)
  return `<div class="repoPart">${sectionTitle('folder','工作區',unstaged(s).length,level<0?'<button class="link" id="editInline">編輯檔案</button>':'')}${fileRows(false)}</div>
    <div class="repoPart staged">${sectionTitle('box','暫存區',staged(s).length)}${fileRows(true)}</div>
    <div class="repoPart">${sectionTitle('history','提交紀錄',ids.length,badge())}${ids.map(k=>`<button class="commitRow" data-id="${k}"><span class="commitDot"></span><span class="ellipsis">${esc(s.commits[k].msg)}</span><code class="hash">${k}</code></button>`).join('')}</div>`
}
function refs(id){
  return [...Object.entries(s.branches).filter(([,k])=>k===id).map(([n])=>n===s.branch?'HEAD · '+n:n),...Object.entries(s.remote).filter(([,k])=>k===id).map(([n])=>'origin/'+n)]
}
function graphView(){
  // Keep the first-parent chain of main on the left. A side branch joins its actual ancestor.
  const lanes=new Map()
  const mark=(k,lane)=>{
    while(k&&!lanes.has(k)){
      lanes.set(k,lane);k=s.commits[k].parents[0]
    }
  }
  mark(s.branches.main,0)
  let total=1
  for(const k of [...Object.values(s.branches),...Object.values(s.remote),...ordered(s)])if(!lanes.has(k))mark(k,total++)
  const list=ordered(s)
  const color=i=>['#5de7bf','#bb9aff','#79b5ff','#f6be79'][i%4]
  const w=total*22+4,h=73*list.length
  let edges='',dots='',rows=''
  list.forEach((id,i)=>{
    const commit=s.commits[id],lane=lanes.get(id),x=12+22*lane,y=73*i+36
    for(const k of commit.parents){
      const px=12+22*lanes.get(k),py=73*list.indexOf(k)+36
      let d='M'+x+' '+y
      if(px===x)d+='V'+py
      else if(lanes.get(k)<lane)d+=`V${py-45} Q${x} ${py-24} ${(x+px)/2} ${py-22} T${px} ${py}`
      else d+=`C${x} ${y+30} ${px} ${y+16} ${px} ${y+45} V${py}`
      edges+=`<path d="${d}" fill="none" stroke="${color(Math.max(lane,lanes.get(k)))}" stroke-width="2.5"/>`
    }
    if(head(s)===id)dots+=`<circle cx="${x}" cy="${y}" r="10" fill="${color(lane)}" opacity=".22"/>`
    dots+=`<circle cx="${x}" cy="${y}" r="6" stroke="${color(lane)}" fill="${head(s)===id?color(lane):'#151822'}" stroke-width="2.5"/>`
    const tags=refs(id)
    rows+=`<button class="graphRow" data-id="${id}" title="${esc(tags.join('、'))}"><div class="graphBody">${tags.length?`<div class="nodeRefs">${tags.map(n=>`<span class="ellipsis ref${n.startsWith('HEAD')?0:n.startsWith('origin/')?2:1}">${esc(n)}</span>`).join('')}</div>`:''}<b><span class="ellipsis">${esc(commit.msg)}</span><code class="hash">${id}</code></b></div></button>`
  })
  return `<div class="repoPart">${sectionTitle('branch','分支與提交',null,badge())}<p class="subtle">HEAD 標示目前分支，點選提交可看變更。最新版本在上方。</p>
    <div class="graph" style="padding-left:${w+11}px;min-width:${w+208}px"><svg aria-hidden="true" width="${w}" height="${h}">${edges+dots}</svg>${rows}</div></div>`
}
function remoteView(){
  const {ahead,behind,linked}=sync(s)
  const label=!linked?'尚未推送':!ahead.length&&!behind.length?'已同步':[ahead.length?'領先 '+ahead.length+' 筆':'',behind.length?'落後 '+behind.length+' 筆':''].filter(Boolean).join(' · ')
  function card(local){
    const id=local?head(s):s.remote[s.branch]
    return `<button class="remoteCard" ${id?`data-id="${id}"`:'disabled'}><div class="inline">${icon(local?'screen':'cloud',18)}<b>${local?'本機儲存庫':'遠端 · GitHub'}</b><span class="hash">${id||'—'}</span></div>
    <p>${id?esc(s.commits[id].msg):'沒有同名的遠端分支'}</p>
    <div class="subtle">${local?'存在你的電腦裡，commit 只更新這裡。':'存放在 GitHub，代稱 origin，方便和隊友分享。'}</div></button>`
  }
  return `<div class="repoPart"><div class="syncState">${badge()}<b class="${!linked||behind.length||ahead.length?'behind':''}">${label}</b></div>
    ${card(true)}${card(false)}
    <p class="subtle"><span class="remotecode">git pull</span> 取得遠端更新，整合到目前分支。</p>
    <p class="subtle"><span class="remotecode">git push</span> 將本機的提交送到遠端。</p>
    ${level<0&&linked?'<div class="actions"><button class="btn" id="team">模擬隊友提交</button></div>':''}</div>`
}
function renderRepo(){
  const view=session.view
  $$('[data-view]').forEach(el=>{
    const active=el.dataset.view===view
    el.classList.toggle('selected',active);el.setAttribute('aria-pressed',active)
  })
  repo.innerHTML=view==='files'?filesView():view==='graph'?graphView():remoteView()
  repo.scrollTop=0
}
$$('[data-view]').forEach(el=>el.onclick=()=>{session.view=el.dataset.view;renderRepo();save()})
repo.onclick=e=>{
  const el=e.target.closest('button')
  if(!el)return
  if(el.dataset.id)showCommit(el.dataset.id)
  if(el.dataset.diff)diffDialog(el.dataset.diff,el.dataset.staged==='true')
  if(el.id==='editInline')fileList()
  if(el.id==='team'){
    const id=teammate(s);renderRepo();append({text:'隊友在 GitHub 的 '+s.branch+' 建立提交 '+id+'。本機尚未更新。'})
    notify('已新增一筆模擬遠端提交')
  }
}


function dialog(title,html,wide=false){
  $('#modalTitle').textContent=title;$('#modalBody').innerHTML=html;$('#modalBody').scrollTop=0
  modal.classList.toggle('wide',wide)
  if(!modal.open)modal.showModal()
}
function closeModal(){modal.close()}
$('#close').onclick=closeModal
modal.onclick=e=>{if(e.target===modal)closeModal()}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-paste]')
  if(!btn)return
  if(modal.open)closeModal()
  fillInput(btn.dataset.paste);$('#terminal').scrollIntoView({block:'nearest'})
})
function diffHTML(f,from,to){
  const old=own(from,f),next=own(to,f)
  return `<div class="diff"><div class="inline">${fileIcon(f)}${esc(f)}</div>${old?`<pre class="minus">− ${esc(from[f])||'（空白檔案）'}</pre>`:''}${next?`<pre class="plus">+ ${esc(to[f])||'（空白檔案）'}</pre>`:''}</div>`
}
function diffDialog(f,stg){
  const from=stg?tree(s):s.index,to=stg?s.index:s.files
  const text=stg?'這是已暫存的版本，下一次 commit 會包含這份內容。':own(from,f)?'紅色是暫存區裡的版本，綠色是目前工作區裡的內容。':'這是未追蹤的新檔案。加入暫存區後，下一次提交才會包含它。'
  dialog(stg?'暫存區變更':'工作區變更',`<p class="modalText">${text}</p>${diffHTML(f,from,to)}${pasteButton((stg?'git restore --staged ':'git add ')+(f.includes(' ')?'"'+f+'"':f))}`)
}
function showCommit(id){
  const c=s.commits[id],parent=s.commits[c.parents[0]]?.tree||{}
  const changes=[...new Set([...Object.keys(parent),...Object.keys(c.tree)])].filter(f=>parent[f]!==c.tree[f])
  dialog('提交詳情 · '+id,`<div class="modalText"><h3>${esc(c.msg)}</h3><p>${esc(refs(id).join('、'))}</p>${c.parents.length?`<p>上一版　<code>${c.parents.join('、')}</code></p>`:''}</div>
    <p class="subtle">${c.parents.length>1?'以下與第一個父提交比較。':''}共 ${changes.length} 個檔案變更</p>${changes.map(f=>diffHTML(f,parent,c.tree)).join('')}`)
}
function fileList(){
  dialog('編輯模擬檔案',`<p class="modalText">選一個檔案修改，或新增檔案。內容只會存在這個瀏覽器。</p>${Object.keys(s.files).map(f=>`<button class="file editorLink" data-file="${esc(f)}">${fileIcon(f)}<span class="ellipsis">${esc(f)}</span>${icon('pencil',16)}</button>`).join('')}<div class="actions"><button class="btn primary" id="new">${icon('plus')}新增檔案</button></div>`)
  $$('.editorLink').forEach(b=>b.onclick=()=>editor(b.dataset.file))
  $('#new').onclick=()=>editor('')
}
function editor(f){
  dialog(f?'修改檔案':'新增檔案',`<form id="editor"><label for="fileName">檔案名稱</label><input id="fileName" class="txt" value="${esc(f)}" placeholder="例如 notes.txt" maxlength="56" required ${f?'readonly':''}>
    <label for="contents">檔案內容</label><textarea id="contents" class="txt" rows="7" maxlength="4000" spellcheck="false">${esc(s.files[f])}</textarea><p id="problem" role="alert"></p>
    <div class="actions"><button class="btn primary" type="submit">儲存到工作區</button><button class="btn" id="backList" type="button">返回</button></div></form>`)
  $('#backList').onclick=fileList
  $(f?'#contents':'#fileName').focus()
  $('#editor').onsubmit=e=>{
    e.preventDefault()
    const name=$('#fileName').value.trim()
    if(!validFile(name)||!f&&own(s.files,name)){
      $('#problem').textContent='請輸入未使用的檔名，可用中英文、數字、空格、底線、點與連字號。';return
    }
    const contents=$('#contents').value
    if(contents!==s.files[name]){
      s.files[name]=contents;session.view='files';renderRepo();append({text:'已在模擬工作區儲存 '+name+'。'})
    }
    closeModal();focusDesktop()
  }
}
const manualData=[
  ['git status','查看修改、暫存和未追蹤的檔案。','在 VS Code 按 Ctrl + Shift + G 開啟原始檔控制。'],
  ['git add index.html','把這個檔案目前的內容加入暫存區。','相當於在變更的檔名旁按 +。'],
  ['git add .','暫存目前目錄與子目錄的全部變更。','本練習的終端機在專案根目錄。'],
  ['git restore --staged index.html','取消暫存。工作區裡的修改會留下來。','相當於按暫存變更旁的 −。'],
  ['git commit -m "更新首頁"','把暫存區的快照存進本機歷史。','在 VS Code 輸入訊息後按「提交」。'],
  ['git log --oneline','用簡短的識別碼與訊息檢視提交歷史。','點右邊的分支圖可看各分支的關係。'],
  ['git diff','比較已追蹤檔案的工作區和暫存區。','加 --staged 可比較暫存區與上次提交。'],
  ['git branch','列出本機分支。星號代表目前所在分支。','加 -a 可一併列出遠端追蹤分支。'],
  ['git branch feature','從目前提交建立 feature 分支。','建立後仍留在原本的分支。'],
  ['git switch feature','切換到已存在的 feature 分支。','點 VS Code 左下角的分支名稱也能切換。'],
  ['git switch main','切換回 main 分支。','合併前先確認所在位置。'],
  ['git switch -c feature','建立 feature 並立刻切換過去。','適合在自由練習快速建立分支。'],
  ['git merge feature','把 feature 的提交合併到目前分支。','分支有各自的新提交時，可能多出一筆合併提交。'],
  ['git remote -v','確認遠端儲存庫的代稱與網址。','這裡用 origin 代表模擬的 GitHub 儲存庫。'],
  ['git pull origin main','取得遠端 main 的變更並整合到目前分支。','本練習以快轉或合併整合。真實 Git 也能設定為 rebase。'],
  ['git push origin main','把本機 main 的提交推到遠端 main。','工作區和暫存區中還沒提交的內容不會上傳。'],
  ['git push -u origin feature','首次推送 feature 並設定上游分支。','之後在 feature 可直接使用 git pull 和 git push。'],
  ['help','查看模擬器支援的指令。','ls 可列出檔案，cat 後面接檔名可顯示內容。'],
  ['clear','清除畫面。','不影響檔案、分支和上下鍵的歷史紀錄。']
]
function manual(){
  dialog('指令手冊',`<div class="search">${icon('search')}<input id="search" class="txt" type="search" placeholder="搜尋指令或用途，例如 暫存" aria-label="搜尋指令"></div><p class="subtle">點選範例可填入終端機，按 Enter 才會執行。</p><div id="manualList"></div>`,true)
  const find=()=>{
    const q=$('#search').value.toLowerCase().trim()
    $('#manualList').innerHTML=manualData.filter(row=>row.join(' ').toLowerCase().includes(q)).map(([c,t,d])=>`<div class="manualItem">${pasteButton(c)}<p>${t}</p><div class="subtle">${d}</div></div>`).join('')||'<div class="empty">找不到符合的指令，試試 add 或分支。</div>'
  }
  $('#search').oninput=find;find()
  if(matchMedia('(pointer:fine)').matches)$('#search').focus()
}
$('#manual').onclick=manual
function guide(){
  dialog('GitQuest 操作指南',`<div class="modalText">
    <h3>從 VS Code 開始</h3>
    <p>在 VS Code 開啟專案資料夾，按 Ctrl + &#96; 切換整合式終端機。這裡已幫你開好模擬專案，直接在 <code>$</code> 後輸入指令，不必再打一次 $。</p>
    <h3>檔案怎麼進入版本紀錄？</h3>
    <p>在工作區編輯檔案，<code>git add</code> 選出要提交的內容，<code>git commit</code> 把暫存的快照記入本機歷史。M 表示已修改，U 表示未追蹤，A 表示新增到暫存區。</p>
    <h3>本機和 GitHub 的差別</h3>
    <p>本機儲存庫在你的電腦裡，離線也能提交。遠端儲存庫是放在另一台主機的版本，例如 GitHub 上的專案。這裡用 <code>origin</code> 代稱它。用 <code>push</code> 分享已提交的版本，用 <code>pull</code> 取得並整合遠端變更。</p>
    <h3>關卡與自由練習</h3>
    <p>可以跳關。每關都有獨立情境，重設只還原當前環境，已經拿到的通關紀錄會保留。「自由練習」可以改檔案，在「遠端同步」模擬隊友提交，再試著同步。</p>
    <h3>安全模擬環境</h3>
    <p>這裡沒有連接你的 GitHub，也不會操作真實檔案。練習與輸入紀錄只存在目前瀏覽器，請勿貼上密碼或權杖。模擬器支援手冊中的常用語法。為了方便觀察，遠端位置直接顯示最新模擬狀態。若雙方改了同一份檔案且內容不同，模擬器會取消合併。</p></div>
    <div class="actions"><button class="btn primary" id="openBook">指令手冊</button><button class="btn" id="dismiss">回到練習</button><button class="plain" id="restartAll">重設全部進度</button></div>`,true)
  $('#openBook').onclick=manual;$('#dismiss').onclick=closeModal
  $('#restartAll').onclick=()=>{
    dialog('重設全部進度','<p class="modalText">這會清除本瀏覽器內的八關通關紀錄、指令歷史與自由練習的模擬檔案，並回到第一關。此操作無法復原。</p><div class="actions"><button class="btn" id="cancel">取消</button><button class="btn primary" id="wipe">確認重設全部</button></div>')
    $('#cancel').onclick=guide
    $('#wipe').onclick=()=>{
      closeModal();data.sessions={};data.won=[];select(0);notify('已清除所有練習紀錄，回到第一關')
    }
  }
}
$('#guide').onclick=guide;$('#safety').onclick=guide
function finish(){
  dialog('8 / 8　全數通關！',`<div class="modalText"><h3>接下來，自己跑一次完整流程。</h3><p>在自由練習編輯檔案，確認狀態，再暫存並提交。建立一個新分支，改好功能後合併回 main。最後模擬隊友提交，先拉取更新，再推送你的版本。</p></div>
    <div class="actions"><button class="btn primary" id="startFree">進入自由練習</button><button class="btn" id="restart">重練第一關</button></div>`)
  $('#startFree').onclick=()=>{closeModal();select(-1)}
  $('#restart').onclick=()=>{closeModal();delete data.sessions[0];select(0)}
}
select(data.level,true)
focusDesktop()

