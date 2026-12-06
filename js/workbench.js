const stateLabels = {
  planned: '예정', ready: '착수 가능', active: '진행 중', review: '검토 중',
  blocked: '보류', complete: '완료', cancelled: '취소',
};
const refLabels = {candidate:'후보', documented:'문서 검토', tested:'실험 검증', adopted:'사용 중', rejected:'제외'};
const localAsset = /^\/assets\/(images|videos)\/[\w/-]+\.(webp|png|jpe?g|svg|mp4|webm)$/;
const articlePath = /^\/(?:research|workbench|projects|notes|play)\/(?:[a-z0-9-]+\/)*$/;
const isClosed = task => ['complete', 'cancelled'].includes(task.status);

// Dates and work items come from the ledger. Editorial labels are optional.
export function historyDays(events, projectId, notes = {}) {
  const dates = new Map();
  for (const event of events) {
    if (event.project_id !== projectId) continue;
    if (!dates.has(event.on)) dates.set(event.on, []);
    dates.get(event.on).push(event);
  }
  return Array.from(dates).sort(([a],[b]) => a.localeCompare(b)).map(([date, records]) => ({
    date, records, title:notes[date]?.title, entries:notes[date]?.entries ?? [],
  }));
}

export function goalGroups(tasks, groups = []) {
  const remaining = new Map(tasks.filter(t => !isClosed(t)).map(t => [t.id,t]));
  const result = [];
  for (const group of groups) {
    const members = [];
    for (const id of group.tasks) {
      if (remaining.has(id)) members.push(remaining.get(id));
      remaining.delete(id);
    }
    if (members.length) result.push({title:group.title, tasks:members});
  }
  if (remaining.size) result.push({title:'이어갈 과제', tasks:Array.from(remaining.values())});
  const closed = tasks.filter(isClosed);
  if (closed.length) result.push({title:'마친 작업', tasks:closed, archive:true});
  return result;
}

function element(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
function stopPlayback(node) {
  node.querySelectorAll('video').forEach(video => { if (!video.paused) video.pause(); });
}
function textList(values) {
  const list = element('ul');
  values.forEach(v => list.append(element('li', '', v)));
  return list;
}

export function mountBoard(root, data, editorial) {
  const find = selector => root.querySelector(selector);
  const picker = find('#wb-project'), area = find('#wb-view'), extras = find('#wb-extras');
  const viewport = find('#wb-viewport'), message = find('#wb-message');
  const views = Array.from(root.querySelectorAll('[data-view]'));
  const params = new URLSearchParams(location.search);
  let currentView = params.get('view') === 'goals' ? 'goals' : 'history';
  if (data.projects.some(p => p.id === params.get('project'))) picker.value = params.get('project');
  const byTask = new Map(data.tasks.map(t => [t.id,t]));
  const panels = new Map(), resources = new Map();
  let visible, resource, serial = 0;

  function branch(parent, level, label, build, {open=false, meta='', state=''} = {}) {
    const wrapper = element('div','wb-branch'), button = element('button','wb-node');
    const children = element('div','wb-children');
    wrapper.dataset.level = level; button.type = 'button';
    children.id = 'wb-branch-' + (++serial);
    button.setAttribute('aria-controls',children.id);
    if (meta) {
      const tag = element(level === 'date' ? 'time' : 'span', level === 'date' ? 'wb-date' : 'wb-state',meta);
      if (level === 'date') tag.dateTime = meta;
      if (state) tag.dataset.state = state;
      button.append(tag);
    }
    button.append(element('span','wb-node-label',label));
    let built = false;
    function expand(expanded) {
      if (expanded && !built) { build(children); built = true; }
      if (!expanded && built) stopPlayback(children);
      children.hidden = !expanded;
      button.setAttribute('aria-expanded',String(expanded));
    }
    expand(open);
    button.addEventListener('click', () => expand(children.hidden));
    wrapper.append(button,children); parent.append(wrapper);
  }
  function mediaFigure(m) {
    if (!localAsset.test(m.src)) return null;
    const figure = element('figure','wb-media-card');
    if (m.kind === 'video') {
      if (!localAsset.test(m.poster)) return null;
      const video = element('video');
      video.controls = true; video.playsInline = true; video.preload = 'none';
      video.poster = m.poster; video.src = m.src; video.setAttribute('aria-label',m.alt);
      figure.append(video);
    } else {
      const image = element('img');
      image.alt = m.alt; image.loading = 'lazy'; image.decoding = 'async'; image.src = m.src;
      figure.append(image);
    }
    if (m.title || m.caption) {
      const cap = element('figcaption');
      if (m.title) cap.append(element('strong','',m.title));
      if (m.caption) cap.append(element('span','',m.caption));
      figure.append(cap);
    }
    return figure;
  }
  function projectSummary(p,map,view) {
    const summary = find('#wb-project-summary');
    summary.replaceChildren(element('h2','',p.title));
    const overview = map.overview?.[view];
    if (!overview) {
      summary.append(element('p','',view === 'goals' ? p.next_step : p.goal));
      return;
    }
    const intro = element('div','wb-overview wb-overview--'+view);
    const copy = element('div','wb-overview-copy'), lead = element('p','wb-overview-lead');
    lead.append(element('strong','',overview.lead)); copy.append(lead); intro.append(copy);
    if (view === 'history') {
      copy.append(element('p','wb-overview-detail',overview.detail));
      const medium = p.media?.find(m => m.id === overview.media && m.kind === 'image');
      if (medium && localAsset.test(medium.src)) {
        const figure = element('figure','wb-comparison'), link = element('a'), image = element('img');
        image.alt = medium.alt; image.src = medium.src; image.decoding = 'async';
        link.href = medium.src; link.setAttribute('aria-label',medium.title+' 원본 크기로 보기');
        link.append(image);
        figure.append(link,element('figcaption','',overview.caption || medium.title));
        intro.append(figure);
      }
    } else {
      const steps = element('ol','wb-test-sequence');
      for (const step of overview.steps) {
        const item = element('li');
        item.append(element('strong','',step.title),element('span','',step.text)); steps.append(item);
      }
      intro.append(steps);
    }
    summary.append(intro);
  }
  function buildHistory(tree,p,map) {
    const days = historyDays(data.events,p.id,map.days);
    if (!days.length) tree.append(element('p','wb-empty','아직 이 프로젝트의 날짜별 기록이 없습니다.'));
    for (const day of days) {
      const lastTask = byTask.get(day.records.findLast(e => e.task_id)?.task_id);
      branch(tree,'date',day.title || lastTask?.title || '프로젝트 기록',children => {
        for (const entry of day.entries) {
          branch(children,'record',entry.title,container => {
            const body = element('div','wb-leaf');
            if (entry.takeaway) {
              const lead = element('p','wb-finding');
              lead.append(element('strong','',entry.takeaway)); body.append(lead);
            }
            body.append(element('p','',entry.text));
            for (const id of entry.media ?? []) {
              const medium = p.media?.find(m => m.id === id);
              const figure = medium && mediaFigure(medium);
              if (figure) body.append(figure);
            }
            if (entry.figure) {
              const figure = mediaFigure(entry.figure);
              if (figure) body.append(figure);
            }
            if (entry.link && articlePath.test(entry.link.url)) {
              const link = element('a','',entry.link.label);
              link.href = entry.link.url; body.append(link);
            }
            container.append(body);
          },{open:day.entries.length === 1 && Boolean(entry.takeaway)});
        }
        branch(children,'record','이날의 작업 기록 · '+day.records.length,container => {
          const body = element('div','wb-leaf'); body.append(textList(day.records.map(e => e.summary)));
          container.append(body);
        });
      },{meta:day.date});
    }
  }
  function handoff(t,p) {
    return {
      schema_version:1, revision:data.revision, project:p, task:t,
      dependencies:t.depends_on.map(id => byTask.get(id)),
      references:data.references.filter(r => p.reference_ids.includes(r.id)),
      reading_order:['AGENTS.md','docs/BLOG_OPERATIONS_HANDOFF.md','docs/PROJECT_WORKFLOW.md','DECISIONS.md','TASKS.md'],
      instructions:'Restore current state from the repository. Respect scope and publication policy. Read relevant sources only. Submit evidence for a separate reviewer; coordinator integrates shared files.',
    };
  }
  function taskDetail(t,p,goals) {
    const body = element('div','wb-leaf wb-detail');
    if (goals?.focus?.[t.id]) {
      const lead = element('p','wb-finding');
      lead.append(element('strong','',goals.focus[t.id])); body.append(lead);
    }
    if (!goals) body.append(element('p','',t.description));
    body.append(element('h4','','완료 기준'),textList(t.acceptance));
    if (t.blocked_reason) body.append(element('h4','','보류 사유'),element('p','',t.blocked_reason));
    const evidence = goals ? disclosure(body,'작업 설명과 검증 근거') : body;
    if (goals) evidence.append(element('p','',t.description));
    if (t.depends_on.length) {
      evidence.append(element('h4','','선행 작업'),textList(t.depends_on.map(id => {
        const dep = byTask.get(id); return dep.title+' · '+stateLabels[dep.status];
      })));
    }
    evidence.append(element('h4','','검증 근거'));
    if (t.evidence.length) evidence.append(textList(t.evidence.map(e => e.checked_on+' · '+e.summary+' ('+e.ref+')')));
    else evidence.append(element('p','wb-empty','등록된 검증 근거가 아직 없습니다.'));
    evidence.append(element('p','wb-caption','시도 '+t.attempts+'/'+p.policy.max_attempts+(t.owner?' · 담당 '+t.owner:'')));
    const copy = element('button','wb-action','작업 지침 복사'), download = element('button','wb-action','인수인계 JSON 받기');
    copy.type = download.type = 'button';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(JSON.stringify(handoff(t,p),null,2));
        message.textContent = '작업 지침을 복사했습니다.';
      } catch { message.textContent = '복사가 허용되지 않았습니다. 인수인계 JSON 받기를 이용하세요.'; }
    });
    download.addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(handoff(t,p),null,2)],{type:'application/json'}));
      const a = element('a'); a.href=url; a.download=t.id+'-handoff.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(url),1000);
    });
    body.append(copy,download); return body;
  }
  function buildGoals(tree,p,map) {
    const groups = goalGroups(data.tasks.filter(t => t.project_id === p.id),map.groups);
    branch(tree,'root',map.root || p.goal,topics => {
      if (!groups.length) topics.append(element('p','wb-empty','등록된 과제가 없습니다.'));
      groups.forEach((group,index) => {
        branch(topics,'group',group.title,items => {
          group.tasks.forEach(t => branch(items,'task',t.title,detail => detail.append(taskDetail(t,p,map.overview?.goals)),
            {meta:stateLabels[t.status],state:t.status}));
        },{open:index === 0 && !group.archive});
      });
    },{open:true});
  }
  function disclosure(parent,title) {
    const details = element('details');
    details.append(element('summary','',title));
    details.addEventListener('toggle',() => { if (!details.open) stopPlayback(details); });
    parent.append(details); return details;
  }
  function buildResources(p,map) {
    const box=element('div','wb-resources');
    const refs=data.references.filter(r => p.reference_ids.includes(r.id));
    if(refs.length) {
      const list=disclosure(box,'참고 저장소 · '+refs.length);
      for(const r of refs) {
        const article=element('article','wb-reference'),link=element('a','',r.title);
        link.href=r.url; article.append(link,element('p','',r.purpose),element('p','wb-caption',r.limits),
          element('p','wb-caption',refLabels[r.status]+' · '+r.checked_on+' · '+(r.revision || '확인 버전 미지정')));
        list.append(article);
      }
    }
    const attached=new Set(Object.values(map.days ?? {}).flatMap(day => day.entries.flatMap(e => e.media ?? [])));
    const other=(p.media ?? []).filter(m => !attached.has(m.id));
    if(other.length) {
      const list=disclosure(box,'추가 프로젝트 미디어 · '+other.length);
      for(const medium of other) { const fig=mediaFigure(medium); if(fig) list.append(fig); }
    }
    return box;
  }
  function navigate(updateURL) {
    const p=data.projects.find(p => p.id === picker.value) || data.projects[0], map=editorial[p.id] || {};
    const key=p.id+'/'+currentView;
    if(visible && visible.key!==key){
      visible.scroll=viewport.scrollLeft; stopPlayback(visible.node); visible.node.hidden=true;
    }
    if(!panels.has(key)){
      const node=element('div','wb-panel'),tree=element('div','wb-tree');
      tree.dataset.kind=currentView;
      if(currentView==='goals')buildGoals(tree,p,map); else buildHistory(tree,p,map);
      node.append(tree);area.append(node);panels.set(key,{key,node,scroll:0});
    }
    visible=panels.get(key);visible.node.hidden=false;viewport.scrollLeft=visible.scroll;
    if(resource && resource!==resources.get(p.id)){stopPlayback(resource);resource.hidden=true;}
    if(!resources.has(p.id)){const node=buildResources(p,map);extras.append(node);resources.set(p.id,node);}
    resource=resources.get(p.id);resource.hidden=false;
    projectSummary(p,map,currentView);
    for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.view===currentView));
    message.textContent=(map.overview ? '' : p.title+' · ')+(currentView==='goals'?'Goals':'History')+' · 기록 갱신 '+p.updated_on;
    if(updateURL){
      const url=new URL(location.href);
      url.searchParams.set('project',p.id);url.searchParams.set('view',currentView);
      window.history.replaceState(null,'',url);
    }
  }
  const scales=[0.75,1,1.25,1.5];let scale=1;
  const zoomControls=Array.from(root.querySelectorAll('[data-zoom]'));
  function resizeMap(){
    const factor=scales[scale];area.style.zoom=String(factor);
    area.style.width=factor>1 ? viewport.clientWidth+'px' : '';
    for(const b of zoomControls){
      if(b.dataset.zoom==='reset')b.textContent=Math.round(100*factor)+'%';
      b.disabled=(b.dataset.zoom==='in' && scale===scales.length-1)||(b.dataset.zoom==='out' && scale===0);
    }
  }
  zoomControls.forEach(b=>b.addEventListener('click',()=>{
    scale=b.dataset.zoom==='reset'?1:Math.max(0,Math.min(scales.length-1,scale+(b.dataset.zoom==='in'?1:-1)));
    resizeMap();
  }));
  if(typeof ResizeObserver==='function')new ResizeObserver(resizeMap).observe(viewport);
  views.forEach(b => b.addEventListener('click',() => {
    if(currentView!==b.dataset.view){currentView=b.dataset.view;navigate(true);}
  }));
  picker.addEventListener('change',()=>navigate(true));navigate(false);resizeMap();
}

async function start(root) {
  try {
    const response = await fetch(root.dataset.source,{cache:'no-store'});
    if (!response.ok) throw new Error('state');
    const data = await response.json();
    if(data.schema_version!==1 || data.revision!==Number(root.dataset.revision) || !data.projects?.length)throw new Error('version');
    mountBoard(root,data,JSON.parse(root.dataset.map));
  } catch {
    root.querySelector('#wb-message').textContent='기록을 불러오지 못했거나 배포 버전이 다릅니다. 새로고침하거나 아래 공개 작업 데이터를 확인해 주세요.';
  }
}
if(typeof document!=='undefined'){
  const root=document.querySelector('[data-workbench]');if(root)start(root);
}
