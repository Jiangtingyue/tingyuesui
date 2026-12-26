'use strict';
const by=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
const pages=[
 ['01　/　V1',by('heading').innerHTML,by('desc').innerHTML,'翻开旧版相册'],
 ['02　/　ARCHIVE','','','去看记忆'],
 ['03 &nbsp; / &nbsp; V19.4 — V21.2','<span class="line">我什么时候说过</span><span class="line">喜欢<em>草莓蛋糕</em>？</span>','<p>House 有时会把 AI 自己说过的话，算成我的偏好。两句话里都有「草莓」，意思却差得很远。</p><p>我先让每条记忆都能找到原话，后来又把我和 AI 的发言分开存。写进偏好之前，先查清楚是谁说的。</p>','再看一次回放'],
 ['04 &nbsp; / &nbsp; V21.3','<span class="line">同一句话，</span><span class="line">怎么送了<em>两遍</em>？</span>','<p>我逐轮翻看发给模型的内容，发现有些原话还在眼前，记忆系统又把它们找了回来。</p><p>于是我加了一步核对。原话还在这轮对话里，就省掉第二份。重新跑完同一组 17 轮对话，重复带入记忆的轮数从 7 降到了 0。</p>','走进现在的 House'],
 ['05 &nbsp; / &nbsp; DECEMBER &nbsp; · &nbsp; V22','<span class="line">这次，记忆馆</span><span class="line">有了<em>一扇彩窗</em>。</span>','<p>七月，「记忆馆」是网页上的一块小卡片。十二月，再点一次，我能走进一间彩窗花房。</p><p>我把日历、日记和共读放进了九格柜。每一格都能打开。今天的 House 有了十八间房，首页上还是七月写下的那两个字。</p>','再看一次换装']
];
let current=0,assistant=false,checked=false;
const steps=all('.step'),sheets=all('.sheet'),dlg=by('lightbox'),rooms=all('#room img'),roomButtons=all('.roomtabs button');
by('lastHome').src=by('today').src;
function fit(wrap){if(wrap.clientWidth){let fr=wrap.querySelector('.original');
 if(!fr.shadowRoot){const root=fr.attachShadow({mode:'open'});root.appendChild(by(fr.dataset.template).content.cloneNode(true))}
 fr.style.transform='scale('+(wrap.clientWidth/Number(wrap.dataset.width))+')'}}
const ro=new ResizeObserver(list=>list.forEach(entry=>fit(entry.target)));
all('.arch').forEach(el=>{ro.observe(el);fit(el)});
const frames=[["V1", "树洞", "按记忆复原", "一行字，|一个发送键。", "左边是历史对话，右边是聊天框。点一下「发送」，第一版就逛完了。", "最早的截图还没找到。这里按记忆选了紫色，两句对话是示意。", "first"], ["V5.1", "夜空紫", "按更新记录复原", "紫色的色号，|居然还在。", "旧的更新记录里写着「保留紫色基因」。后面还特意加了个括号，里面是 #d4a0e0。", "这一页借用了下一版的布局，按记录复原夜空紫、玻璃面板和在线的小绿点。", "purple"], ["V5.2", "暖糖玻璃", "历史源码", "原来这盏灯，|这么早就有了。", "「今晚也给你留着一盏灯」。", "翻开旧代码，这句话就写在聊天框正中间。那会儿的树洞是奶油底，按钮带一点玫瑰粉。", "rose"], ["V6", "水边小屋", "概念页节选", "先有了「回家」，|才有了这栋房子。", "「这里是你与小机器人一起停靠的水边小屋。」", "七月的概念页上已经有了「回家」。再往上看一排，陪人聊个天，还得算体力、心情和代币。", "july"], ["V7.6 / 7.6.1", "晴天和暴雨", "截图节选", "同一个家，|两种天气。", "晴天能看见街角的树影，下起暴雨，窗外就换成了水里的绣球花。", "两张首页放到一起才发现，换了整片风景，门口值班的还是同一个小机器人。", "weather"], ["V7.6", "玻璃卡片", "原版截图", "这一屏，|全是玻璃。", "日记一块，共读一块，连心跳都单独占了一块。光顾着让玻璃透亮，一整条街也跟着挤进了屋里。", "标题倒是很喜欢。「把日子住下来」。", "old10"], ["V7.6.3 / 7.7", "手机上的家", "原版截图", "把一条街，|塞进手机。", "左边的首页把城堡、机器人和菜单都带上了。右边是下一版的生活页，先摆出今天要做的事。", "那时手机上已经有了「继续今天」这个按钮。", "phones"], ["V8.8", "晴天门牌", "原版截图", "小机器人，|今天换班。", "晴天的街景还在。门口那一大块磨砂玻璃缩成一块门牌，左上角挂了一只撑伞的兔子。", "再往下，只留了记忆、生活和足迹三个入口。", "eight15"], ["V8.8", "绣球花", "原版截图", "门牌也能|浮在水面上。", "换到这张，街道又变回绣球花。玻璃门牌落在水面正中间，底下四枚按钮也跟着浮了起来。", "隔了好几版，水还是留了下来。", "eight22"], ["V8.8", "奶油兔", "历史页面", "那时它还叫|「大西瓜」。", "左上角写着「大西瓜」，正中间是戴草莓帽的奶油兔。", "树洞里那句「今晚也给你留着一盏灯」，到了兔子这儿，变成了「晚上好，家里一直亮着灯」。", "augustpage"], ["V8.9.8", "生活的小抽屉", "原版截图", "日记有了纸，|悄悄话有了信封。", "我开始给每件小事找一样能拿在手里的东西。共读是摞起来的书，日记是本黄色的横线本。", "这页最上面写着「生活的小抽屉」。后来，抽屉终于有了柜子。", "eight31"], ["V10.8", "找回原话", "原版截图", "还记得，|在哪儿说的吗？", "要找一句以前说过的话，最好连它在哪个窗口、前后聊了什么，都能一起找回来。", "这一版把导入历史、全文搜索和消息收藏放在了一起。", "eight41"], ["V15.6", "桌面上的小票机", "原版截图", "日历旁边，|多了一台小票机。", "左边有日历、书架和待办，右边忽然冒出一个棕色的盒子。", "把当天的记录打成一张小票，收进旁边的盒子里。那时，桌上的东西已经快把整条街挡住了。", "eight58"], ["V15.6", "小票机特写", "原版截图", "把这一天，|打成一张小票。", "放大再看，上半截是黑色打印机，下半截是用来接小票的盒子。", "到了 V16，这个网页和本地服务一起被装进了 Mac 应用。", "eight60"], ["V19.6", "去见他", "运行截图", "只留一个入口，|叫「去见他」。", "这一张运行截图里，日历、便签、小票机都退到了画面外。中间是「回家」和一枚小小的按钮。", "从一屏塞满东西，到只剩这几个字，隔了好几次改版。", "eight65"], ["V22", "生活柜", "原版截图", "抽屉，|终于装进了柜子。", "还记得铺满一整屏的玻璃卡片吗？日记、共读、日历，现在都各有一个抽屉。", "柜子顶上还给向日葵留了点地方。", "life"], ["V22", "记忆馆", "原版截图", "那页搜索框，|长成了花房。", "从前只能在列表里翻的记忆，如今放进了玻璃球。抬起头，还有一扇彩窗。", "房间换了模样，找到当时说过的原话依然是最要紧的事。", "memory"], ["V22", "回家", "原版截图", "灯还亮着。|到家了。", "从紫色的树洞，到漂在水面上的玻璃小屋，家里已经有了十八间房。", "门前还是七月写下的那两个字。", "home"]];
const hero=document.querySelector('.hero'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let at=0, now=false, waiting=false, playing=false, slide, flip, visible=true;
const two=n=>String(n).padStart(2,'0');
const beforeText=by('desc').innerHTML;
const afterText='<p>树洞里曾经写着「今晚也给你留着一盏灯」。</p><p>五个月后，我真的把那盏灯放进了水面上的小屋。</p>';
function stopCut(){
 clearTimeout(flip);waiting=false;
 by('beat').classList.remove('run');
 by('playLabel').textContent=now?'再换一次':'看换装';
}
function jumpTo(end,pop=false){
 stopCut();now=end;
 by('take').classList.remove('pop');by('desc').classList.remove('pop');
 by('take').parentElement.classList.toggle('was',!end);
 by('then').hidden=end;by('today').hidden=!end;
 if(!end)fit(by('then'));
 by('stamp').textContent=end?'House, December':'Tree Hole, V1';
 by('credit').textContent=end?'V22  ·  原版截图':'按记忆复原 · 示例对话';
 by('stay').setAttribute('aria-pressed',String(!end));
 by('land').setAttribute('aria-pressed',String(end));
 by('playLabel').textContent=end?'再换一次':'看换装';
 by('kicker').innerHTML=end?'01 &nbsp; / &nbsp; DECEMBER &nbsp; · &nbsp; V22':'01 &nbsp; / &nbsp; TREE HOLE &nbsp; · &nbsp; V1';
 by('desc').innerHTML=end?afterText:beforeText;
 if(pop&&!reduced.matches){
  void by('take').offsetWidth;by('take').classList.add('pop');by('desc').classList.add('pop');
 }
}
function tick(){
 clearTimeout(flip);by('beat').classList.remove('run');
 if(!waiting||document.hidden||!visible||current!==0||dlg.open)return;
 if(!by('today').naturalWidth){by('today').addEventListener('load',tick,{once:true});return}
 void by('beat').offsetWidth;by('beat').classList.add('run');
 flip=setTimeout(()=>{if(waiting&&current===0&&!document.hidden&&!dlg.open&&visible)jumpTo(true,true)},1640);
}
function replayIntro(){
 jumpTo(false);
 if(reduced.matches)return;
 waiting=true;by('playLabel').textContent='停在初版';tick();
}
by('again').onclick=()=>{if(waiting)stopCut();else if(now)replayIntro();else jumpTo(true,true)};
by('stay').onclick=()=>jumpTo(false);
by('land').onclick=()=>jumpTo(true,true);
if('IntersectionObserver' in window){
 visible=false;
 const monitor=new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.42;tick()},{threshold:[0,.42]});
 monitor.observe(by('take'));
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseRoll();tick()});
reduced.addEventListener?.('change',()=>{if(reduced.matches){stopCut();pauseRoll()}});
const names={first:[980,636.3],purple:[1060,688],rose:[1060,688],july:[440,550],augustpage:[1150,740]};
const sources={home:by('today'),memory:rooms[0],life:rooms[1]};
function arch(kind){
 const [w,h]=names[kind], wrap=document.createElement('span'), fr=document.createElement('span');
 wrap.className='arch';wrap.dataset.width=w;wrap.dataset.templateType=kind;
 wrap.style.aspectRatio=w+'/'+h;
 wrap.style.setProperty('--s',Math.min(100,100*(w/h)/(1400/909))+'%');
 fr.className='original';fr.setAttribute('inert','');fr.style.width=w+'px';fr.style.height=h+'px';fr.dataset.template=kind;wrap.append(fr);
 return wrap;
}
const images={};
all('#stills img').forEach(im=>{images[im.dataset.asset]=im});
function supply(im,priority='auto'){
 if(im?.dataset.src && !im.getAttribute('src')){
  im.fetchPriority=priority;im.src=im.dataset.src;
 }
 return im;
}
const templateLoads={july:['images/v6-after-rain.jpg'],augustpage:['images/v8-8-water.jpg','images/v8-8-rabbit.png']};
const seenUrls=new Set();
function warm(i){
 if(!frames[i])return;
 const kind=frames[i][6];
 if(templateLoads[kind])templateLoads[kind].forEach(url=>{
  if(seenUrls.has(url))return;
  const im=new Image();im.fetchPriority='low';im.src=url;seenUrls.add(url);
 });
 const ids=kind==='weather'?['old9','old18']:kind==='phones'?['old32','old36']:[kind];
 ids.forEach(key=>supply(images[key]||sources[key],'low'));
}
function frameNode(kind){
 if(names[kind])return arch(kind);
 const src=supply(sources[kind]||images[kind]);
 if(src){const img=src.cloneNode(false);img.hidden=false;img.removeAttribute('id');return img}
 const wrap=document.createElement('span');wrap.className='plate '+kind;
 const ids=kind==='weather'?['old9','old18']:['old32','old36'];
 ids.forEach(id=>wrap.appendChild(supply(images[id]).cloneNode(false)));return wrap;
}
frames.forEach(([v,name],i)=>{
 const b=document.createElement('button');
 b.title=v+' · '+name;b.setAttribute('aria-label',two(i+1)+' '+b.title);
 b.onclick=()=>go(i);by('ruler').append(b);
 by('choose').add(new Option(two(i+1)+'　'+b.title,i));
});
const marks=all('#ruler button');
const panel=by('mount').parentElement;
function album(i){
 at=i;const [v,name,source,title,line,note,kind]=frames[i];
 if(!playing)by('playText').textContent=i===frames.length-1?'重播':'连放';
 by('choose').value=i;by('selectName').textContent=v+' · '+name;
 by('count').textContent=two(i+1)+' / '+two(frames.length);
 by('last').disabled=i===0;by('forth').disabled=i===frames.length-1;
 marks.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 by('photoName').textContent=v+'　'+name;
 by('origin').textContent=source;
 panel.setAttribute('aria-description',v+' · '+name+'，'+source);
 const p=by('mount'),old=p.firstElementChild;
 if(old?.classList.contains('arch'))ro.unobserve(old);
 const el=frameNode(kind);p.replaceChildren(el);
 warm(i+1);warm(i+2);
 p.style.background=({july:'#e5efec',phones:'#e4eeed',weather:'#eae8de',eight15:'#ebefe9',eight31:'#ebe5ed',eight60:'#ede6dc'})[kind]||'#f4f0e8';
 if(el.classList.contains('arch')){ro.observe(el);fit(el)}
 by('kicker').innerHTML='02 &nbsp; / &nbsp; ARCHIVE &nbsp; · &nbsp; '+two(i+1)+' — '+frames.length;
 const [a,b]=title.split('|');by('heading').innerHTML='<span class="line">'+a+'</span><span class="line"><em>'+b+'</em></span>';
 by('desc').innerHTML='<p>'+line+'</p><p>'+note+'</p>';
}
function go(i){pauseRoll();if(i>=0&&i<frames.length)album(i)}
function pauseRoll(){
 clearTimeout(slide);playing=false;by('playText').textContent=at===frames.length-1?'重播':'连放';
 by('playGlyph').textContent='▶';by('copy').firstElementChild.setAttribute('aria-live','polite');
}
function cycle(){
 if(!playing||current!==1||dlg.open||document.hidden||at===frames.length-1){pauseRoll();return}
 slide=setTimeout(()=>{album(at+1);cycle()},at===0?1320:at===9?1550:950);
}
by('choose').onchange=e=>go(Number(e.target.value));
by('choose').onpointerdown=pauseRoll;
let swipeFrom=null,skipUntil=0;
panel.addEventListener('touchstart',e=>{
 const t=e.touches[0];swipeFrom=e.touches.length===1?[t.clientX,t.clientY]:null;
},{passive:true});
panel.addEventListener('touchend',e=>{
 if(!swipeFrom||e.touches.length)return;
 const t=e.changedTouches[0],dx=t.clientX-swipeFrom[0],dy=t.clientY-swipeFrom[1];swipeFrom=null;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.8){
  skipUntil=performance.now()+350;go(at+(dx<0?1:-1));
 }
},{passive:true});
panel.addEventListener('touchcancel',()=>swipeFrom=null);
by('last').onclick=()=>go(at-1);by('forth').onclick=()=>go(at+1);
by('playall').onclick=()=>{
 if(playing){pauseRoll();return}
 if(at===frames.length-1)album(0);
 playing=true;by('playText').textContent='暂停';by('playGlyph').textContent='Ⅱ';
 by('copy').firstElementChild.setAttribute('aria-live','off');cycle()
};
function render(n,move=true){
 if(n<0||n>=pages.length)return;
 stopCut();pauseRoll();current=n;hero.dataset.sheet=n;
 const p=pages[n];by('kicker').innerHTML=p[0];by('heading').innerHTML=p[1];by('desc').innerHTML=p[2];by('nextname').textContent=p[3];
 by('current').textContent=two(n+1);
 steps.forEach((s,i)=>{if(i===n)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current');sheets[i].hidden=i!==n;sheets[i].classList.toggle('show',i===n)});
 by('prevArrow').disabled=n===0;by('nextArrow').disabled=n===4;
 by('copy').classList.remove('show');void by('copy').offsetWidth;
 if(n>0)by('copy').classList.add('show');
 if(n===0)replayIntro();else if(n===1)album(at);else if(n===4)rooms.forEach(im=>supply(im));
 if(move&&innerWidth<821&&window.scrollY>50)window.scrollTo(0,0);
}
steps.forEach((s,i)=>s.addEventListener('click',()=>render(i)));
by('next').onclick=()=>render((current+1)%pages.length);
by('prevArrow').onclick=()=>render(current-1);by('nextArrow').onclick=()=>render(current+1);
document.addEventListener('keydown',e=>{
 if(dlg.open||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='SELECT'||!['ArrowRight','ArrowLeft'].includes(e.key))return;
 e.preventDefault();const d=e.key==='ArrowRight'?1:-1;
 if(current===1&&!steps.includes(document.activeElement)){const focus=marks.includes(document.activeElement);go(at+d);if(focus)marks[at].focus({preventScroll:true});return}
 const n=current+d;if(n<0||n>=pages.length)return;render(n);if(steps.includes(document.activeElement))steps[n].focus({preventScroll:true});
});
all('button[data-zoom]').forEach(btn=>btn.onclick=()=>{
 stopCut();pauseRoll();
 const area=btn.dataset.zoom;
 if(area==='album'&&performance.now()<skipUntil)return;
 const item=area==='hero'?(now?by('today'):by('then')):area==='album'?by('mount').firstElementChild:rooms.find(im=>!im.hidden);
 const clone=item.cloneNode(true);clone.removeAttribute('id');clone.hidden=false;
 let ratio=1400/909;
 if(item.classList.contains('arch'))ratio=Number(item.dataset.width)/parseFloat(item.firstElementChild.style.height);
 if(item.tagName==='IMG')ratio=item.naturalWidth/item.naturalHeight||ratio;
 if(item.classList.contains('weather'))ratio=1.416;
 if(item.classList.contains('phones'))ratio=.954;
 by('bigger').style.setProperty('--ratio',ratio);by('bigger').replaceChildren(clone);
 dlg.classList.toggle('narrow',ratio<1);
 by('zoomname').textContent=area==='hero'?(now?'V22　/　回家 · 原版截图':'V1　/　树洞 · 按记忆复原，示例对话'):area==='album'?frames[at].slice(0,3).join('　·　'):'V22　/　'+roomButtons[rooms.indexOf(item)].textContent;
 dlg.showModal();if(clone.classList.contains('arch')){ro.observe(clone);fit(clone)}
});
render(0,false);
by('source').onclick=()=>{assistant=!assistant;all('.utter').forEach((x,i)=>{x.classList.toggle('active',i===Number(assistant));x.classList.toggle('other',i!==Number(assistant))});by('evtype').textContent=assistant?'AI 的推测 · 不能算成我的偏好':'用户原话 · 可以记住';by('evtxt').textContent=assistant?'这句话是 AI 问的。我只说过喜欢吃草莓，没说过喜欢草莓蛋糕。':'我说的是「喜欢吃草莓」。这条偏好能追溯到我当时发的原话。';by('source').textContent=assistant?'回到我的原话 ↗':'再看 AI 的那句话 ↗'};
by('dedup').onclick=()=>{checked=!checked;by('reveal').innerHTML=checked?'保留对话中的<strong>「我喜欢吃草莓」</strong>。<br>跳过重复的 <s>「我喜欢吃草莓」</s>，记忆仍在。':'当前对话里已经有<strong>「我喜欢吃草莓」</strong>。<br>记忆系统又送来一份<strong>「我喜欢吃草莓」</strong>。';by('dedup').textContent=checked?'重看调整前 ↗':'核对一次原话 ↗'};
roomButtons.forEach((b,i)=>b.onclick=()=>{roomButtons.forEach((t,k)=>{t.setAttribute('aria-pressed',String(i===k));rooms[k].hidden=i!==k});by('roomCaption').textContent=['Memory Atlas','Life','Home'][i]+', December'});

by('close').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});dlg.onclose=()=>{let cl=by('bigger').firstElementChild;if(cl)ro.unobserve(cl);by('bigger').replaceChildren()};
