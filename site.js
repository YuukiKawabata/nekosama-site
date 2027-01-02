(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const menu = $('.menu'), nav = $('#navigation');
  const expand = yes => {
    nav.classList.toggle('open', yes);
    menu.setAttribute('aria-expanded', String(yes));
    menu.setAttribute('aria-label', yes ? 'メニューを閉じる' : 'メニューを開く');
  };
  menu.onclick = () => {
    const open = !nav.classList.contains('open');
    expand(open);
    if (open) nav.querySelector('a').focus({preventScroll: true});
  };
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) expand(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { expand(false); menu.focus(); }
  });
  document.addEventListener('focusin', e => { if (!e.target.closest('.mast')) expand(false); });
  matchMedia('(min-width: 931px)').addEventListener('change', () => expand(false));
  if (!$('.home')) return;

  const audio = new Audio();
  audio.preload = 'none';
  let playing = null;
  function silence() {
    audio.pause();
    if (playing) {
      playing.classList.remove('active');
      if (playing.dataset.label) playing.querySelector('span').textContent = playing.dataset.label;
    }
    playing = null;
  }
  audio.onended = silence;
  const bell = $('.chime');
  const answer = $('.answer');
  let joyTimer;
  bell.onclick = () => {
    clearTimeout(joyTimer);
    bell.classList.add('joy');
    answer.textContent = 'よきかな！';
    joyTimer = setTimeout(() => {
      bell.classList.remove('joy');
      answer.textContent = '';
    }, 2300);
    silence();
    playing = bell;
    bell.classList.add('active');
    audio.src = 'media/suzu.m4a';
    audio.volume = 0.52;
    audio.play().catch(e => { if (e.name !== 'AbortError' && playing === bell) silence(); });
  };
  $$('.listen').forEach(btn => {
    btn.dataset.label = btn.querySelector('span').textContent;
    btn.onclick = () => {
      const again = playing === btn;
      silence();
      if (again) return;
      playing = btn;
      btn.classList.add('active');
      btn.querySelector('span').textContent = '音を止める';
      audio.src = 'media/' + btn.dataset.audio + '.m4a';
      audio.volume = 0.72;
      audio.play().catch(e => {
        if (e.name === 'AbortError' || playing !== btn) return;
        silence();
        btn.querySelector('span').textContent = 'もう一度音を聴く';
      });
    };
  });
  function choose(selector, onChange) {
    const buttons = $$(selector + ' button');
    buttons.forEach((btn, i) => {
      btn.onclick = () => {
        if (btn.getAttribute('aria-pressed') === 'true') return;
        silence();
        buttons.forEach(b => b.setAttribute('aria-pressed', String(btn === b)));
        onChange(i);
      };
      btn.onkeydown = e => {
        if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const next = buttons[(i + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length];
        next.focus(); next.click();
      };
    });
  }
  const samples = [
    ['おやつを１分待たせたら、','神様の目が開きました。', ['15:00','14','よきかな！　満面の笑顔'], ['15:01','18','お供えはまだか？　じっと見つめるねこさま。']],
    ['朝いちばんのごあいさつも、','眠る前のひと言も。', ['朝','01','朝じゃぞ'], ['夜','02','よき夢を']],
    ['がんばったあの人と、','がんばった自分にも。', ['おつかれさま','04','よう頑張った'], ['ひと息','24','神もひと休み']]
  ];
  choose('.episodes', i => {
    const [first, second, ...pair] = samples[i];
    $('#episode').replaceChildren(first, document.createElement('br'), second);
    $$('.pair figure').forEach((panel,j) => {
      const [label, id, alt] = pair[j];
      panel.querySelector('figcaption').textContent = label;
      changePhoto(panel.querySelector('img'), 'sample-'+id, alt);
    });
  });
  const stories = [
    [$('#story h3').textContent, $('#story p').textContent, 'pat', $('.main-photo img').alt, 'nap', $('.inset img').alt, 'purr', '喉の音を聴く'],
    ['箱ひとつから、わが家に。','空っぽの部屋に、まずは段ボールをひとつ。さっきまでのぞき込んでいた子が、いつのまにか中に。壁や床、窓も好きな組み合わせにできます。','box-09','段ボールをのぞき込む猫','box-12','段ボールのふちから耳だけが見える猫','box0','はこねこの声を聴く'],
    ['となりに、もう一匹。','ご縁を貯めたら、ふたり暮らしも。鼻先を寄せたり、毛づくろいをしあったり。ふたりのおしゃべりにも、耳を傾けてみてください。','friends','秋の部屋に並んで座る茶白とハチワレの猫','tilt','呼びかけに首をかしげるこむぎ','callA','子猫の声を聴く']
  ];
  const setAudio = (el,file,label) => {
    el.dataset.audio = file; el.dataset.label = label; el.querySelector('span').textContent = label;
  };
  function changePhoto(img, name, alt) {
    img.src = 'media/' + name + '.webp'; img.alt = alt;
  }
  choose('.switch', i => {
    const [title, detail, a, alt, b, alt2, sound, label] = stories[i];
    $('#story h3').textContent = title; $('#story p').textContent = detail;
    $('#story blockquote span').textContent = [
      'わしは赤子ではない。もっとなでよ',
      '段ボールは、紙でできた城である',
      '「わしらは、似ておるかのう」\n「耳の数が同じじゃ」'
    ][i];
    changePhoto($('.main-photo img'), a, alt); changePhoto($('.inset img'), b, alt2);
    $('.album').dataset.story = i;
    setAudio($('#moment'), sound, label);
  });
  const seasons = [
    ['spring', '満開の桜と、木漏れ日の差す春の縁側', '桜の木から、小鳥のさえずり。', 'yard-tit'],
    ['summer', '雨に濡れた紫陽花と緑の濃い夏の庭', '紫陽花の葉を、雨粒がとんとん。', 'yard-rain'],
    ['autumn', '夕焼けに染まるもみじと秋の縁側', 'もみじの下で、秋の虫が演奏会。', 'yard-crickets'],
    ['winter', '屋根や庭石に雪が積もった冬の庭', 'ふわり、ぽとり。枝から雪の落ちる音。', 'yard-snow']
  ];
  function weather(i) {
    const host = $('.weather'); host.replaceChildren();
    for (let j = 0; j < [9,54,8,36][i]; j++) {
      const dot = document.createElement('i');
      dot.style.cssText = 'left:' + Math.random()*109 + '%;animation-delay:-' + Math.random()*11 +
        's;animation-duration:' + [6,0.65,5,5][i]*(1 + Math.random()) + 's';
      host.append(dot);
    }
  }
  weather(0);
  choose('.months', i => {
    const [key, alt, text, file] = seasons[i];
    $('.view').dataset.season = key;
    changePhoto($('.view img'), 'garden-'+key, alt); weather(i);
    $('#seasonText').textContent = text;
    setAudio($('#nature'),file,'春夏秋冬'[i]+'の音を聴く');
  });

  const dialog = $('.theater'), video = $('video');
  const movies = [
    ['snow', '雪、とれるかな。','窓辺で舞う雪を目で追い、前足でつかもうとする子猫。'],
    ['box', 'そこにいたの？','部屋に置いた段ボールに近づき、中にすっぽり隠れる子猫。'],
    ['komugi', 'こむぎ、と呼ぶと。','こむぎが名前を呼ばれて首をかしげます。何日も一緒に暮らすうちに覚えた癖です。']
  ];
  let index = 0;
  function play(n) {
    silence();
    index = (n + movies.length) % movies.length;
    const [file,title,description] = movies[index];
    $('#currentTitle').textContent = title;
    $('#count').textContent = (index+1) + ' / ' + movies.length;
    $('.video-state').textContent = '';
    video.setAttribute('aria-label', title+'　'+description);
    video.poster = 'media/'+file+'.webp';
    video.src = 'media/'+file+'.mp4';
    if (!dialog.open) { dialog.showModal(); document.documentElement.classList.add('modal'); }
    video.play().catch(e => {
      if (e.name !== 'AbortError') $('.video-state').textContent = e.name==='NotAllowedError'?'再生ボタンを押してください。':'動画を再生できませんでした。';
    });
  }
  $$('[data-movie]').forEach(btn => btn.onclick = () => play(Number(btn.dataset.movie)));
  $('.prev').onclick = () => play(index-1); $('.next').onclick = () => play(index+1);
  $('.close').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  dialog.onclose = () => {
    video.pause(); video.removeAttribute('src'); video.load();
    document.documentElement.classList.remove('modal');
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { silence(); video.pause(); } });
})();
