// All files and refs are plain in-memory objects. No shell, disk or network access.
export const lessons = [
  {group:'基礎操作',name:'查看檔案狀態',cmd:'git status',
    task:'用 |git status| 查看你在 VS Code 修改了哪些檔案。',
    hint:'status 會比較工作區、暫存區和最新提交。看看哪些檔案是 M，哪些是 U。',
    goal:'查看目前的檔案狀態',win:'M 表示已修改，U 表示尚未追蹤。查看狀態不會更動檔案。'},
  {group:'基礎操作',name:'加入暫存區',cmd:'git add .',
    task:'把工作區的三個檔案全部加入暫存區，準備一起提交。',
    hint:'add 後面接檔名。你目前在專案根目錄，用一個小數點代表這個目錄下的所有變更。',
    goal:'把三個檔案都放進暫存區',win:'三個檔案已暫存。Git 會記住加入當下的內容，後續修改需要再 add 一次。'},
  {group:'基礎操作',name:'建立第一次提交',cmd:'git commit -m "更新首頁"',
    task:'三個檔案已經暫存好了。建立一筆 commit，並寫下這次更新的內容。',
    hint:'commit 會把暫存的版本存進本機。用 -m 指定提交訊息，內容可以自己寫。',
    goal:'在 main 提交這三個檔案並加上訊息',win:'你已經把暫存內容存成本機版本。GitHub 上的 main 還停在上一筆提交。'},
  {group:'分支管理',name:'建立新分支',cmd:'git branch feature',
    task:'你要開發新功能。從 |main| 建立名為 |feature| 的分支，先留在 main。',
    hint:'branch 後面接分支名稱就可以建立分支。兩條分支起初會指向同一筆提交。',
    goal:'從 main 建立 feature 分支，並留在 main',win:'feature 和 main 目前指向同一筆提交。建立分支後，你仍在 main。'},
  {group:'分支管理',name:'切換分支',cmd:'git switch feature',
    task:'分支已經建好了。從 |main| 切換到 |feature|，準備開發新功能。',
    hint:'switch 後面放你想切過去的分支名稱。用 git branch 可以看到目前分支旁的星號。',
    goal:'切換到已經存在的 feature 分支',win:'HEAD 已指向 feature。之後在這裡提交，main 的位置不會跟著移動。'},
  {group:'分支管理',name:'合併分支',cmd:'git merge feature',
    task:'新功能完成了！先切回 |main|，再把 |feature| 的變更合併進來。',
    hint:'merge 會把指定分支併入目前分支。確認目前在 main，再合併 feature。',
    goal:'切回 main，再把 feature 併進 main',win:'兩條分支各有新提交，所以產生了一筆有兩個父節點的合併提交。'},
  {group:'遠端協作',name:'拉取遠端更新',cmd:'git pull origin main',
    task:'隊友在 GitHub 更新了說明文件。把遠端 |main| 的最新版本拉回本機。',
    hint:'pull 先取得遠端的更新，再整合到目前分支。origin 是這個 GitHub 儲存庫的簡稱。',
    goal:'在 main 拉取 origin 的最新提交',win:'本機 main 已取得隊友的 README.md。這次本機沒有額外提交，可以直接快轉。'},
  {group:'遠端協作',name:'推送到 GitHub',cmd:'git push origin main',
    task:'本機 |main| 多了一筆提交，把它推送到 GitHub 的 |main| 分支。',
    hint:'push 後面可以指定遠端名稱和分支。只有提交過的內容才會推送出去。',
    goal:'推送本機 main 到 origin 的 main',win:'本機和遠端 main 同步了！你已經練過從檢查檔案到分享版本的完整流程。'}
]
export const own=(o,k)=>Object.hasOwn(o,k)
const different=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>a[k]!==b[k])
export const head=s=>s.branches[s.branch]
export const tree=s=>s.commits[head(s)].tree
export const unstaged=s=>different(s.index,s.files)
export const staged=s=>different(tree(s),s.index)
export const dirty=s=>unstaged(s).length+staged(s).length>0
const snap=(s,id,parents,msg,t)=>{s.commits[id]={id,parents,msg,tree:{...t},order:Object.keys(s.commits).length};return id}
function point(s,id){
  s.branches[s.branch]=id
  s.index={...s.commits[id].tree}
  s.files={...s.index}
}
export function seed(i){
  const s={branch:'main',branches:{},remote:{},commits:{},serial:0,upstream:{main:true}}
  const first={'index.html':'<h1>Hello, Git!</h1>'}
  const base={'index.html':'<h1>我的首頁</h1>','style.css':'body { background: #fff; }'}
  const updated={'index.html':'<h1>歡迎來到我的網站</h1>','style.css':'body { background: #f2f2ff; }','app.js':"console.log('Hello, GitQuest!')"}
  snap(s,'a1b2c3d',[],'初始化專案',first)
  point(s,snap(s,'e4f5a6b',['a1b2c3d'],'建立首頁版面',base))
  s.remote.main=head(s)
  if(i<=2){s.files={...updated};if(i===2)s.index={...updated};return s}
  point(s,snap(s,'3ea5c21',[head(s)],'更新首頁',updated))
  if(i===4)s.branches.feature=head(s)
  if(i===5){
    s.branches.feature=snap(s,'fc9d136',[head(s)],'新增搜尋功能',{...updated,'search.js':'function search(q) { return q.trim() }'})
    point(s,snap(s,'8ac052e',[head(s)],'調整首頁標題',{...updated,'index.html':'<h1>搜尋我的網站</h1>'}))
    s.branch='feature';point(s,s.branches.feature)
  }
  if(i>=6){
    s.remote.main=snap(s,'c1ff20e',[head(s)],'加入專案說明',{...updated,'README.md':'# 我的網站\n歡迎一起開發！'})
    if(i===7)point(s,snap(s,'5f7a3c0',[s.remote.main],'調整首頁配色',{...s.commits[s.remote.main].tree,'style.css':'body { color: #3257be; }'}))
  }
  return s
}
export function ordered(s){return Object.keys(s.commits).sort((a,b)=>(s.commits[b].order??0)-(s.commits[a].order??0))}
export function history(s,id=head(s)){
  if(!id)return []
  const seen=new Set(), stack=[id]
  while(stack.length){
    let n=stack.pop()
    if(seen.has(n))continue
    seen.add(n);stack.push(...s.commits[n].parents)
  }
  return ordered(s).filter(k=>seen.has(k))
}
export function sync(s,branch=s.branch){
  const local=history(s,s.branches[branch]),remote=own(s.remote,branch)?history(s,s.remote[branch]):[]
  return {ahead:local.filter(k=>!remote.includes(k)),behind:remote.filter(k=>!local.includes(k)),linked:!!remote.length}
}
function fail(message,tip){throw {git:true,message,tip}}
function idFor(s){let id; do{id=((0xb34d893+(++s.serial)*0x123abf7)%0x10000000).toString(16).padStart(7,'0')}while(own(s.commits,id));return id}
export function validFile(f){return !!f&&f.length<=56&&/^[\p{L}\p{N}_.][\p{L}\p{N}_. -]*$/u.test(f)&&!['.','..','.git'].includes(f)&&!(f in Object.prototype)}
function newBranch(s,b){
  if(!b||!/^[a-zA-Z0-9_][a-zA-Z0-9_./-]{0,39}$/.test(b)||/(\.\.|\/\/|\/\.|\.lock$|[./]$)/.test(b)||b in Object.prototype||b==='HEAD')fail('這個分支名稱無效。','請用英文、數字或底線開頭，例如 feature 或 fix/title。')
  if(own(s.branches,b))fail('分支「'+b+'」已經存在。','直接用 git switch '+b+' 切換過去。')
  s.branches[b]=head(s)
}
function checkBranch(s,b){
  if(!own(s.branches,b))fail('找不到本機分支「'+b+'」。','用 git branch 看看已有的分支，也可以用 git branch '+b+' 建立。')
}
function checkClean(s){
  if(dirty(s))fail('工作區還有未提交的變更。','為了保護練習內容，模擬器要求先 add、commit，再合併或切換不同版本。')
}
function merge(s,id,name,noff,ffonly){
  const here=head(s),mine=history(s,here),theirs=history(s,id)
  if(mine.includes(id))return 'Already up to date.  目前分支已包含這些變更。'
  checkClean(s)
  if(theirs.includes(here)&&!noff){point(s,id);return 'Fast-forward  '+here+'..'+id+'\n已快轉到 '+name+' 的最新版本。'}
  if(ffonly)fail('兩邊都有新提交，無法直接快轉。','本練習可省略 --ff-only，讓 Git 嘗試合併。')
  const common=s.commits[mine.find(k=>theirs.includes(k))].tree
  const next={...tree(s)},other=s.commits[id].tree
  for(const k of different(common,other)){
    if(next[k]!==common[k]&&other[k]!==next[k])fail('合併衝突：雙方都改了 '+k+'。','模擬器以檔案為單位判斷衝突，已取消這次合併。可改成相同內容再提交，或重設練習。')
    if(own(other,k))next[k]=other[k];else delete next[k]
  }
  point(s,snap(s,idFor(s),[here,id],'合併 '+name+' 到 '+s.branch,next))
  return 'Merge made.  已把 '+name+' 合併到 '+s.branch+'。\n新提交 '+head(s)+' 連接了兩筆歷史。'
}
export function teammate(s){
  let name=s.branch
  if(!own(s.remote,name))fail('遠端還沒有這個分支。','請先推送本機分支。')
  const old=s.remote[name],id=idFor(s),files=s.commits[old].tree
  s.remote[name]=snap(s,id,[old],'隊友更新專案說明',{...files,'README.md':(files['README.md']||'# my-project')+'\n更新說明 '+id})
  return id
}
function tokens(input){
  const parts=[]
  let part='',q='',started=false
  for(let i=0;i<input.length;i++){
    const c=input[i]
    if(!q&&/\s/.test(c)){if(started)parts.push(part);started=false;part='';continue}
    started=true
    if(c==='\\'&&q!=="'"&&i+1<input.length){part+=input[++i];continue}
    if(q){if(c===q)q='';else part+=c}
    else if(c==='"'||c==="'")q=c
    else part+=c
  }
  if(q)fail('引號沒有成對。','提交訊息前後請使用同一種半形引號。')
  if(started)parts.push(part)
  return parts
}
export const commands=['status','add','commit','branch','switch','merge','pull','push','log','diff','restore','remote']
function usage(txt){fail('指令缺少參數或格式不在模擬範圍內。','試試 '+txt)}
const normalize=f=>f.replace(/^\.\//,'')||'.'
function paths(s,arr,all){
  const result=[]
  for(let f of arr){
    f=normalize(f)
    if(f==='.'||f==='*')result.push(...all)
    else if(!all.includes(f))fail('找不到檔案「'+f+'」。','用 git status 確認檔名和大小寫。可以用 git add . 暫存所有變更。')
    else result.push(f)
  }
  return [...new Set(result)]
}
function listStatus(s,short){
  const a=staged(s),b=unstaged(s)
  const kind=(f,t,u)=>!own(u,f)?'D':own(t,f)?'M':'A'
  if(short)return [...new Set([...a,...b])].map(f=>!own(s.index,f)&&!own(tree(s),f)?'?? '+f:(a.includes(f)?kind(f,tree(s),s.index):' ')+(b.includes(f)?kind(f,s.index,s.files):' ')+' '+f).join('\n')||'工作區乾淨'
  const out=['On branch '+s.branch]
  if(a.length)out.push('已暫存，等待提交：',...a.map(f=>'  '+kind(f,tree(s),s.index)+'  '+f))
  const m=b.filter(f=>own(s.index,f)),u=b.filter(f=>!own(s.index,f))
  if(m.length)out.push('尚未暫存的變更：',...m.map(f=>'  '+kind(f,s.index,s.files)+'  '+f))
  if(u.length)out.push('未追蹤的檔案：',...u.map(f=>'  U  '+f))
  if(!dirty(s))out.push('nothing to commit, working tree clean')
  return out.join('\n')
}
function perform(s,input){
  const t=tokens(input.trim().replace(/^\$\s*/,'')),entry=t.shift()
  const result=(text,view=null,extra={})=>({text,view,op,...extra})
  let op=entry
  if(entry==='clear'||entry==='cls')return result('清除終端機',null,{clear:true})
  if(entry==='help'||entry==='git'&&['help','--help',undefined].includes(t[0]))return result('可用指令：\ngit status · add · commit · log · diff · restore\ngit branch · switch · merge · remote · pull · push\nls 列出檔案　cat 檔名 查看內容　clear 清除畫面\n點選「指令手冊」可看範例與 VS Code 操作。')
  if(entry==='ls'||entry==='dir')return result(Object.keys(s.files).join('  '))
  if(entry==='cat'){
    if(t.length!==1||!own(s.files,normalize(t[0])))usage('cat index.html')
    return result(s.files[normalize(t[0])])
  }
  if(entry!=='git')fail('模擬終端機無法執行「'+entry+'」。',commands.includes(entry)?'Git 指令要加上 git，例如 git '+entry+'。':'輸入 help 查看支援的指令。本機系統指令不會執行。')
  op=t.shift()
  const [a,b]=t,here=head(s),current=s.branch
  switch(op){
    case 'status':{
      if(!t.every(x=>['-s','--short','-sb','-b','--branch'].includes(x)))usage('git status')
      const short=t.some(x=>['-s','--short','-sb'].includes(x))
      return result((short&&t.some(x=>['-sb','-b','--branch'].includes(x))?'## '+current+'\n':'')+listStatus(s,short),'files')
    }
    case 'add':{
      if(!t.length)fail('沒有指定要暫存的檔案。','在 add 後加檔名，或用 git add . 選取全部。')
      const update=['-u','--update'].includes(a),all=['-A','--all'].includes(a)
      const opts=(update||all||a==='--')?t.slice(1):t
      if(!opts.length&&!update&&!all)usage('git add .')
      const known=[...new Set([...Object.keys(s.files),...Object.keys(s.index)])]
      const names=paths(s,opts.length?opts:['.'],known).filter(k=>!update||own(s.index,k))
      const changed=unstaged(s).filter(k=>names.includes(k))
      names.forEach(k=>{if(own(s.files,k))s.index[k]=s.files[k];else delete s.index[k]})
      return result(changed.length?'加入暫存區：'+changed.join('、'):'指定的檔案沒有新的變更。','files')
    }
    case 'restore':{
      if(!['--staged','-S'].includes(a)||t.length<2)usage('git restore --staged 檔名')
      const names=paths(s,t.slice(1),[...new Set([...Object.keys(tree(s)),...Object.keys(s.index)])])
      names.forEach(k=>{if(own(tree(s),k))s.index[k]=tree(s)[k];else delete s.index[k]})
      return result('已取消指定檔案的暫存，工作區內容保留。','files')
    }
    case 'commit':{
      const auto=t.includes('-a')||t.includes('--all')||['-am','-ma'].includes(a)
      const param=t.filter(x=>!['-a','--all'].includes(x))
      let msg=''
      if(['-m','--message','-am','-ma'].includes(param[0])&&param.length===2)msg=param[1]
      if(param.length===1&&/^(-m.+|--message=.+)/.test(param[0]))msg=param[0].replace(/^(-m|--message=)/,'')
      if(!msg.trim())fail('缺少有效的提交訊息，或訊息中有未加引號的空格。','本練習用 -m 加上訊息，例如 git commit -m "更新首頁"。')
      if(auto)Object.keys(s.index).forEach(k=>{if(own(s.files,k))s.index[k]=s.files[k];else delete s.index[k]})
      const changed=staged(s)
      if(!changed.length)fail('暫存區沒有可以提交的變更。',unstaged(s).length?'先用 git add 暫存檔案，再執行 commit。':'目前沒有變更。自由練習中可點「編輯檔案」修改內容。')
      const id=snap(s,idFor(s),[here],msg.trim(),s.index)
      s.branches[current]=id
      return result('['+current+' '+id+'] '+msg.trim()+'\n'+changed.length+' 個檔案已提交到本機。','files',{changed})
    }
    case 'branch':{
      if(!t.length||a==='-a'||a==='--all'||a==='--list'){
        if(t.length>1)usage('git branch -a')
        let names=Object.keys(s.branches).map(n=>(current===n?'* ':'  ')+n)
        if(a==='-a'||a==='--all')names=names.concat(Object.keys(s.remote).map(n=>'  remotes/origin/'+n))
        return result(names.join('\n'),'graph',{list:true})
      }
      if(t.length!==1||a.startsWith('-'))usage('git branch feature')
      newBranch(s,a)
      return result('已建立分支 '+a+'，目前仍在 '+current+'。','graph',{created:a})
    }
    case 'switch':
    case 'checkout':{
      const create=['-c','--create'].includes(a)&&op==='switch'||a==='-b'&&op==='checkout'
      if(t.length!==(create?2:1))usage('git switch feature')
      const target=create?b:a==='-'?s.previous:a
      if(!target)fail('還沒有上一個分支。','用 git branch 查看可用分支。')
      if(create)newBranch(s,target)
      checkBranch(s,target)
      if(target===current)return result('你已在 '+current+' 分支。','graph')
      if(s.branches[target]!==here){checkClean(s);s.branch=target;point(s,s.branches[target])}
      s.previous=current;s.branch=target
      return result("Switched to "+(create?'a new ':'')+"branch '"+target+"'",'graph',{op:'switch',created:create?target:null})
    }
    case 'merge':{
      const args=t.filter(x=>!['--no-ff','--ff-only'].includes(x))
      if(args.length!==1||t.includes('--no-ff')&&t.includes('--ff-only'))usage('git merge feature')
      checkBranch(s,args[0])
      return result(merge(s,s.branches[args[0]],args[0],t.includes('--no-ff'),t.includes('--ff-only')),'graph',{target:args[0]})
    }
    case 'pull':
    case 'push':{
      const push=op==='push',flags=push?['-u','--set-upstream']:['--ff-only','--no-rebase']
      const args=t.filter(x=>!flags.includes(x))
      if(args.length>2||args.some(x=>x.startsWith('-')))usage('git '+op+' origin '+current)
      if(args.length&&args[0]!=='origin')fail('沒有名為「'+args[0]+'」的遠端儲存庫。','這裡的 GitHub 代稱是 origin。試試 git '+op+' origin '+current+'。')
      const name=args[1]||current
      if(!args[1]&&!own(s.upstream,current))fail('目前分支尚未設定上游分支。','請指定遠端和分支，例如 git push -u origin '+current+'。')
      if(push){
        checkBranch(s,name)
        if(own(s.remote,name)&&!history(s,s.branches[name]).includes(s.remote[name]))fail('推送被拒絕。遠端有本機還沒整合的提交。','切到 '+name+'，先執行 git pull origin '+name+'，再重新推送。')
        const same=s.remote[name]===s.branches[name]
        s.remote[name]=s.branches[name]
        if(t.includes('-u')||t.includes('--set-upstream'))s.upstream[name]=true
        return result(same?'Everything up-to-date.  沒有新的提交可推送。':'已推送 '+name+' 到 GitHub（模擬）。\norigin/'+name+'  '+s.remote[name],'remote',{target:name})
      }
      if(!own(s.remote,name))fail('遠端沒有「'+name+'」這個分支。','可用 git branch -a 查看遠端分支。')
      return result('From origin/'+name+'\n'+merge(s,s.remote[name],'origin/'+name,false,t.includes('--ff-only')),'remote',{target:name})
    }
    case 'remote':
      if(t.length>1||a&&a!=='-v')usage('git remote -v')
      return result(a?'origin  github.com/demo/my-project.git (fetch / push，模擬)':'origin','remote')
    case 'log':{
      if(t.some(x=>!['--all','--oneline','--graph','--decorate'].includes(x)))usage('git log --oneline')
      const list=t.includes('--all')?ordered(s):history(s)
      return result(list.map(id=>id+' '+s.commits[id].msg).join('\n'),'graph')
    }
    case 'diff':{
      if(t.length>1||a&&!['--staged','--cached'].includes(a))usage('git diff --staged')
      const from=a?tree(s):s.index,to=a?s.index:s.files
      return result(different(from,to).filter(k=>a||own(from,k)).map(k=>k+'\n'+(own(from,k)?'- '+from[k]+'\n':'')+(own(to,k)?'+ '+to[k]:'')).join('\n')||'沒有差異。未追蹤的檔案不會列在 diff 裡。','files')
    }
    default:{
      const close=commands.find(word=>{
        if(Math.abs(op.length-word.length)>1)return false
        const a=op.toLowerCase()
        for(let i=0;i<=word.length;i++){
          const base=a.slice(0,i)+a.slice(i+1)
          if(base===word||a===word.slice(0,i)+word.slice(i+1)||base===word.slice(0,i)+word.slice(i+1))return true
          if(a.slice(0,i)+a[i+1]+a[i]+a.slice(i+2)===word)return true
        }
        return false
      })
      fail('不支援 git '+op+'，請檢查拼字。',close?'你可能想用 git '+close+'。查看「指令手冊」可以找到完整範例。':'輸入 help 查看支援的指令，或打開上方的「指令手冊」。')
    }
  }
}
export function run(s,input){
  if(!input.trim())return {blank:true}
  const next=structuredClone(s)
  try{
    const r=perform(next,input)
    Object.assign(s,next)
    return r
  }catch(e){
    if(!e.git)throw e
    return {error:true,text:e.message,tip:e.tip}
  }
}

export function judge(i,s,r){
  if(i<0||r.error||r.blank||r.clear)return null
  let pass=false,progress=''
  switch(i){
    case 0:pass=r.op==='status';break
    case 1:
      pass=r.op==='add'&&staged(s).length===3
      if(!pass&&r.op==='add')progress='已暫存 '+staged(s).length+' / 3 個檔案，請把剩下的也加入暫存區。'
      if(!pass&&r.op==='commit')progress='這一關只要暫存。你已經提交部分檔案，請重設關卡再試一次。'
      break
    case 2:
      pass=r.op==='commit'&&s.branch==='main'&&r.changed.length===3
      if(!pass&&r.op==='commit')progress='目標是在 main 一次提交三個檔案。請重設關卡，再一起提交。'
      break
    case 3:
      pass=s.branch==='main'&&s.branches.feature===head(s)&&['branch','switch'].includes(r.op)
      if(!pass&&s.branch==='feature')progress='你建好分支也切過去了。用 git switch main 回到原分支就完成了。'
      break
    case 4:pass=r.op==='switch'&&s.branch==='feature';break
    case 5:
      pass=r.op==='merge'&&s.branch==='main'&&r.target==='feature'&&history(s).includes('fc9d136')
      if(!pass&&s.branch==='main')progress='已在 main（步驟 1 / 2）。接著把 feature 合併進來。'
      if(!pass&&r.op==='merge'&&s.branch!=='main')progress='合併方向要注意！目前在 '+s.branch+'，先切回 main 才能把新功能合併進來。'
      break
    case 6:pass=r.op==='pull'&&s.branch==='main'&&r.target==='main'&&history(s).includes('c1ff20e');break
    case 7:pass=r.op==='push'&&r.target==='main'&&s.remote.main===s.branches.main;break
  }
  const explanation={
    status:'status 只檢查狀態，沒有更動檔案。',add:'add 只會暫存，不會建立提交。',commit:'commit 會建立本機版本，不會自動推送。',
    branch:r.list?'沒有指定名稱時，branch 只會列出分支。':'你建立的是 '+r.created+'，目前仍在 '+s.branch+'。',
    switch:'現在位於 '+s.branch+' 分支。',merge:'merge 會把指定分支整合到目前分支。',
    pull:'pull 的方向是從遠端到本機。',push:'push 的方向是從本機到遠端。',log:'log 顯示提交紀錄，不會修改版本。',
    diff:'diff 只比較內容，不會改動檔案。',restore:'你已取消指定的暫存。'
  }
  return {pass,feedback:pass?lessons[i].win:progress||(explanation[r.op]||'指令已執行。')+'本關要'+lessons[i].goal+'。'}
}
export function advice(i,s){
  if(i===5&&s.branch!=='main')return ['先把接收變更的分支切到 main，下一步再合併 feature。','git switch main']
  if(i===3&&s.branch!=='main')return ['先回到 main，確認 feature 是否已建立。','git switch main']
  if(i===2&&unstaged(s).length)return ['還有檔案沒暫存。先把三個檔案都暫存，再提交。','git add .']
  if((i===1||i===2)&&staged(s).length+unstaged(s).length!==3)return ['已有部分檔案被提交，重設本關即可恢復原始狀態。','']
  if([2,6,7].includes(i)&&s.branch!=='main')return ['本關要在 main 執行，先切換分支。','git switch main']
  return [lessons[i].hint,lessons[i].cmd]
}
