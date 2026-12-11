(() => {
  "use strict";
  const data = JSON.parse(document.getElementById("site-data").textContent);
  const main = document.getElementById("content");
  const panel = document.getElementById("panel");
  const panelContent = document.getElementById("panel-content");
  const sectionLinks = document.querySelectorAll(".site-head a[data-pages]");
  const supportMenu = document.querySelector('.site-head [data-panel="support"]');
  const base = "https://www.pckculture.org/";
  const channel = "https://www.youtube.com/channel/UC4FBQmNr1gj1oBJMFh6mgmg";
  const groups = [["policy", "문화정책"], ["network", "문화네트워크"], ["content", "문화콘텐츠"], ["service", "문화서비스"]];
  const filmsById = new Map([...data.videos, ...data.archiveVideos].map(v => [v.id, v]));
  const postTypes = [...new Set(data.posts.map(p => p.type))];
  const relatedVideos = {"174975286": "st3FWTWrj7E", "172624516": "WE7O0vfxyis", "165717750": "4416afH84k8"};
  const archive = {query: "", type: "", page: 1};
  let calDate = new Date();
  let calMode = "month";
  let revealObserver;
  let pressedMenu = null;

  const symbols = {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"};
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => symbols[char]);
  const external = (url, label, cls = "inline-link") =>
    `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  const pageLink = (route, label, cls = "pill dark") =>
    `<a class="${cls}" href="#${esc(route)}">${esc(label)}</a>`;
  const art = kind => `<span class="draw" aria-hidden="true"><canvas data-art="${kind}"></canvas></span>`;
  const duration = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const paragraphs = lines => lines.map(line => `<p>${esc(line)}</p>`).join("");
  const movieButton = (id, label = "영상 보기", cls = "pill dark") =>
    `<button type="button" class="${cls}" data-film="${esc(id)}">${esc(label)}</button>`;

  function picture(asset, alt, cls = "", loading = "lazy") {
    if (!asset.src) return `<span class="source-cover" aria-hidden="true"><span class="source-mark">♫</span><span>${esc(alt.replace(/ 사업 사진$/, ""))}</span></span>`;
    const fallback = "";
    return `<img class="${cls}" src="${esc(asset.src)}" alt="${esc(alt)}" width="${asset.w}" height="${asset.h}" loading="${loading}" decoding="async"${fallback}>`;
  }
  function sub(title, copy = "", action = "") {
    return `<section class="subhero"><div class="wrap"><h1 class="reveal"><span class="marker">${esc(title)}</span></h1>
      ${copy ? `<p class="reveal">${esc(copy)}</p>` : ""}${action}</div></section>`;
  }
  function tabs(items, active, label) {
    const links = items.map(([route, name]) => `<a href="#${route}" class="chip menu-link${active === route ? " active" : ""}" ${active === route ? 'aria-current="page"' : ""}>${esc(name)}</a>`);
    return `<nav class="tabs" aria-label="${label}">${links.join("")}</nav>`;
  }
  const resources = active => tabs([["archive","게시글"],["films","영상"],["gallery","사진첩"],["calendar","행사일정"]], active, "자료 종류");

  function movieCard(v) {
    const time = v.seconds ? `<span class="length">${duration(v.seconds)}</span>` : "";
    return `<button type="button" class="video-link" data-film="${v.id}" aria-label="${esc(v.title)} 영상 열기">
      <span class="video-pic"><img src="${esc(v.thumb)}" alt="${esc(v.title)} 유튜브 썸네일" width="480" height="360" loading="lazy" decoding="async">${time}</span>
      <h3>${esc(v.title)}</h3></button>`;
  }
  function home() {
    const homeImage = asset => data.homeMedia?.[asset.src] || asset;
    const news = data.posts.slice(0, 3).map((p,i) => `<a class="story" href="#post/${p.id}">
      ${p.cover ? `<span class="draw story-cover">${picture(homeImage(p.cover),p.title+" 포스터","story-poster")}</span>` : art(["book","yarn","talk"][i])}
      <div class="story-copy"><time datetime="${p.date}">${p.date.replaceAll("-",".")}</time><h3>${esc(p.title)}</h3></div></a>`).join("");
    const [concert, forum] = data.programs;
    return `<section class="hero">
      <div class="hero-copy"><h1 class="reveal">교회와 세상을<br><span class="hero-accent">문화로</span> 잇습니다</h1>
      <p class="hero-lead reveal">총회문화법인은 문화목회를 지원합니다.<br>공연과 배움으로 교회와 지역을 연결합니다.</p>
      <div class="reveal">${pageLink("about","법인 알아보기")}</div></div>
      <figure class="hero-art" role="img" aria-label="노란 보따리 새참이가 몸통에 ‘새참이’라고 연필로 쓴 작은 명찰을 달고 웃습니다. 위에는 하늘색 구름과 붉은 음표가 떠 있고, 하늘색 점선이 새참이 뒤로 이어집니다.">
        <canvas class="scene" data-art="saechami-scene" aria-hidden="true"></canvas>
        <div class="saechami-figure">
          ${picture(data.homeMascot, "", "hero-saechami", "eager")}
          <canvas class="saechami-name-tag" data-art="saechami-name-tag" width="110" height="54" aria-hidden="true">새참이</canvas>
        </div>
      </figure></section>
      <section class="news"><div class="wrap two-col">
        <div class="news-intro reveal"><div><h2>새로 올라온<br>문화목회 소식</h2><p>법인이 준비한 포럼과 세미나,<br>현장의 소식을 만나보세요.</p></div>${pageLink("archive","자료실 더 보기","pill outline")}</div>
        <div class="story-grid reveal fade">${news}</div></div></section>
      <section class="band"><div class="wrap band-grid">
        <div class="collage reveal">
          <figure><a href="#program/0">${picture(homeImage(concert.image),"새참음악회 사업 사진")}<span class="sticker">새참음악회</span></a></figure>
          <figure><a href="#program/1">${picture(homeImage(forum.image),"문화목회간담회 허브 행사장과 객석")}<span class="feature-caption">문화목회간담회 허브</span></a></figure>
          <span class="mini-star" aria-hidden="true">✳</span></div>
        <div class="band-copy reveal"><h2>동네에서 만나는<br>새참음악회</h2><p>${esc(concert.copy)}</p>
        ${movieButton("btbPDUd6gO8","공연 영상 보기","pill outline")}</div></div></section>
      <section class="report"><div class="wrap two-col">
        <div class="report-intro reveal"><h2>문화목회 이야기</h2><p>교회와 지역을 잇는 사업과<br>그동안 모아 온 기록입니다.</p></div>
        <div class="report-body"><div class="tile icon-tile reveal">${art("note")}</div>
        <article class="tile definition reveal"><div><span class="large-star" aria-hidden="true">✳</span><h3>법인의 설립취지</h3></div>
        <p>${esc(data.purpose.at(-2))}</p>${pageLink("purpose","설립취지 읽기","inline-link")}</article>
        <a class="tile stat program-stat reveal" href="#projects"><span class="tag">사업 분야</span><strong>4개 분야</strong></a>
        <a class="tile stat archive-stat reveal" href="#archive"><span class="tag">자료실 기록</span><strong>${data.posts.length}건</strong></a>
        <article class="tile wide reveal"><h3><span class="marker">어떤 사업을 하나요?</span></h3><p>문화정책, 문화네트워크, 문화콘텐츠, 문화서비스 네 분야에서 교회의 문화선교를 지원합니다.</p>
        <div class="tile-links">${groups.map(([slug,label])=>pageLink("projects/"+slug,label,"inline-link")).join("")}</div></article></div></div></section>
      <section class="film-strip"><div class="wrap"><span class="film-mark" aria-hidden="true">♫</span><h2 class="reveal">영상으로 만나는 총회문화법인</h2>
        <div class="film-items reveal fade">${["4416afH84k8","WE7O0vfxyis","65uqAIANLDs"].map(id=>movieCard(filmsById.get(id))).join("")}</div>
        ${pageLink("films","영상 더 보기","inline-link")}</div></section>
      <section class="contact-band"><canvas class="scene" data-art="contact" aria-hidden="true"></canvas><div class="wrap contact-in">
        <div class="reveal"><h2>총회문화법인</h2><p>교회와 지역의 문화목회에<br>함께해 주세요.</p></div>
        <div class="contact-links reveal"><button type="button" data-panel="support">후원 방법 보기</button><a href="#calendar">행사일정 살펴보기</a><a href="#visit">사무국 오시는길</a></div></div></section>`;
  }

  function about(section) {
    let content;
    if (section === "purpose") {
      content = `<h2>설립취지</h2>${paragraphs(data.purpose)}
        <figure class="source-figure">${picture(data.purposePoster,"기존 설립취지 페이지의 영상 표지")}<figcaption>${external(data.purposePoster.original,"법인 설립취지 영상 표지 보기")} · ${data.purposeVideoAvailable?external(data.purposeVideoUrl,"설립취지 영상 보기"):"설립취지 영상 표지 · 기존 영상은 유튜브에서 열리지 않습니다."}</figcaption></figure>
        <div class="actions">${movieButton("4416afH84k8","법인 홍보영상 보기")}${pageLink("projects","사업 분야 보기","pill line")}</div>`;
    } else if (section === "org") {
      const roles = data.organization.map(g=>`<div><dt>${esc(g.role)}</dt><dd><ul>${g.members.map(n=>`<li>${esc(n)}</li>`).join("")}</ul></dd></div>`);
      content = `<h2>법인 조직</h2><dl class="officer-list">${roles.join("")}</dl><p>${external(base+"8g3zuxmj","법인 조직 명단 원본 보기")}</p>`;
    } else {
      const words = data.greeting;
      content = `<h2>이사장 인사말</h2><blockquote class="greeting-quote">${esc(words[0])}</blockquote>
        ${paragraphs(words.slice(1,-1))}<p class="signoff">${esc(words.at(-1))}</p>
        <div class="actions">${pageLink("purpose","설립취지 보기")}${movieButton("4416afH84k8","법인 홍보영상","pill line")}</div>`;
    }
    return sub("총회문화법인 소개","교회가 문화예술로 지역과 만날 수 있도록 문화목회를 지원합니다.")+
      `<div class="wrap subbody">${tabs([["about","인사말"],["purpose","설립취지"],["org","조직"]],section,"법인소개 메뉴")}
      <article class="detail editorial">${content}</article></div>`;
  }
  function projects(slug) {
    const group = groups.find(([key])=>key===slug) || groups[0];
    const cards = data.programs.map((p,i)=>p.group!==group[1] ? "" : `<a class="text-card program-card" href="#program/${i}">
      ${picture(p.image,p.title+" 사업 사진")}<div><h3>${esc(p.title)}</h3><p>${esc(p.copy)}</p></div></a>`).join("");
    return sub("문화목회 사업소개","네 가지 사업 분야에서 공연과 교육, 사람과 문화자원을 연결합니다.")+
      `<div class="wrap subbody">${tabs(groups.map(([s,t])=>["projects/"+s,t]),"projects/"+group[0],"사업 분야")}<div class="listing">${cards}</div></div>`;
  }
  function program(id) {
    if (!/^\d+$/.test(id) || !data.programs[Number(id)]) return projects("");
    const p = data.programs[Number(id)];
    const group = groups.find(g=>g[1]===p.group)[0];
    const film = p.title==="새참음악회" ? "btbPDUd6gO8" : p.title==="매거진 허브" ? "65uqAIANLDs" : "";
    const relatedId = p.related && new URL(p.related,base).searchParams.get("idx");
    const related = relatedId && data.posts.some(item=>item.id===relatedId) ? pageLink("post/"+relatedId,p.relatedLabel,"inline-link") :
      p.related ? external(p.related,p.relatedLabel) : "";
    return sub(p.title,p.group)+`<div class="wrap subbody"><article class="detail editorial">
      <figure class="source-figure">${picture(p.image,p.title+" 사업 사진")}</figure><p>${external(p.image.original,"사업 사진 원본 보기")}</p><h2>사업 소개</h2><p>${esc(p.copy)}</p>
      <div class="actions">${film ? movieButton(film) : ""}${related}${pageLink("projects/"+group,"분야 목록","pill line")}</div></article></div>`;
  }

  function archivePage() {
    return sub("문화목회 자료실","법인의 행사 안내, 교육 자료와 지난 소식을 찾아보세요.")+
      `<div class="wrap subbody">${resources("archive")}<div class="toolbar">
      <label><span>검색</span><input class="search" id="search" type="search" placeholder="제목·본문으로 찾기" value="${esc(archive.query)}"></label>
      <label><span>분류</span><select id="filter"><option value="">전체</option>${postTypes.map(t=>`<option ${archive.type===t?"selected":""}>${esc(t)}</option>`).join("")}</select></label></div>
      <p class="meta" id="result-count" aria-live="polite"></p><div class="listing results-grid" id="results"></div><nav class="pager" id="pages" aria-label="게시물 목록 페이지"></nav></div>`;
  }
  function archiveResults() {
    const term = archive.query.trim().toLocaleLowerCase();
    const filtered = data.posts.filter(p=>(!archive.type||archive.type===p.type) && (p.title+" "+p.search).toLocaleLowerCase().includes(term));
    const max = Math.max(1,Math.ceil(filtered.length/9));
    archive.page = Math.min(max,Math.max(1,archive.page));
    document.getElementById("result-count").textContent = filtered.length+"건";
    document.getElementById("results").innerHTML = filtered.slice((archive.page-1)*9,archive.page*9).map(p=>
      `<a class="text-card" href="#post/${p.id}"><span class="meta">${esc(p.type)}</span><h3>${esc(p.title)}</h3><time class="meta" datetime="${p.date}">${p.date}</time></a>`
    ).join("") || '<p class="empty">조건에 맞는 글이 없습니다.</p>';
    document.getElementById("pages").innerHTML = filtered.length ? Array.from({length:max},(_,i)=>
      `<button data-page="${i+1}" aria-label="${i+1}쪽" ${i+1===archive.page?'aria-current="page"':""}>${i+1}</button>`).join("") : "";
  }
  function article(id) {
    const p = data.posts.find(post=>post.id===id);
    if (!p) return sub("글을 찾을 수 없습니다","",pageLink("archive","자료실로"));
    const files = p.attachments.length ? `<section class="post-files"><h2>첨부파일</h2><ul>${p.attachments.map(a=>
      `<li><a href="${esc(a.src)}" target="_blank" rel="noopener noreferrer">${esc(a.name)} 원본 열기</a></li>`).join("")}</ul></section>` : "";
    const ids = [...new Set([...p.videos, relatedVideos[id]].filter(id=>id && filmsById.has(id)))];
    const films = ids.length ? `<section class="post-films"><h2>관련 영상</h2><div class="film-items">${ids.map(v=>movieCard(filmsById.get(v))).join("")}</div></section>` : "";
    return `<div class="wrap"><header class="article-head"><span class="meta">${esc(p.type)}</span><h1>${esc(p.title)}</h1><time datetime="${p.date}">${p.date}</time></header>
      <div class="subbody"><article class="detail editorial"><div class="entry-body">${p.html}</div>${files}${films}
      <div class="actions">${pageLink("archive","자료실 목록으로")}${external(p.url,"기존 게시물 보기")}</div></article></div></div>`;
  }
  function films() {
    return sub("문화목회 영상","총회문화법인 공식 유튜브 채널의 영상을 만나보세요.",external(channel,"법인 유튜브 채널","pill dark"))+
      `<div class="wrap subbody">${resources("films")}<div class="listing">${data.videos.map(movieCard).join("")}</div></div>`;
  }
  function gallery() {
    const galleryGroups = [...new Set(data.gallery.map(p=>p.group))];
    const sections = galleryGroups.map(g=>`<section class="published-album"><h2 class="stack-title">사진첩 ${g}</h2><div class="album-grid">${
      data.gallery.map((p,i)=>p.group!==g ? "" : `<button type="button" data-photo="${i}" aria-label="사진첩 ${g}, 사진 ${p.number} 크게 보기">
        ${picture(p.image,p.caption || "사진첩 "+g+" · 현장 사진 "+p.number)}</button>`).join("")
    }</div></section>`).join("");
    return sub("사진첩","두 사진첩에 담긴 문화목회 현장입니다. 사진을 선택하면 법인이 공개한 원본도 열 수 있습니다.")+`<div class="wrap subbody">${resources("gallery")}${sections}</div>`;
  }
  function visit() {
    return sub("오시는길","대한예수교장로회 총회문화법인 사무국")+
      `<div class="wrap subbody"><article class="detail editorial"><h2>사무국 방문 안내</h2>
      <dl class="info-list"><dt>이용시간</dt><dd>${esc(data.visit.hours)}</dd></dl>
      <div class="actions">${external(base+"g7u81h4d","법인에서 주소·지도·연락처 보기","pill dark")}</div></article></div>`;
  }
  function policy(key) {
    const title = key==="terms" ? "이용약관" : "개인정보처리방침";
    const rows = data.policies[key].split(/\n/).map(s=>s.trim()).filter(Boolean);
    const content = rows.map(s=>/^제\s*\d+\s*조/.test(s) && s.length<88 ? `<h2>${esc(s)}</h2>` : `<p>${esc(s)}</p>`).join("");
    const placeholder = key==="terms" ? "사이트명" : "회사명";
    return sub(title,"기존 홈페이지에 게시된 문서입니다.")+`<div class="wrap subbody"><article class="detail legal">
      <p class="document-note">기존 게시본에는 ‘${placeholder}’ 표기가 남아 있습니다.</p>${content}</article></div>`;
  }

  const weekdays = ["일","월","화","수","목","금","토"];
  const keyOf = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  function dayDate(key) { const [y,m,d]=key.slice(0,10).split("-").map(Number);return new Date(y,m-1,d,12); }
  function displayDate(s) {
    const d=dayDate(s);
    return `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 (${weekdays[d.getDay()]})`;
  }
  function inDay(e, key) {
    const first=e.start.slice(0,10), end=e.end?.slice(0,10) || first;
    if (e.start.length===10 && end>first) return key>=first && key<end;
    return key>=first && key<=end;
  }
  function calendarShell() {
    const list=[...data.events].reverse().map(e=>`<li><a href="#event/${e.id}"><time datetime="${e.start.slice(0,10)}">${e.start.slice(0,10)}</time><strong>${esc(e.title)}</strong></a></li>`).join("");
    return sub("행사일정","법인이 달력에 게시한 공연과 포럼 일정을 확인하세요.")+
      `<div class="wrap subbody">${resources("calendar")}<div id="calendar-view"></div><section class="event-list"><h2 class="stack-title">공개 행사 ${data.events.length}건</h2><ul>${list}</ul></section></div>`;
  }
  function calendarView() {
    const y=calDate.getFullYear(), m=calDate.getMonth(), d=calDate.getDate();
    const first=new Date(y,m,calMode==="month"?1:d,12);
    if (calMode!=="day") first.setDate(first.getDate()-first.getDay());
    const total=calMode==="month" ? Math.ceil((new Date(y,m,1).getDay()+new Date(y,m+1,0).getDate())/7)*7 : calMode==="week"?7:1;
    let hasEvent=false;
    const cells=[];
    for (let i=0;i<total;i++) {
      const day=new Date(first);
      day.setDate(first.getDate()+i);
      const events=data.events.filter(e=>inDay(e,keyOf(day)));
      if (events.length) hasEvent=true;
      cells.push(`<div class="day ${day.getMonth()===m?"":"other"} ${calMode==="day"?"single":""}">${day.getDate()}${calMode==="day"?"일 ("+weekdays[day.getDay()]+")":""}
        ${events.map(e=>pageLink("event/"+e.id,e.title,"")).join("")}</div>`);
    }
    const title=calMode==="month"?y+"년 "+(m+1)+"월":calMode==="day"?displayDate(keyOf(calDate)):keyOf(first)+"부터 한 주";
    const modes=[["month","월"],["week","주"],["day","일"]].map(([k,l])=>`<button class="${k===calMode?"active":""}" data-cal="${k}" aria-pressed="${k===calMode}">${l}</button>`).join("");
    const headers=calMode==="day"?"":weekdays.map(day=>`<div class="dow">${day}</div>`).join("");
    document.getElementById("calendar-view").innerHTML=`<div class="cal-top"><h2>${title}</h2><div class="toolbar">
      <button data-cal="prev" aria-label="이전 기간">이전</button><button data-cal="next" aria-label="다음 기간">다음</button><button data-cal="today">오늘</button>${modes}</div></div>
      <div class="month-grid">${headers}${cells.join("")}</div>${hasEvent?"":'<p class="calendar-msg">이 기간에 등록된 행사가 없습니다.</p>'}`;
  }
  function changeCal(cmd) {
    if (cmd==="today") calDate=new Date();
    else if (["month","week","day"].includes(cmd)) calMode=cmd;
    else {
      const dir=cmd==="prev"?-1:1;
      if (calMode==="month") calDate=new Date(calDate.getFullYear(),calDate.getMonth()+dir,1,12);
      else calDate.setDate(calDate.getDate()+dir*(calMode==="week"?7:1));
    }
    calendarView();
  }
  function eventPage(id) {
    const e=data.events.find(x=>x.id===id);
    if (!e) return sub("행사를 찾을 수 없습니다","",pageLink("calendar","달력으로"));
    const time=e.start.length>10 ? " "+e.start.slice(11,16)+(e.end?.length>10?" ~ "+e.end.slice(11,16):"") : "";
    const detail=paragraphs(e.text.split(/\n/).map(s=>s.trim()).filter(Boolean));
    return sub(e.title,displayDate(e.start)+time)+`<div class="wrap subbody"><article class="detail editorial">${detail}
      <div class="actions">${e.post?pageLink("post/"+e.post,"행사 공지 보기"):e.title.includes("새참음악회")?pageLink("program/0","새참음악회 소개"):""}
      ${pageLink("calendar","행사 달력으로","pill line")}</div></article></div>`;
  }

  function openPanel(title,content) {
    delete panel.dataset.photoIndex;
    panelContent.innerHTML=`<h2 id="panel-title">${esc(title)}</h2>${content}`;
    if (!panel.open) panel.showModal();
  }
  function support() {
    const giving=data.support;
    openPanel("문화목회 후원안내",`<p>${esc(giving.intro)}</p><h3>후원 혜택</h3>
      <ol class="panel-list">${giving.benefits.map(v=>`<li>${esc(v)}</li>`).join("")}</ol>
      <div class="actions">${external(base+"ee965kzl","법인 후원안내 원본 보기","pill dark")}${pageLink("visit","사무국 안내","pill line")}</div>`);
  }
  function openVideo(id) {
    const v=filmsById.get(id);
    if (!v) return;
    const watch="https://www.youtube.com/watch?v="+id;
    const player=
      `<a class="watch-cover" href="${watch}" target="_blank" rel="noopener noreferrer" aria-label="${esc(v.title)} 유튜브에서 재생"><img src="${esc(v.thumb)}" alt="${esc(v.title)} 유튜브 썸네일"><span aria-hidden="true">▶</span></a>`;
    openPanel(v.title,`${player}<p class="tiny">${esc(v.author)}${v.seconds?"　"+duration(v.seconds):""}</p>
      <div class="actions">${external(watch,"YouTube에서 보기","pill dark")}</div>`);
  }
  function openPhoto(index, focusControl = "") {
    const p=data.gallery[index];
    if (!p) return;
    const title=p.caption || "사진첩 "+p.group+" · 사진 "+p.number;
    const step=(delta,label)=>`<button type="button" class="pill line" data-photo-step="${delta}" ${data.gallery[index+delta]?"":"disabled"}>${label}</button>`;
    openPanel(title,`${picture(p.image,title,"panel-photo")}<p>${external(p.image.original,"이 사진 원본 보기")}</p><div class="photo-nav">${step(-1,"이전 사진")}
      <span aria-live="polite">${index+1} / ${data.gallery.length}</span>${step(1,"다음 사진")}</div>`);
    panel.dataset.photoIndex=String(index);
    if (focusControl) {
      const button=panelContent.querySelector(`[data-photo-step="${focusControl}"]:not(:disabled)`)
        || panelContent.querySelector("[data-photo-step]:not(:disabled)");
      button?.focus({preventScroll:true});
    }
  }
  function credits() {
    openPanel("사진과 영상 출처",`<p>법인의 사업 소개, 행사 포스터, 사진첩과 공식 유튜브 영상에서 가져왔습니다. 작업장에는 행사 제목과 장소·사물을 담은 사진 일부를 표시합니다. 원본은 각 자료에서 열 수 있습니다.</p>
      <div class="actions">${external(base,"법인 홈페이지")}${external(channel,"법인 유튜브 채널")}</div>`);
  }
  function motion() {
    revealObserver?.disconnect();
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      main.classList.remove("motion-ready"); return;
    }
    main.classList.add("motion-ready");
    revealObserver=new IntersectionObserver(entries=>{
      for (const e of entries) if (e.isIntersecting) {e.target.classList.add("seen"); revealObserver.unobserve(e.target);}
    },{rootMargin:"0px 0px 16px 0px",threshold:.02});
    main.querySelectorAll(".reveal").forEach(n=>revealObserver.observe(n));
  }
  function render() {
    let [route,arg=""]=(location.hash.slice(1)||"home").split("/");
    if (route==="content") {if (main.childElementCount) {main.focus();return;} route="home";}
    if (panel.open) panel.close();
    for (const link of sectionLinks) {
      if (link.dataset.pages.split(" ").includes(route)) {
        link.setAttribute("aria-current", link.hash === location.hash ? "page" : "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
    const pages={home,about:()=>about("about"),purpose:()=>about("purpose"),org:()=>about("org"),projects:()=>projects(arg),
      program:()=>program(arg),archive:archivePage,post:()=>article(arg),films,gallery,calendar:calendarShell,event:()=>eventPage(arg),
      visit,terms:()=>policy("terms"),privacy:()=>policy("privacy")};
    main.innerHTML=Object.hasOwn(pages,route)?pages[route]():sub("화면을 찾을 수 없습니다","",pageLink("home","홈으로"));
    if (route==="archive") archiveResults();
    if (route==="calendar") calendarView();
    document.title=route==="home"?"총회문화법인":(main.querySelector("h1")?.textContent||"문화목회")+" | 총회문화법인";
    window.scrollTo({top:0,behavior:"instant"});
    main.focus({preventScroll:true}); motion(); CultureArt.refresh();
  }
  window.addEventListener("hashchange",render);
  function releaseMenu() {
    pressedMenu?.classList.remove("is-pressed");
    pressedMenu = null;
  }
  document.addEventListener("pointerdown",event=>{
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    releaseMenu();
    pressedMenu = event.target.closest(".menu-link");
    pressedMenu?.classList.add("is-pressed");
  },{passive:true});
  for (const type of ["pointerup","pointercancel","lostpointercapture"]) {
    document.addEventListener(type,event=>{
      if (event.pointerType === "touch" && event.isPrimary) releaseMenu();
    },{passive:true});
  }
  window.addEventListener("blur",releaseMenu);
  document.addEventListener("click",event=>{
    const el=event.target.closest("a,button");
    if (!el) return;
    if (el.matches(".skip")) {event.preventDefault();main.focus();return;}
    if (el.hasAttribute("data-dismiss")) {panel.close();return;}
    if (el.dataset.panel==="support") {
      support();
      supportMenu.setAttribute("aria-expanded","true");
    }
    if (el.dataset.panel==="credits") credits();
    if (el.dataset.film) openVideo(el.dataset.film);
    if (el.hasAttribute("data-photo")) openPhoto(Number(el.dataset.photo));
    if (el.dataset.photoStep) openPhoto(Number(panel.dataset.photoIndex)+Number(el.dataset.photoStep),el.dataset.photoStep);
    if (el.dataset.page) {archive.page=Number(el.dataset.page);archiveResults();document.getElementById("results").scrollIntoView({block:"start"});}
    if (el.dataset.cal) changeCal(el.dataset.cal);
    if (el.tagName==="A" && el.getAttribute("href")===location.hash) {
      if (panel.open) panel.close();
      if (location.hash==="#home") window.scrollTo(0,0);
    }
  });
  document.addEventListener("error",event=>{
    const img=event.target;
    if (img instanceof HTMLImageElement && img.dataset.original) {
      const original=img.dataset.original;
      delete img.dataset.original;
      img.src=original;
    }
  },true);
  panel.addEventListener("click",event=>{
    if (event.target!==panel) return;
    const box=panel.getBoundingClientRect();
    if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) panel.close();
  });
  panel.addEventListener("keydown",event=>{
    if (!panel.hasAttribute("data-photo-index") || !["ArrowLeft","ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const delta=event.key==="ArrowLeft"?-1:1;
    openPhoto(Number(panel.dataset.photoIndex)+delta,String(delta));
  });
  panel.addEventListener("close",()=>{
    if (!panel.open) {
      panelContent.replaceChildren();
      supportMenu.setAttribute("aria-expanded","false");
    }
  });
  document.addEventListener("input",event=>{
    if (event.target.id==="search") {archive.query=event.target.value;archive.page=1;archiveResults();}
  });
  document.addEventListener("change",event=>{
    if (event.target.id==="filter") {archive.type=event.target.value;archive.page=1;archiveResults();}
  });
  render();
})();
