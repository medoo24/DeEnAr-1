/* Deutsch Wortschatz Lab — application controller. */
(() => {
  "use strict";

  const content = window.GermanContent;
  if (!content) throw new Error("GermanContent failed to load.");

  const KEYS = {
    visited:"deutsch-lab-visited-v1", bookmarks:"deutsch-lab-bookmarks-v1",
    mastery:"deutsch-lab-mastery-v1", theme:"deutsch-lab-theme-v1",
    rate:"deutsch-lab-rate-v1", voice:"deutsch-lab-voice-v1",
    quiz:"deutsch-lab-quiz-v1", errors:"deutsch-lab-errors-v1", lang:"deutsch-lab-language-v2"
  };

  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const storage = {
    get(key){ try{return localStorage.getItem(key);}catch{return null;} },
    set(key,val){ try{localStorage.setItem(key,val);}catch{} },
    remove(key){ try{localStorage.removeItem(key);}catch{} }
  };
  const readJSON = (key,fallback) => { try{return JSON.parse(storage.get(key)) ?? fallback;}catch{return fallback;} };
  const writeJSON = (key,val) => storage.set(key,JSON.stringify(val));
  const escapeHTML = value => String(value).replace(/[&<>'"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"})[ch]);
  const stripHTML = html => { const el=document.createElement("div"); el.innerHTML=html; return (el.textContent||"").replace(/\s+/g," ").trim(); };
  const shuffle = array => [...array].sort(()=>Math.random()-.5);
  const allItems = content.navGroups.flatMap(group=>group.items);
  const tr = (ar,en) => state.lang === "en" ? en : ar;
  const modulesForLanguage = () => state.lang === "en" ? content.modulesEn : content.modules;
  const navForLanguage = () => state.lang === "en" ? content.navGroupsEn : content.navGroups;
  const navLabel = id => navForLanguage().flatMap(g=>g.items).find(x=>x.id===id)?.label || id;
  const categoryLabel = category => state.lang === "en" ? (content.categoryEn[category] || category) : category;
  const typeLabel = type => state.lang === "en" ? (content.typeEn[type] || type) : type;
  const localField = (obj, arKey, enKey) => state.lang === "en" ? (obj[enKey] ?? obj[arKey]) : obj[arKey];

  const state = {
    lang:storage.get(KEYS.lang)==="en"?"en":"ar", route:"start", visited:new Set(readJSON(KEYS.visited,["start"])), bookmarks:readJSON(KEYS.bookmarks,[]),
    mastery:readJSON(KEYS.mastery,{}), errors:new Set(readJSON(KEYS.errors,[])),
    voices:[], voice:null, speechButton:null,
    vocabCategory:"all", vocabStatus:"all", verb:"verkaufen", verbView:"present",
    tense:"all", pronoun:"all", sentenceGroup:"all", showTranslations:true,
    dialogueIndex:0, dialogueRole:"all", readingIndex:0, flashFilter:"all", flashOrder:[],
    practiceType:"meaning", practice:null, practiceScore:{right:0,total:0},
    articleIndex:0, articleAnswered:false, orderIndex:0, orderPicked:[],
    quiz:Object.assign({index:0,score:0,answered:false,finished:false,selected:null},readJSON(KEYS.quiz,{}))
  };

  const els = {
    nav:$("#course-nav"), app:$("#app-content"), currentLabel:$("#current-section-label"),
    sidebar:$("#sidebar"), scrim:$("#sidebar-scrim"), menu:$("#menu-button"), closeSidebar:$("#sidebar-close"),
    progressLabel:$("#progress-label"), progressBar:$("#progress-bar"), resetProgress:$("#reset-progress"), clearBookmarks:$("#clear-bookmarks"),
    search:$("#site-search"), searchResults:$("#search-results"), speechRate:$("#speech-rate"), voiceSelect:$("#voice-select"),
    stopSpeech:$("#stop-speech"), print:$("#print-button"), theme:$("#theme-toggle"), bookmarksButton:$("#bookmarks-button"),
    bookmarkDialog:$("#bookmark-dialog"), bookmarkList:$("#bookmark-list"), closeBookmarks:$("#close-bookmarks"), toast:$("#toast"), languageSwitch:$("#language-switch")
  };

  const pronounLabels = ["ich","du","er / sie / es","wir","ihr","sie / Sie"];
  const haben = ["habe","hast","hat","haben","habt","haben"];
  const werden = ["werde","wirst","wird","werden","werdet","werden"];
  const verbObjects = {
    verkaufen:"Kleidung", bezahlen:"das Frühstück", schließen:"die Apotheke", warten:"auf den Zug", verlieren:"den Pass"
  };
  const preteriteForms = {
    verkaufen:["verkaufte","verkauftest","verkaufte","verkauften","verkauftet","verkauften"],
    bezahlen:["bezahlte","bezahltest","bezahlte","bezahlten","bezahltet","bezahlten"],
    schließen:["schloss","schlossest","schloss","schlossen","schlosst","schlossen"],
    warten:["wartete","wartetest","wartete","warteten","wartetet","warteten"],
    verlieren:["verlor","verlorst","verlor","verloren","verlort","verloren"]
  };

  function buildNav(){
    const groups=navForLanguage();
    els.nav.innerHTML=groups.map(group=>`<div class="nav-group"><div class="nav-group-title">${group.title}</div>${group.items.map(item=>{const index=allItems.findIndex(x=>x.id===item.id);return `<button class="nav-link" type="button" data-route="${item.id}"><span class="nav-index">${String(index+1).padStart(2,"0")}</span><span>${item.label}</span><span class="nav-mark" aria-hidden="true"></span></button>`;}).join("")}</div>`).join("");
  }

  function routeFromHash(){ const id=location.hash.replace(/^#/,""); return modulesForLanguage()[id]?id:"start"; }
  function navigate(route,replace=false){
    if(!modulesForLanguage()[route]) route="start";
    if(replace){ history.replaceState(null,"",`#${route}`); render(route); }
    else if(location.hash!==`#${route}`) location.hash=route;
    else render(route);
  }
  function moduleNav(route){
    const index=allItems.findIndex(item=>item.id===route), prev=allItems[index-1], next=allItems[index+1];
    return `<nav class="module-nav" aria-label="${tr("التنقل بين الوحدات","Module navigation")}">${prev?`<button class="secondary-button prev" data-route="${prev.id}"><small>${tr("السابق","Previous")}</small><strong>${state.lang==="en"?"←":"→"} ${navLabel(prev.id)}</strong></button>`:"<span></span>"}${next?`<button class="secondary-button next" data-route="${next.id}"><small>${tr("التالي","Next")}</small><strong>${navLabel(next.id)} ${state.lang==="en"?"→":"←"}</strong></button>`:"<span></span>"}</nav>`;
  }
  function render(route){
    cancelSpeech(); state.route=route; state.visited.add(route); writeJSON(KEYS.visited,[...state.visited]);
    const module=modulesForLanguage()[route];
    els.app.innerHTML=`<article class="module" data-module="${route}"><header class="module-header"><div><p class="eyebrow">${module.kicker}</p><h1>${module.title}</h1><p class="module-lead">${module.lead}</p></div><button class="icon-button bookmark-module ${state.bookmarks.includes(route)?"active":""}" type="button" aria-label="${tr("حفظ هذه الوحدة","Save this module")}">★</button></header>${module.html}${moduleNav(route)}</article>`;
    els.currentLabel.textContent=module.title; document.title=`${module.title} | Deutsch Wortschatz Lab`;
    updateNav(); initRoute(route); closeSidebar();
    requestAnimationFrame(()=>{ window.scrollTo({top:0,behavior:"instant"}); $("#main-content").focus({preventScroll:true}); });
  }
  function updateNav(){
    $$(".nav-link",els.nav).forEach(button=>{
      const active=button.dataset.route===state.route; button.classList.toggle("active",active); button.setAttribute("aria-current",active?"page":"false");
      button.classList.toggle("visited",state.visited.has(button.dataset.route));
    });
    const count=state.visited.size,total=allItems.length; els.progressLabel.textContent=`${count} / ${total}`; els.progressBar.style.width=`${Math.round(count/total*100)}%`;
  }

  function openSidebar(){ els.sidebar.classList.add("open"); els.scrim.hidden=false; els.menu.setAttribute("aria-expanded","true"); }
  function closeSidebar(){ els.sidebar.classList.remove("open"); els.scrim.hidden=true; els.menu.setAttribute("aria-expanded","false"); }
  function showToast(message){ els.toast.textContent=message; els.toast.hidden=false; clearTimeout(showToast.timer); showToast.timer=setTimeout(()=>els.toast.hidden=true,2400); }

  function initializeTheme(){
    const saved=storage.get(KEYS.theme)||"light"; document.documentElement.dataset.theme=saved;
    els.theme.onclick=()=>{ const next=document.documentElement.dataset.theme==="dark"?"light":"dark"; document.documentElement.dataset.theme=next; storage.set(KEYS.theme,next); };
  }

  function applyStaticLanguage(){
    const root=document.documentElement; root.lang=state.lang; root.dir=state.lang==="en"?"ltr":"rtl"; root.dataset.uiLang=state.lang;
    const setText=(selector,ar,en)=>{const el=$(selector);if(el)el.textContent=tr(ar,en);};
    const setAttr=(selector,attr,ar,en)=>{const el=$(selector);if(el)el.setAttribute(attr,tr(ar,en));};
    setText(".skip-link","انتقل إلى المحتوى","Skip to content");
    setAttr("#sidebar","aria-label","التنقل بين وحدات التعلم","Learning module navigation");
    setAttr(".brand","aria-label","الصفحة الرئيسية","Home page");
    setText(".brand small","كلمة · جملة · موقف · مراجعة","Word · sentence · situation · review");
    setAttr("#sidebar-close","aria-label","إغلاق القائمة","Close menu");
    setAttr("#course-nav","aria-label","خريطة الدرس","Lesson map");
    setText(".progress-copy span","الوحدات التي زرتها","Modules visited");
    setText("#reset-progress","تصفير التقدّم","Reset progress");
    setText("#clear-bookmarks","مسح المحفوظات","Clear saved items");
    setAttr("#menu-button","aria-label","فتح القائمة","Open menu");
    els.search.placeholder=tr("ابحث: Bahnhof، ينتظر، مغلق…","Search: Bahnhof, wait, closed…");
    setAttr("#bookmarks-button","aria-label","فتح المحفوظات","Open saved items"); setAttr("#bookmarks-button","title","المحفوظات","Saved items");
    setAttr("#theme-toggle","aria-label","تبديل المظهر","Toggle theme"); setAttr("#theme-toggle","title","المظهر","Theme");
    setText(".voice-select-wrap span","الصوت","Voice"); setAttr("#voice-select","aria-label","اختيار صوت ألماني","Choose a German voice");
    setText(".rate-control span","السرعة","Speed"); setAttr("#speech-rate","aria-label","سرعة النطق","Speech speed");
    setAttr("#stop-speech","aria-label","إيقاف النطق","Stop speech"); setAttr("#stop-speech","title","إيقاف النطق","Stop speech");
    setAttr("#print-button","aria-label","طباعة الوحدة","Print module"); setAttr("#print-button","title","طباعة","Print");
    setAttr("#search-results","aria-label","نتائج البحث","Search results");
    const footer=$(".site-footer p"); if(footer) footer.innerHTML=state.lang==="en"?"<strong>Deutsch Wortschatz Lab</strong> works offline. Pronunciation uses voices installed in your browser or operating system; Google Deutsch is selected automatically when available.":"<strong>Deutsch Wortschatz Lab</strong> يعمل دون اتصال بالإنترنت. النطق يعتمد على الأصوات المثبّتة في المتصفح أو النظام؛ يظهر Google Deutsch تلقائيًا عند توفره.";
    setText(".site-footer [data-route='reference']","افتح المرجع السريع","Open quick reference");
    setText(".dialog-head .eyebrow","محفوظ للمراجعة","Saved for review"); setText(".dialog-head h2","المحفوظات","Saved items"); setAttr("#close-bookmarks","aria-label","إغلاق","Close");
    $$('[data-language]',els.languageSwitch).forEach(b=>{const active=b.dataset.language===state.lang;b.classList.toggle("active",active);b.setAttribute("aria-pressed",active?"true":"false");});
    setAttr("#language-switch","aria-label","لغة الواجهة","Interface language");
  }

  function setLanguage(lang){
    if(lang!=="ar"&&lang!=="en")return;
    state.lang=lang; storage.set(KEYS.lang,lang); state.practice=null;
    buildNav(); applyStaticLanguage(); renderBookmarkList(); loadVoices(); render(state.route);
  }

  function loadVoices(){
    if(navigator.webdriver){ els.voiceSelect.innerHTML=`<option>Deutsch · ${tr("وضع الاختبار","Test mode")}</option>`; return; }
    if(!("speechSynthesis" in window)){ els.voiceSelect.innerHTML=`<option>${tr("النطق غير مدعوم","Speech is not supported")}</option>`; els.voiceSelect.disabled=true; return; }
    state.voices=speechSynthesis.getVoices().filter(v=>/^de([_-]|$)/i.test(v.lang) || /Deutsch|German/i.test(v.name));
    state.voices.sort((a,b)=>voiceRank(a)-voiceRank(b)||a.name.localeCompare(b.name));
    if(!state.voices.length){ els.voiceSelect.innerHTML=`<option>${tr("لا يوجد صوت ألماني","No German voice found")}</option>`; return; }
    els.voiceSelect.innerHTML=state.voices.map((voice,index)=>`<option value="${index}">${escapeHTML(cleanVoiceName(voice.name))} · ${escapeHTML(voice.lang)}</option>`).join("");
    const saved=storage.get(KEYS.voice); let index=saved?state.voices.findIndex(v=>v.name===saved):-1; if(index<0) index=0;
    els.voiceSelect.value=String(index); state.voice=state.voices[index];
  }
  function voiceRank(voice){
    const name=voice.name.toLowerCase();
    if(name.includes("google deutsch")||name.includes("google german")) return 0;
    if(name.includes("google")&&/^de-de/i.test(voice.lang)) return 1;
    if(/^de-de/i.test(voice.lang)&&/natural|online/i.test(name)) return 2;
    if(/^de-de/i.test(voice.lang)) return 3;
    return 4;
  }
  function cleanVoiceName(name){ return name.replace(/Microsoft | Online \(Natural\)|Google /g,"").trim(); }
  function cancelSpeech(){
    if("speechSynthesis" in window) speechSynthesis.cancel();
    if(state.speechButton){ state.speechButton.classList.remove("speaking"); const label=state.speechButton.dataset.defaultLabel; if(label) state.speechButton.innerHTML=label; state.speechButton=null; }
  }
  function speakText(text,button=null){
    if(!("speechSynthesis" in window)){ showToast(tr("المتصفح لا يدعم النطق الآلي","Your browser does not support text-to-speech")); return; }
    if(state.speechButton===button&&speechSynthesis.speaking){ cancelSpeech(); return; }
    cancelSpeech();
    const utterance=new SpeechSynthesisUtterance(text); utterance.lang=state.voice?.lang||"de-DE"; if(state.voice) utterance.voice=state.voice; utterance.rate=Number(els.speechRate.value)||.84; utterance.pitch=1;
    if(button){ button.dataset.defaultLabel=button.innerHTML; button.classList.add("speaking"); button.innerHTML=`<span aria-hidden='true'>■</span> ${tr("إيقاف","Stop")}`; state.speechButton=button; }
    utterance.onend=utterance.onerror=()=>cancelSpeech(); speechSynthesis.speak(utterance);
  }

  function toggleBookmark(route){
    const index=state.bookmarks.indexOf(route); if(index>=0) state.bookmarks.splice(index,1); else state.bookmarks.push(route);
    writeJSON(KEYS.bookmarks,state.bookmarks); $(".bookmark-module")?.classList.toggle("active",state.bookmarks.includes(route)); renderBookmarkList(); showToast(index>=0?tr("أزيلت من المحفوظات","Removed from saved items"):tr("حُفظت للمراجعة","Saved for review"));
  }
  function renderBookmarkList(){
    if(!state.bookmarks.length){ els.bookmarkList.innerHTML=`<div class="bookmark-empty">${tr("لا توجد وحدات محفوظة بعد.","No modules have been saved yet.")}</div>`; return; }
    const modules=modulesForLanguage();
    els.bookmarkList.innerHTML=state.bookmarks.map(id=>{const m=modules[id];return `<div class="bookmark-item"><button data-route="${id}"><strong>${m.title}</strong><small>${m.kicker}</small></button><button class="icon-button" data-remove-bookmark="${id}" aria-label="${tr("إزالة","Remove")}">×</button></div>`;}).join("");
  }

  function renderVocabulary(){
    const rawCategories=[...new Set(content.vocabulary.map(v=>v.category))];
    const filters=$("#vocab-filters"),status=$("#vocab-status-filter"),grid=$("#vocab-grid");
    const categories=["all",...rawCategories];
    filters.innerHTML=categories.map(cat=>`<button class="chip-button ${cat===state.vocabCategory?"selected":""}" data-vocab-category="${escapeHTML(cat)}" type="button">${cat==="all"?tr("الكل","All"):categoryLabel(cat)}</button>`).join("");
    status.value=state.vocabStatus;
    const items=content.vocabulary.filter(v=>(state.vocabCategory==="all"||v.category===state.vocabCategory)&&(state.vocabStatus==="all"||(state.mastery[v.id]||"new")===state.vocabStatus));
    $("#vocab-count").textContent=items.length;
    grid.innerHTML=items.map(item=>{
      const level=state.mastery[item.id]||"new"; const heading=`${item.article?`<small>${item.article}</small> `:""}${item.de}`;
      return `<article class="vocab-card status-${level}" data-word-id="${item.id}">
        <div class="vocab-head"><div><span class="word-type">${typeLabel(item.type)}</span><h3 lang="de" dir="ltr">${heading}</h3></div><button class="round-speak" type="button" data-speak="${escapeHTML(item.de)}" aria-label="${tr("نطق","Pronounce")} ${escapeHTML(item.de)}">🔊</button></div>
        <div class="translations"><strong lang="ar" dir="rtl">${item.ar}</strong><span lang="en" dir="ltr">${item.en}</span></div>
        ${item.plural?`<p class="word-meta"><b>${tr("الجمع:","Plural:")}</b> <span lang="de" dir="ltr">${item.plural}</span></p>`:""}
        <div class="example-box"><p lang="de" dir="ltr">${item.example}</p><span>${state.lang==="en"?item.exampleEn:item.translation}</span><button type="button" data-speak="${escapeHTML(item.example)}">🔊 ${tr("الجملة","Sentence")}</button></div>
        <details><summary>${tr("ملاحظة استعمال","Usage note")}</summary><p>${state.lang==="en"?item.tipEn:item.tip}</p></details>
        <div class="mastery-buttons" role="group" aria-label="${tr("درجة إتقان الكلمة","Word mastery level")}"><button class="${level==="new"?"active":""}" data-mastery="new">${tr("جديدة","New")}</button><button class="${level==="learning"?"active":""}" data-mastery="learning">${tr("أتعلمها","Learning")}</button><button class="${level==="known"?"active":""}" data-mastery="known">${tr("أتقنتها","Mastered")}</button></div>
      </article>`;
    }).join("")||`<div class="empty-state">${tr("لا توجد كلمات تطابق هذا المرشح.","No words match this filter.")}</div>`;
    updateMasterySummary();
    filters.onclick=e=>{const b=e.target.closest("[data-vocab-category]");if(!b)return;state.vocabCategory=b.dataset.vocabCategory;renderVocabulary();};
    status.onchange=()=>{state.vocabStatus=status.value;renderVocabulary();};
    grid.onclick=e=>{const mastery=e.target.closest("[data-mastery]"); if(!mastery)return;const card=mastery.closest("[data-word-id]"); state.mastery[card.dataset.wordId]=mastery.dataset.mastery; writeJSON(KEYS.mastery,state.mastery); renderVocabulary();};
  }
  function updateMasterySummary(){
    const known=content.vocabulary.filter(v=>state.mastery[v.id]==="known").length; const pct=Math.round(known/content.vocabulary.length*100);
    $("#mastery-bar").style.width=`${pct}%`; $("#mastery-label").textContent=state.lang==="en"?`${known} mastered out of ${content.vocabulary.length}`:`${known} متقنة من ${content.vocabulary.length}`;
  }

  function initArticleTrainer(){
    const nouns=content.vocabulary.filter(v=>v.article); state.articleIndex%=nouns.length; const item=nouns[state.articleIndex],box=$("#article-trainer");
    box.innerHTML=`<p class="eyebrow">${tr("اختر الأداة","Choose the article")}</p><h3 lang="de" dir="ltr">___ ${item.de}</h3><p>${state.lang==="en"?item.en:item.ar}</p><div class="choice-row">${["der","die","das"].map(a=>`<button type="button" data-article="${a}" ${state.articleAnswered?"disabled":""}>${a}</button>`).join("")}</div><div id="article-feedback"></div>`;
    box.onclick=e=>{const b=e.target.closest("[data-article]"); if(!b||state.articleAnswered)return; state.articleAnswered=true; const ok=b.dataset.article===item.article; b.classList.add(ok?"correct":"wrong"); $$('[data-article]',box).find(x=>x.dataset.article===item.article)?.classList.add("correct"); $("#article-feedback").innerHTML=`<p class="feedback ${ok?"good":"bad"}">${ok?tr("صحيح","Correct"):tr("ليست الأداة الصحيحة","That is not the correct article")}: <strong lang="de" dir="ltr">${item.article} ${item.de}</strong></p><button class="primary-button" id="next-article" type="button">${tr("الكلمة التالية","Next word")}</button>`; $("#next-article").onclick=()=>{state.articleIndex=(state.articleIndex+1)%nouns.length;state.articleAnswered=false;initArticleTrainer();};};
  }

  function renderVerbStage(){
    const verb=content.verbs[state.verb], stage=$("#verb-stage"), object=verbObjects[state.verb], meaning=state.lang==="en"?verb.meaningEn:verb.meaning;
    if(state.verbView==="present"){
      stage.innerHTML=`<div class="verb-summary"><div><p class="eyebrow">Präsens</p><h2 lang="de" dir="ltr">${verb.label}</h2><p>${meaning}</p></div><button class="round-speak large" data-speak="${escapeHTML(verb.pattern)}">🔊</button></div><div class="conjugation-grid">${pronounLabels.map((p,i)=>`<button data-speak="${escapeHTML(`${p.split(" /")[0]} ${verb.present[i]} ${object}.`)}"><span lang="de" dir="ltr">${p}</span><strong lang="de" dir="ltr">${verb.present[i]}</strong><small>🔊</small></button>`).join("")}</div><div class="example-banner"><span lang="de" dir="ltr">${verb.pattern}</span><button data-speak="${escapeHTML(verb.pattern)}">${tr("استمع","Listen")}</button></div>`;
    } else if(state.verbView==="past"){
      stage.innerHTML=`<div class="verb-summary"><div><p class="eyebrow">Perfekt & Präteritum</p><h2 lang="de" dir="ltr">${verb.label}</h2><p>${verb.aux} · ${verb.participle} · ${verb.preterite}</p></div></div><div class="table-wrap"><table><thead><tr><th>${tr("الضمير","Pronoun")}</th><th>Perfekt</th><th>Präteritum</th><th>${tr("استماع","Listen")}</th></tr></thead><tbody>${pronounLabels.map((p,i)=>{const subject=p.split(" /")[0],perf=`${capitalize(subject)} ${haben[i]} ${object} ${verb.participle}.`,pret=`${capitalize(subject)} ${preteriteForms[state.verb][i]} ${object}.`;return `<tr><td lang="de" dir="ltr">${p}</td><td lang="de" dir="ltr">${haben[i]} … ${verb.participle}</td><td lang="de" dir="ltr">${preteriteForms[state.verb][i]}</td><td><button class="tiny-speak" data-speak="${escapeHTML(perf+" "+pret)}">🔊</button></td></tr>`;}).join("")}</tbody></table></div>`;
    } else {
      stage.innerHTML=`<div class="verb-summary"><div><p class="eyebrow">Futur I</p><h2 lang="de" dir="ltr">werden + ${verb.label}</h2><p>${tr("الفعل المصرف في المركز الثاني، والمصدر في نهاية الجملة.","The conjugated verb is in position two, and the infinitive is at the end.")}</p></div></div><div class="conjugation-grid">${pronounLabels.map((p,i)=>{const subject=capitalize(p.split(" /")[0]),sentence=`${subject} ${werden[i]} ${object} ${verb.label}.`;return `<button data-speak="${escapeHTML(sentence)}"><span lang="de" dir="ltr">${subject}</span><strong lang="de" dir="ltr">${werden[i]} … ${verb.label}</strong><small>🔊</small></button>`;}).join("")}</div>`;
    }
  }

  function initVerbs(){
    const select=$("#verb-select"),tabs=$("#verb-tense-tabs"); select.innerHTML=Object.entries(content.verbs).map(([key,v])=>`<option value="${key}">${v.label} — ${state.lang==="en"?v.meaningEn:v.meaning}</option>`).join(""); select.value=state.verb;
    select.onchange=()=>{state.verb=select.value;renderVerbStage();}; tabs.onclick=e=>{const b=e.target.closest("[data-verb-view]");if(!b)return;state.verbView=b.dataset.verbView;$$('button',tabs).forEach(x=>x.classList.toggle("active",x===b));renderVerbStage();};
    $$('[data-verb-view]',tabs).forEach(x=>x.classList.toggle("active",x.dataset.verbView===state.verbView)); renderVerbStage();
  }

  function renderTenses(){
    const tenses=["all",...new Set(content.tenseExamples.map(x=>x.tense))], filters=$("#tense-filters"),pron=$("#pronoun-filter"),grid=$("#tense-grid");
    filters.innerHTML=tenses.map(t=>`<button class="chip-button ${t===state.tense?"selected":""}" data-tense="${t}">${t==="all"?tr("الكل","All"):t}</button>`).join("");
    const pvals=["all",...new Set(content.tenseExamples.map(x=>x.pronoun))]; pron.innerHTML=pvals.map(p=>`<option value="${p}">${p==="all"?tr("كل الضمائر","All pronouns"):p}</option>`).join(""); pron.value=state.pronoun;
    const items=content.tenseExamples.filter(x=>(state.tense==="all"||x.tense===state.tense)&&(state.pronoun==="all"||x.pronoun===state.pronoun));
    grid.innerHTML=items.map(x=>`<article class="tense-card"><div class="tense-top"><span>${x.tense}</span><small>${state.lang==="en"?x.timeEn:x.time}</small></div><p class="tense-form">${state.lang==="en"?x.formEn:x.form}</p><h3 lang="de" dir="ltr">${x.de}</h3><p>${state.lang==="en"?x.en:x.ar}</p><button data-speak="${escapeHTML(x.de)}">🔊 ${tr("استمع","Listen")}</button></article>`).join("");
    filters.onclick=e=>{const b=e.target.closest("[data-tense]");if(!b)return;state.tense=b.dataset.tense;renderTenses();}; pron.onchange=()=>{state.pronoun=pron.value;renderTenses();};
  }

  const mapRoutes = [
    {name:"من المحطة إلى الصيدلية",nameEn:"From the station to the pharmacy",text:"Gehen Sie geradeaus und dann nach links. Die Apotheke ist links neben dem Café.",pos:"pharmacy"},
    {name:"إلى حافلة المطار",nameEn:"To the airport bus",text:"Gehen Sie nach rechts und dann geradeaus. Der Flughafen-Bus ist außen.",pos:"airport"},
    {name:"إلى المقهى في الأعلى",nameEn:"To the café upstairs",text:"Gehen Sie geradeaus, dann nach rechts und fahren Sie nach oben. Das Café ist links.",pos:"cafe"}
  ];
  function initDirections(){
    const buttons=$("#route-buttons"),instruction=$("#route-instruction"),walker=$("#walker");
    buttons.innerHTML=mapRoutes.map((r,i)=>`<button class="${i===0?"active":""}" data-map-route="${i}">${state.lang==="en"?r.nameEn:r.name}</button>`).join("");
    const show=i=>{const r=mapRoutes[i];$$('[data-map-route]',buttons).forEach((b,j)=>b.classList.toggle("active",j===i));walker.className=`walker at-${r.pos}`;instruction.innerHTML=`<p lang="de" dir="ltr">${r.text}</p><button data-speak="${escapeHTML(r.text)}">🔊 ${tr("استمع إلى الطريق","Listen to the route")}</button>`;};
    buttons.onclick=e=>{const b=e.target.closest("[data-map-route]");if(b)show(Number(b.dataset.mapRoute));}; show(0);
  }

  function renderSentences(){
    const rawGroups=[...new Set(content.sentenceBank.map(x=>x.group))],groups=["all",...rawGroups],filters=$("#sentence-filters"),list=$("#sentence-list"),toggle=$("#translation-toggle");
    filters.innerHTML=groups.map(g=>`<button class="chip-button ${g===state.sentenceGroup?"selected":""}" data-sentence-group="${g}">${g==="all"?tr("الكل","All"):state.lang==="en"?(content.sentenceBank.find(x=>x.group===g)?.groupEn||g):g}</button>`).join(""); toggle.checked=state.showTranslations;
    const items=content.sentenceBank.filter(x=>state.sentenceGroup==="all"||x.group===state.sentenceGroup);
    list.innerHTML=items.map((x,i)=>`<article class="sentence-card"><span class="sentence-number">${String(i+1).padStart(2,"0")}</span><div><small>${state.lang==="en"?x.groupEn:x.group}</small><h3 lang="de" dir="ltr">${highlightWords(x.de)}</h3><p class="translation ${state.showTranslations?"":"hidden"}">${state.lang==="en"?x.en:x.ar}</p></div><button class="round-speak" data-speak="${escapeHTML(x.de)}">🔊</button></article>`).join("");
    filters.onclick=e=>{const b=e.target.closest("[data-sentence-group]");if(!b)return;state.sentenceGroup=b.dataset.sentenceGroup;renderSentences();}; toggle.onchange=()=>{state.showTranslations=toggle.checked;renderSentences();};
  }

  function highlightWords(sentence){
    const words=[...content.vocabulary].sort((a,b)=>b.de.length-a.de.length).map(v=>v.de.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    return escapeHTML(sentence).replace(new RegExp(`\\b(${words.join("|")})\\b`,"gi"),'<mark>$1</mark>');
  }

  function renderDialogues(){
    const list=$("#dialogue-list"),stage=$("#dialogue-stage"),dialogue=content.dialogues[state.dialogueIndex];
    list.innerHTML=content.dialogues.map((d,i)=>`<button class="${i===state.dialogueIndex?"active":""}" data-dialogue="${i}"><span>${i+1}</span><div><strong>${state.lang==="en"?d.titleEn:d.title}</strong><small>${d.place}</small></div></button>`).join("");
    const full=dialogue.lines.map(l=>l[1]).join(" ");
    stage.innerHTML=`<div class="dialogue-head"><div><p class="eyebrow">${dialogue.place}</p><h2>${state.lang==="en"?dialogue.titleEn:dialogue.title}</h2></div><button class="primary-button" data-speak="${escapeHTML(full)}">🔊 ${tr("الحوار كاملًا","Full dialogue")}</button></div><div class="role-switch"><span>${tr("وضع التمثيل:","Role-play mode:")}</span><button class="${state.dialogueRole==="all"?"active":""}" data-role="all">${tr("إظهار الكل","Show all")}</button><button class="${state.dialogueRole==="A"?"active":""}" data-role="A">${tr("أنا A","I am A")}</button><button class="${state.dialogueRole==="B"?"active":""}" data-role="B">${tr("أنا B","I am B")}</button></div><div class="dialogue-lines">${dialogue.lines.map(line=>{const hidden=state.dialogueRole===line[0],translation=state.lang==="en"?line[3]:line[2];return `<article class="dialogue-line speaker-${line[0]} ${hidden?"role-hidden":""}"><span class="speaker">${line[0]}</span><div><p lang="de" dir="ltr">${hidden?"••••••••••••":line[1]}</p><small>${hidden?tr("قل الجملة بنفسك ثم اضغط إظهار","Say the line yourself, then reveal it"):translation}</small></div><button data-reveal-line="${hidden?escapeHTML(line[1]):""}" data-speak="${hidden?"":escapeHTML(line[1])}">${hidden?tr("إظهار","Reveal"):"🔊"}</button></article>`;}).join("")}</div>`;
    list.onclick=e=>{const b=e.target.closest("[data-dialogue]");if(!b)return;state.dialogueIndex=Number(b.dataset.dialogue);renderDialogues();};
    stage.onclick=e=>{const role=e.target.closest("[data-role]");if(role){state.dialogueRole=role.dataset.role;renderDialogues();return;}const reveal=e.target.closest("[data-reveal-line]");if(reveal&&reveal.dataset.revealLine){speakText(reveal.dataset.revealLine,reveal);reveal.closest(".dialogue-line").querySelector("p").textContent=reveal.dataset.revealLine;reveal.textContent="🔊";reveal.dataset.speak=reveal.dataset.revealLine;reveal.dataset.revealLine="";}};
  }

  function renderReadings(){
    const tabs=$("#reading-tabs"),stage=$("#reading-stage"),r=content.readings[state.readingIndex];
    tabs.innerHTML=content.readings.map((x,i)=>`<button class="${i===state.readingIndex?"active":""}" data-reading="${i}"><span>${x.level}</span><strong>${x.title}</strong></button>`).join("");
    stage.innerHTML=`<div class="reading-head"><div><p class="eyebrow">${r.level}</p><h2 lang="de" dir="ltr">${r.title}</h2></div><button class="primary-button" data-speak="${escapeHTML(r.text)}">🔊 ${tr("استمع للقطعة","Listen to the passage")}</button></div><p class="reading-text" lang="de" dir="ltr">${highlightWords(r.text)}</p><details class="translation-panel"><summary>${tr("إظهار الترجمة العربية","Show English translation")}</summary><p>${state.lang==="en"?r.en:r.ar}</p></details><div class="reading-questions"><h3>${tr("أسئلة الفهم","Comprehension questions")}</h3>${r.questions.map((q,i)=>`<details><summary lang="de" dir="ltr">${i+1}. ${q}</summary><p>${tr("أجب بالألمانية اعتمادًا على النص، ثم أعد قراءة الجملة الداعمة.","Answer in German using the text, then reread the supporting sentence.")}</p></details>`).join("")}</div>`;
    tabs.onclick=e=>{const b=e.target.closest("[data-reading]");if(!b)return;state.readingIndex=Number(b.dataset.reading);renderReadings();};
  }

  const builderComplements = {
    warten:[["auf den Zug am Bahnhof","القطار في المحطة","the train at the station"],["auf das Frühstück","الفطور","breakfast"],["außen am Flughafen","في الخارج بالمطار","outside at the airport"]],
    bezahlen:[["das Frühstück am Flughafen","الفطور في المطار","breakfast at the airport"],["die Kleidung","الملابس","the clothes"],["ein Taxi","سيارة أجرة","a taxi"]],
    verkaufen:[["billige Kleidung","ملابس رخيصة","cheap clothes"],["eine teure Jacke","سترة غالية","an expensive jacket"],["Kaffee am Bahnhof","قهوة في المحطة","coffee at the station"]],
    schließen:[["die Apotheke früh","الصيدلية مبكرًا","the pharmacy early"],["den Laden spät","المتجر متأخرًا","the shop late"],["die Tür von innen","الباب من الداخل","the door from inside"]],
    verlieren:[["den Pass im Urlaub","جواز السفر في الإجازة","the passport on vacation"],["die Fahrkarte am Bahnhof","التذكرة في المحطة","the ticket at the station"],["den Koffer am Flughafen","الحقيبة في المطار","the suitcase at the airport"]]
  };
  const builderPronouns={ich:{label:"Ich",i:0,ar:"أنا",en:"I"},du:{label:"Du",i:1,ar:"أنت",en:"you"},er:{label:"Er",i:2,ar:"هو",en:"he"},wir:{label:"Wir",i:3,ar:"نحن",en:"we"},ihr:{label:"Ihr",i:4,ar:"أنتم",en:"you (plural)"},sie:{label:"Sie",i:5,ar:"هم",en:"they"},Sie:{label:"Sie",i:5,ar:"حضرتك",en:"formal you"}};
  function initBuilder(){
    const form=$("#sentence-builder"),verbSelect=$("#builder-verb"),objectSelect=$("#builder-object");
    const fillObjects=()=>{objectSelect.innerHTML=builderComplements[verbSelect.value].map(([de,ar,en])=>`<option value="${escapeHTML(de)}" data-ar="${escapeHTML(ar)}" data-en="${escapeHTML(en)}">${de}</option>`).join("");};
    const build=()=>{const p=builderPronouns[$("#builder-pronoun").value],tense=$("#builder-tense").value,key=verbSelect.value,v=content.verbs[key],obj=objectSelect.value;let sentence,formula;
      if(tense==="present"){sentence=`${p.label} ${v.present[p.i]} ${obj}.`;formula=tr("فاعل + فعل مصرّف + تكملة","subject + conjugated verb + complement");}
      else if(tense==="perfect"){sentence=`${p.label} ${haben[p.i]} ${obj} ${v.participle}.`;formula=tr("فاعل + haben + تكملة + Partizip II","subject + haben + complement + past participle");}
      else if(tense==="preterite"){sentence=`${p.label} ${preteriteForms[key][p.i]} ${obj}.`;formula=tr("فاعل + Präteritum + تكملة","subject + simple past + complement");}
      else {sentence=`${p.label} ${werden[p.i]} ${obj} ${v.label}.`;formula=tr("فاعل + werden + تكملة + Infinitiv","subject + werden + complement + infinitive");}
      $("#builder-result").innerHTML=`<p class="eyebrow">${tr("الجملة الناتجة","Generated sentence")}</p><h2 lang="de" dir="ltr">${sentence}</h2><p>${state.lang==="en"?p.en:p.ar} · ${state.lang==="en"?v.meaningEn:v.meaning} · ${objectSelect.selectedOptions[0].dataset[state.lang]}</p><div class="formula-strip">${formula}</div><button class="primary-button" data-speak="${escapeHTML(sentence)}">🔊 ${tr("استمع","Listen")}</button>`;
    };
    verbSelect.onchange=()=>{fillObjects();build();}; fillObjects(); form.onsubmit=e=>{e.preventDefault();build();}; form.onchange=build; build(); initOrderGame();
  }

  const orderGames = [
    {tokens:["Gestern","habe","ich","am","Bahnhof","gewartet."],answer:"Gestern habe ich am Bahnhof gewartet."},
    {tokens:["Die","Apotheke","ist","heute","geschlossen."],answer:"Die Apotheke ist heute geschlossen."},
    {tokens:["Wir","werden","früh","zum","Flughafen","fahren."],answer:"Wir werden früh zum Flughafen fahren."},
    {tokens:["Gehen","Sie","geradeaus","und","dann","nach","links."],answer:"Gehen Sie geradeaus und dann nach links."}
  ];
  function initOrderGame(){
    const game=orderGames[state.orderIndex%orderGames.length],box=$("#word-order-game");state.orderPicked=[];const renderOrder=()=>{const remaining=game.tokens.map((t,i)=>({t,i})).filter(x=>!state.orderPicked.includes(x.i));box.innerHTML=`<p class="eyebrow">${tr("رتّب الكلمات","Arrange the words")}</p><div class="order-answer" lang="de" dir="ltr">${state.orderPicked.map(i=>game.tokens[i]).join(" ")||"…"}</div><div class="token-bank">${remaining.map(x=>`<button data-token="${x.i}" lang="de">${x.t}</button>`).join("")}</div><div class="order-actions"><button class="secondary-button" id="undo-token" ${state.orderPicked.length?"":"disabled"}>${tr("تراجع","Undo")}</button><button class="primary-button" id="check-order">${tr("تحقق","Check")}</button></div><div id="order-feedback"></div>`;
      box.onclick=e=>{const token=e.target.closest("[data-token]");if(token){state.orderPicked.push(Number(token.dataset.token));renderOrder();return;}if(e.target.id==="undo-token"){state.orderPicked.pop();renderOrder();return;}if(e.target.id==="check-order"){const made=state.orderPicked.map(i=>game.tokens[i]).join(" ");const ok=made===game.answer;$("#order-feedback").innerHTML=`<p class="feedback ${ok?"good":"bad"}">${ok?tr("ترتيب صحيح","Correct order"):tr("راجع موضع الفعل","Check the verb position")}. <span lang="de" dir="ltr">${game.answer}</span></p><button id="next-order" class="secondary-button">${tr("جملة أخرى","Another sentence")}</button>`;$("#next-order").onclick=()=>{state.orderIndex=(state.orderIndex+1)%orderGames.length;initOrderGame();};}};
    };renderOrder();
  }

  function renderFlashcards(){
    const filters=$("#flash-filters"),grid=$("#flash-grid"),count=$("#flash-count"),rawTags=[...new Set(content.vocabulary.map(c=>c.category))],tags=["all",...rawTags];
    filters.innerHTML=tags.map(t=>`<button class="chip-button ${t===state.flashFilter?"selected":""}" data-flash-filter="${t}">${t==="all"?tr("الكل","All"):categoryLabel(t)}</button>`).join("");
    let cards=content.vocabulary.map((v,i)=>({...v,original:i,front:`${v.article?v.article+" ":""}${v.de}`})).filter(c=>state.flashFilter==="all"||c.category===state.flashFilter);
    if(!state.flashOrder.length)state.flashOrder=cards.map(c=>c.original); cards.sort((a,b)=>state.flashOrder.indexOf(a.original)-state.flashOrder.indexOf(b.original)); count.textContent=state.lang==="en"?`${cards.length} cards`:`${cards.length} بطاقة`;
    grid.innerHTML=cards.map(c=>`<div class="flashcard" tabindex="0" role="button" aria-pressed="false" data-flash-card><div class="flash-inner"><div class="flash-face flash-front"><span class="flash-tag">${categoryLabel(c.category)}</span><strong lang="de" dir="ltr">${c.front}</strong><small>${tr("اضغط لقلب البطاقة","Click to flip the card")}</small></div><div class="flash-face flash-back"><span class="flash-tag">${tr("الترجمات","Translations")}</span><div class="flash-meaning"><span><b>AR</b><strong lang="ar" dir="rtl">${c.ar}</strong></span><span><b>EN</b><strong lang="en" dir="ltr">${c.en}</strong></span></div><div class="flash-example"><p class="de-example" lang="de" dir="ltr">${c.example}</p><p class="translation-line" lang="ar" dir="rtl"><b>AR</b><span>${c.translation}</span></p><p class="translation-line" lang="en" dir="ltr"><b>EN</b><span>${c.exampleEn}</span></p></div><button class="tiny-speak" data-speak="${escapeHTML(c.front+". "+c.example)}">🔊 ${tr("استمع","Listen")}</button></div></div></div>`).join("");
    filters.onclick=e=>{const b=e.target.closest("[data-flash-filter]");if(!b)return;state.flashFilter=b.dataset.flashFilter;state.flashOrder=[];renderFlashcards();};
    grid.onclick=e=>{if(e.target.closest("[data-speak]"))return;const card=e.target.closest("[data-flash-card]");if(card){card.classList.toggle("flipped");card.setAttribute("aria-pressed",card.classList.contains("flipped"));}};
    grid.onkeydown=e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-flash-card]")){e.preventDefault();e.target.classList.toggle("flipped");e.target.setAttribute("aria-pressed",e.target.classList.contains("flipped"));}};
    $("#shuffle-flashcards").onclick=()=>{state.flashOrder=shuffle(cards.map(c=>c.original));renderFlashcards();};
    $("#reset-flashcards").onclick=()=>$$('[data-flash-card]',grid).forEach(c=>{c.classList.remove("flipped");c.setAttribute("aria-pressed","false");});
  }

  const practiceBanks = {
    cloze:[
      {q:"Die Apotheke ist heute ____.",options:["geschlossen","geradeaus","gestern","weit"],answer:0,explain:"geschlossen يصف المكان المغلق."},
      {q:"Wir warten ____ den Zug.",options:["für","auf","mit","bei"],answer:1,explain:"warten auf + Akkusativ."},
      {q:"Das Frühstück ist schon ____.",options:["fertig","besetzt","links","möglich"],answer:0,explain:"fertig = جاهز."},
      {q:"Der Flughafen ist nicht nah, sondern ____.",options:["leer","weit","heiß","offen"],answer:1,explain:"عكس nah هو weit."}
    ],
    direction:[
      {q:"Gehen Sie ______. لا تنعطف.",options:["links","rechts","geradeaus","unten"],answer:2,explain:"geradeaus = إلى الأمام مباشرة."},
      {q:"Die Apotheke ist على يسار المحطة.",options:["rechts vom Bahnhof","links vom Bahnhof","oben am Bahnhof","außen Bahnhof"],answer:1,explain:"links von + Dativ."},
      {q:"المقهى في الأعلى.",options:["Das Café ist unten.","Das Café ist innen.","Das Café ist oben.","Das Café ist weit."],answer:2,explain:"oben = في الأعلى."}
    ],
    conjugation:[
      {q:"du + schließen",options:["du schließe","du schließt","du schließen","du geschlossen"],answer:1,explain:"du schließt."},
      {q:"wir + warten (Präsens)",options:["wir wartet","wir warten","wir wartest","wir gewartet"],answer:1,explain:"wir يأخذ صيغة المصدر غالبًا: wir warten."},
      {q:"ich + verlieren (Perfekt)",options:["ich bin verloren","ich habe verloren","ich verlor habe","ich werde verlor"],answer:1,explain:"ich habe verloren."},
      {q:"ihr + bezahlen (Futur I)",options:["ihr werdet bezahlen","ihr werden bezahlt","ihr habt bezahlen","ihr bezahlt werden"],answer:0,explain:"ihr werdet … bezahlen."}
    ]
  };

  const practiceBanksEn = {
    cloze:[
      {q:"Die Apotheke ist heute ____.",options:["geschlossen","geradeaus","gestern","weit"],answer:0,explain:"geschlossen describes a place that is closed."},
      {q:"Wir warten ____ den Zug.",options:["für","auf","mit","bei"],answer:1,explain:"Use warten auf + accusative."},
      {q:"Das Frühstück ist schon ____.",options:["fertig","besetzt","links","möglich"],answer:0,explain:"fertig means ready."},
      {q:"Der Flughafen ist nicht nah, sondern ____.",options:["leer","weit","heiß","offen"],answer:1,explain:"The opposite of nah is weit."}
    ],
    direction:[
      {q:"Gehen Sie ______. Do not turn.",options:["links","rechts","geradeaus","unten"],answer:2,explain:"geradeaus means straight ahead."},
      {q:"Complete: The pharmacy is to the left of the station.",options:["rechts vom Bahnhof","links vom Bahnhof","oben am Bahnhof","außen Bahnhof"],answer:1,explain:"Use links von + dative."},
      {q:"Choose the sentence meaning ‘The café is upstairs.’",options:["Das Café ist unten.","Das Café ist innen.","Das Café ist oben.","Das Café ist weit."],answer:2,explain:"oben means upstairs or above."}
    ],
    conjugation:[
      {q:"du + schließen",options:["du schließe","du schließt","du schließen","du geschlossen"],answer:1,explain:"The correct form is du schließt."},
      {q:"wir + warten (Präsens)",options:["wir wartet","wir warten","wir wartest","wir gewartet"],answer:1,explain:"With wir, the form normally matches the infinitive: wir warten."},
      {q:"ich + verlieren (Perfekt)",options:["ich bin verloren","ich habe verloren","ich verlor habe","ich werde verlor"],answer:1,explain:"The correct form is ich habe verloren."},
      {q:"ihr + bezahlen (Futur I)",options:["ihr werdet bezahlen","ihr werden bezahlt","ihr habt bezahlen","ihr bezahlt werden"],answer:0,explain:"The correct form is ihr werdet … bezahlen."}
    ]
  };
  function makeMeaningQuestion(){
    const item=content.vocabulary[Math.floor(Math.random()*content.vocabulary.length)], key=state.lang==="en"?"en":"ar";
    const wrong=shuffle(content.vocabulary.filter(x=>x.id!==item.id)).slice(0,3).map(x=>x[key]); const options=shuffle([item[key],...wrong]);
    return {q:state.lang==="en"?`What does ${item.article?item.article+" ":""}${item.de} mean?`:`ما معنى ${item.article?item.article+" ":""}${item.de}؟`,de:item.de,options,answer:options.indexOf(item[key]),explain:`${item.de} = ${item.ar} · ${item.en}.`,word:item.id};
  }
  function newPractice(){
    const bank=state.lang==="en"?practiceBanksEn:practiceBanks; state.practice=state.practiceType==="meaning"?makeMeaningQuestion():bank[state.practiceType][Math.floor(Math.random()*bank[state.practiceType].length)]; renderPractice();
  }
  function renderPractice(){
    const app=$("#practice-app"),q=state.practice||makeMeaningQuestion();state.practice=q;
    const labels={meaning:tr("المعنى","Meaning"),cloze:tr("أكمل الجملة","Complete the sentence"),direction:tr("الاتجاه","Direction"),conjugation:tr("التصريف","Conjugation")};
    app.innerHTML=`<div class="practice-score"><span>${tr("صحيح","Correct")} ${state.practiceScore.right}</span><span>${tr("من","Out of")} ${state.practiceScore.total}</span></div><article class="practice-card"><p class="eyebrow">${labels[state.practiceType]}</p><h2 ${q.de?'lang="de" dir="ltr"':''}>${q.q}</h2>${q.de?`<button class="round-speak" data-speak="${escapeHTML(q.de)}">🔊</button>`:""}<div class="practice-choices">${q.options.map((o,i)=>`<button data-practice-choice="${i}">${String.fromCharCode(65+i)}. ${o}</button>`).join("")}</div><div id="practice-feedback"></div></article>`;
    app.onclick=e=>{const b=e.target.closest("[data-practice-choice]");if(!b||app.dataset.answered)return;app.dataset.answered="1";const selected=Number(b.dataset.practiceChoice),ok=selected===q.answer;state.practiceScore.total++;if(ok)state.practiceScore.right++;if(!ok&&q.word){state.errors.add(q.word);writeJSON(KEYS.errors,[...state.errors]);}b.classList.add(ok?"correct":"wrong");$$('[data-practice-choice]',app)[q.answer].classList.add("correct");$("#practice-feedback").innerHTML=`<div class="feedback-panel ${ok?"good":"bad"}"><strong>${ok?tr("صحيح","Correct"):tr("راجع الإجابة","Review the answer")}</strong><p>${q.explain}</p><button class="primary-button" id="next-practice">${tr("سؤال جديد","New question")}</button></div>`;$("#next-practice").onclick=()=>{app.dataset.answered="";newPractice();};};
  }

  function initPractice(){
    const tabs=$(".practice-tabs");$$('[data-practice]',tabs).forEach(b=>b.classList.toggle("active",b.dataset.practice===state.practiceType));tabs.onclick=e=>{const b=e.target.closest("[data-practice]");if(!b)return;state.practiceType=b.dataset.practice;state.practice=null;newPractice();};newPractice();
  }

  function renderQuiz(){
    const app=$("#quiz-app"),qState=state.quiz,bank=state.lang==="en"?content.quizEn:content.quiz,total=bank.length;
    if(qState.finished){const pct=Math.round(qState.score/total*100),message=state.lang==="en"?(pct>=87?"Excellent — strong control of the vocabulary and patterns.":pct>=67?"Very good — review the questions you missed.":pct>=47?"A good start — revisit tenses and verbs, then repeat.":"Review the dictionary and practice activities before trying again."):(pct>=87?"ممتاز — تحكم قوي في الكلمات والتراكيب.":pct>=67?"جيد جدًا — راجع الأسئلة التي أخطأت فيها.":pct>=47?"بداية جيدة — عد إلى الأزمنة والأفعال ثم كرر.":"أعد القاموس والتمارين قبل المحاولة التالية.");app.innerHTML=`<div class="score-panel"><p class="eyebrow">${tr("انتهى الاختبار","Quiz complete")}</p><div class="score-number">${qState.score} / ${total}</div><h2>${message}</h2><p>${tr("النتيجة محفوظة في هذا المتصفح.","The score is saved in this browser.")}</p><button class="primary-button" id="restart-quiz">${tr("إعادة الاختبار","Restart quiz")}</button></div>`;$("#restart-quiz").onclick=()=>{state.quiz={index:0,score:0,answered:false,finished:false,selected:null};writeJSON(KEYS.quiz,state.quiz);renderQuiz();};return;}
    const q=bank[qState.index]; app.innerHTML=`<div class="quiz-progress"><strong>${tr("السؤال","Question")} ${qState.index+1} ${tr("من","of")} ${total}</strong><span>${tr("النتيجة","Score")} ${qState.score}</span></div><div class="quiz-track"><span style="width:${qState.index/total*100}%"></span></div><article class="quiz-card"><h2>${q.q}</h2><div class="quiz-choices">${q.options.map((o,i)=>`<button data-quiz-choice="${i}" ${qState.answered?"disabled":""} class="${qState.answered?(i===q.answer?"correct":i===qState.selected?"wrong":""):""}">${String.fromCharCode(65+i)}. ${o}</button>`).join("")}</div>${qState.answered?`<div class="quiz-explanation"><strong>${qState.selected===q.answer?tr("صحيح","Correct"):tr("ليست الإجابة الصحيحة","That is not the correct answer")}</strong><p>${q.explain}</p></div><button class="primary-button" id="next-question">${qState.index===total-1?tr("عرض النتيجة","Show result"):tr("السؤال التالي","Next question")}</button>`:""}</article>`;
    $$('[data-quiz-choice]',app).forEach(b=>b.onclick=()=>{if(qState.answered)return;qState.selected=Number(b.dataset.quizChoice);qState.answered=true;if(qState.selected===q.answer)qState.score++;writeJSON(KEYS.quiz,qState);renderQuiz();});
    $("#next-question")?.addEventListener("click",()=>{if(qState.index===total-1)qState.finished=true;else{qState.index++;qState.answered=false;qState.selected=null;}writeJSON(KEYS.quiz,qState);renderQuiz();});
  }

  function renderReference(){
    const el=$("#reference-table");el.innerHTML=`<table><thead><tr><th>Deutsch</th><th>العربية</th><th>English</th><th>${tr("النوع","Type")}</th><th>${tr("نطق","Audio")}</th></tr></thead><tbody>${content.vocabulary.map(v=>`<tr><td lang="de" dir="ltr">${v.article?v.article+" ":""}${v.de}</td><td lang="ar" dir="rtl">${v.ar}</td><td lang="en" dir="ltr">${v.en}</td><td>${typeLabel(v.type)}</td><td><button class="tiny-speak" data-speak="${escapeHTML(v.de)}">🔊</button></td></tr>`).join("")}</tbody></table>`;
  }

  function initRoute(route){
    const map={vocabulary:renderVocabulary,nouns:initArticleTrainer,verbs:initVerbs,tenses:renderTenses,directions:initDirections,sentences:renderSentences,dialogues:renderDialogues,readings:renderReadings,builder:initBuilder,flashcards:renderFlashcards,practice:initPractice,quiz:renderQuiz,reference:renderReference};
    if(map[route])map[route]();
  }

  function performSearch(query){
    const q=query.trim().toLowerCase(); if(!q){els.searchResults.hidden=true;return;}
    const results=[],modules=modulesForLanguage();
    content.vocabulary.forEach(v=>{if([v.de,v.ar,v.en,v.example,v.translation,v.exampleEn,v.category,content.categoryEn[v.category]].join(" ").toLowerCase().includes(q))results.push({route:"vocabulary",title:`${v.article?v.article+" ":""}${v.de}`,sub:`${state.lang==="en"?v.en:v.ar} · ${v.example}`});});
    allItems.forEach(item=>{const m=modules[item.id];if([m.title,m.kicker,m.lead,stripHTML(m.html)].join(" ").toLowerCase().includes(q))results.push({route:item.id,title:m.title,sub:m.kicker});});
    els.searchResults.innerHTML=results.slice(0,10).map(r=>`<button data-route="${r.route}" role="option"><strong>${r.title}</strong><small>${escapeHTML(r.sub).slice(0,110)}</small></button>`).join("")||`<div class="search-empty">${tr("لا توجد نتائج.","No results found.")}</div>`;els.searchResults.hidden=false;
  }

  function capitalize(text){return text.charAt(0).toUpperCase()+text.slice(1);}

  document.addEventListener("click",e=>{
    const route=e.target.closest("[data-route]"); if(route){navigate(route.dataset.route);els.searchResults.hidden=true;if(els.bookmarkDialog.open)els.bookmarkDialog.close();return;}
    const speak=e.target.closest("[data-speak]"); if(speak&&speak.dataset.speak){e.stopPropagation();speakText(speak.dataset.speak,speak);return;}
    const bookmark=e.target.closest(".bookmark-module"); if(bookmark){toggleBookmark(state.route);return;}
    const remove=e.target.closest("[data-remove-bookmark]"); if(remove){toggleBookmark(remove.dataset.removeBookmark);return;}
    if(!e.target.closest(".search-box")&&!e.target.closest("#search-results"))els.searchResults.hidden=true;
  });

  window.addEventListener("hashchange",()=>render(routeFromHash()));
  els.menu.onclick=openSidebar;els.closeSidebar.onclick=closeSidebar;els.scrim.onclick=closeSidebar;els.languageSwitch.onclick=e=>{const b=e.target.closest("[data-language]");if(b&&b.dataset.language!==state.lang)setLanguage(b.dataset.language);};
  els.resetProgress.onclick=()=>{state.visited=new Set([state.route]);writeJSON(KEYS.visited,[state.route]);updateNav();showToast(tr("تم تصفير التقدّم","Progress reset"));};
  els.clearBookmarks.onclick=()=>{state.bookmarks=[];writeJSON(KEYS.bookmarks,[]);renderBookmarkList();$(".bookmark-module")?.classList.remove("active");showToast(tr("تم مسح المحفوظات","Saved items cleared"));};
  els.bookmarksButton.onclick=()=>{renderBookmarkList();els.bookmarkDialog.showModal();};els.closeBookmarks.onclick=()=>els.bookmarkDialog.close();
  els.stopSpeech.onclick=cancelSpeech;els.print.onclick=()=>window.print();
  els.speechRate.value=storage.get(KEYS.rate)||"0.84";els.speechRate.onchange=()=>storage.set(KEYS.rate,els.speechRate.value);
  els.voiceSelect.onchange=()=>{state.voice=state.voices[Number(els.voiceSelect.value)]||null;if(state.voice)storage.set(KEYS.voice,state.voice.name);};
  els.search.oninput=()=>performSearch(els.search.value);els.search.onkeydown=e=>{if(e.key==="Escape"){els.search.value="";els.searchResults.hidden=true;}if(e.key==="Enter"){const first=$("[data-route]",els.searchResults);if(first)navigate(first.dataset.route);}};
  document.addEventListener("keydown",e=>{if(e.key==="/"&&!/input|textarea|select/i.test(document.activeElement.tagName)){e.preventDefault();els.search.focus();}});

  buildNav();initializeTheme();applyStaticLanguage();renderBookmarkList();loadVoices();if("speechSynthesis" in window)speechSynthesis.onvoiceschanged=loadVoices;navigate(routeFromHash(),true);
})();
