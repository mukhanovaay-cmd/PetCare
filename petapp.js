/* Pet Care — мобильный прототип. Данные берутся из data.js (PC.*). */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₸';

  /* ---------- состояние (сохраняется на телефоне) ---------- */
  const KEY = 'petcare_app_v1';
  let S = { lang: 0, xp: 0, hist: [], fav: [], badges: [], ready: false };
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const L = () => S.lang;
  const tr = (a) => (Array.isArray(a) ? (a[L()] || a[0]) : a);

  /* ---------- интерфейсные тексты: [ru, kk, en] ---------- */
  const T = {
    home: ['Главная', 'Басты', 'Home'], pets: ['Питомцы', 'Жануарлар', 'Pets'], funds: ['Сборы', 'Жинақтар', 'Funds'],
    shelters: ['Приюты', 'Панажайлар', 'Shelters'], me: ['Профиль', 'Профиль', 'Profile'],
    hi: ['Чем поможем сегодня?', 'Бүгін немен көмектесеміз?', 'How will you help today?'],
    today: ['Сегодня важнее всего','Бүгін ең қажеттісі','Most important today'],
    helpToday: ['Помочь сегодня','Қазір көмектесу','Help today'],
    waitHome: ['Ждёт дом','Үй іздеп жүр','Waiting for a home'],
    yourPet: ['Ваш питомец растёт','Досыңыз өсіп келеді','Your pet is growing'],
    toNext: ['до уровня', 'деңгейге дейін', 'to'],
    all: ['Все', 'Барлығы', 'All'], dogs: ['Собаки', 'Иттер', 'Dogs'], cats: ['Кошки', 'Мысықтар', 'Cats'],
    ast: ['Астана', 'Астана', 'Astana'], alm: ['Алматы', 'Алматы', 'Almaty'],
    verified: ['Проверенный приют', 'Тексерілген панажай', 'Verified shelter'],
    adopt: ['Хочу взять домой','Асырап алғым келеді','I want to adopt'],
    story: ['История', 'Тарихы', 'Story'], shelter: ['Приют', 'Панажай', 'Shelter'],
    demo: ['Демо-анкета по реальному приюту','Нақты панажайдың анкетасы негізіндегі демо','Demo profile from a real shelter'],
    helpFund: ['Помочь сбору','Жинаққа үлес қосу','Support this fund'],
    raised: ['собрано', 'жиналды', 'raised'], of: ['из', '/', 'of'],
    goesTo: ['На что пойдут деньги','Ақша не үшін жұмсалады','Where the money goes'],
    report: ['Отчёт с чеком','Чекпен расталған есеп','Report with receipt'],
    seeReport: ['Посмотреть отчёт', 'Есепті көру', 'See the report'],
    howReport: ['Как работает отчёт','Есеп қалай жасалады','How reports work'],
    stepsR: [['Сбор открыт','Жинақ басталды','Fund opened'], ['Сумма собрана','Қаражат жиналды','Goal reached'], ['Приют купил', 'Панажай сатып алды', 'Shelter purchased'], ['Чек опубликован', 'Чек жарияланды', 'Receipt published']],
    amount: ['Сколько хотите помочь?','Қанша сомамен көмектесесіз?','How much would you like to give?'],
    pay: ['Перейти к оплате', 'Төлемге өту', 'Go to payment'],
    payNote: ['Pet Care не принимает деньги: оплата проходит на официальной странице сбора приюта. Это прототип, переход демонстрационный.','Pet Care ақша қабылдамайды: төлем панажайдың ресми жинақ бетінде жүргізіледі. Бұл — прототип, төлемге өту тек көрсетілім үшін.','Pet Care never holds money: you pay on the shelter’s official fund page. This is a prototype; the hand-off is a demo.'],
    pickAmount: ['Выберите сумму', 'Соманы таңдаңыз', 'Choose an amount'],
    thanks: ['Спасибо!', 'Рақмет!', 'Thank you!'],
    thanksT: ['Когда приют закроет сбор, отчёт с чеком появится в вашей истории помощи.','Панажай жинақты жапқан соң, чекпен расталған есеп көмек тарихыңызда шығады.','When the shelter closes the fund, the receipt will appear in your help history.'],
    toHome: ['На главную', 'Басты бетке', 'Back home'],
    demoReport: ['Пример отчёта (демо-данные)', 'Есеп үлгісі (демо-деректер)', 'Sample report (demo data)'],
    total: ['Итого', 'Барлығы', 'Total'], date: ['Дата', 'Күні', 'Date'], bought: ['Что купили', 'Не сатып алынды', 'What was bought'],
    checkTitle: ['Что проверила Pet Care', 'Pet Care нені тексерді', 'What Pet Care checked'],
    checks: [['Документы организации', 'Ұйым құжаттары', 'Organisation documents'], ['Адрес и часы работы', 'Мекенжай мен жұмыс уақыты', 'Address and hours'], ['Официальные контакты', 'Ресми байланыстар', 'Official contacts'], ['Публикует отчёты о сборах','Жинақ есептерін жариялап отырады','Publishes fund reports']],
    checkNote: ['Так будет работать проверка: приют подтверждает данные, команда Pet Care сверяет их с открытыми источниками.','Тексеру былай жүреді: панажай деректерін растайды, ал Pet Care командасы оларды ашық дереккөздермен салыстырады.','How verification works: the shelter confirms its data and the Pet Care team checks it against public sources.'],
    needs: ['Что нужно приюту','Панажайға не қажет','What the shelter needs'],
    address: ['Адрес', 'Мекенжай', 'Address'], hours: ['Часы','Жұмыс уақыты','Hours'], phone: ['Телефон', 'Телефон', 'Phone'],
    volunteer: ['Стать волонтёром', 'Волонтёр болу', 'Volunteer'],
    petsHere: ['Питомцы приюта', 'Панажай жануарлары', 'Shelter pets'],
    ready1: ['Шаг 1 из 2 · Готовы ли вы?','1-қадам (2-ден) · Дайынсыз ба?','Step 1 of 2 · Are you ready?'],
    ready2: ['Шаг 2 из 2 · Сообщение приюту','2-қадам (2-ден) · Панажайға хабарлама','Step 2 of 2 · Message the shelter'],
    next: ['Дальше','Келесі','Next'], answerAll: ['Ответьте на все вопросы', 'Барлық сұраққа жауап беріңіз', 'Answer every question'],
    send: ['Написать приюту', 'Панажайға жазу', 'Message the shelter'], copy: ['Скопировать текст', 'Мәтінді көшіру', 'Copy text'], copied: ['Скопировано', 'Көшірілді', 'Copied'],
    msg: (p, s) => [`Здравствуйте! Я из приложения Pet Care. Хочу познакомиться с питомцем ${p}. Когда можно приехать в ${s}?`, `Сәлеметсіз бе! Pet Care қосымшасы арқылы жазып отырмын. ${p} есімді жануармен танысқым келеді. ${s} панажайына қашан келсем болады?`, `Hello! I found you on Pet Care and would love to meet ${p}. When can I visit ${s}?`],
    level: ['Уровень', 'Деңгей', 'Level'], history: ['Ваша помощь', 'Сіздің көмегіңіз', 'Your help'],
    emptyHist: ['Здесь появится всё, чем вы помогли. Начните с главной.','Мұнда жасаған барлық көмегіңіз көрінеді. Басты беттен бастаңыз.','Everything you do will appear here. Start from Home.'],
    badges: ['Награды', 'Марапаттар', 'Badges'], quiet: ['Награды появляются тихо, без всплывающих окон.','Марапаттар қалқымалы терезесіз, байқатпай қосылады.','Badges appear quietly, with no pop-ups.'],
    lang: ['Язык', 'Тіл', 'Language'],
    hAdopt: ['Заявка на знакомство','Танысуға өтінім','Meet request'], hFund: ['Помощь сбору','Жинаққа үлес','Fund support'], hVol: ['Заявка волонтёра', 'Волонтёр өтінімі', 'Volunteer request'], hReady: ['Тест готовности', 'Дайындық тесті', 'Readiness check'],
    findShelter: ['Найти приют рядом','Жақын маңдағы панажайды табу','Find a shelter nearby'],
    mostUrgent: ['Помочь самому срочному','Ең шұғыл жинаққа көмектесу','Help the most urgent'],
    chooseFirst: ['Выбрать питомца', 'Жануар таңдау', 'Choose a pet'],
    left: ['осталось', 'қалды', 'left'],
    aiTitle: ['Не знаю, кого выбрать','Кімді таңдарымды білмей тұрмын','Not sure who to choose'],
    aiSub: ['ИИ подберёт питомца из 13 приютов 7 городов под ваш образ жизни','ЖИ 7 қаладағы 13 панажайдан өмір салтыңызға сай жануар іріктейді','AI finds a shelter pet that fits your life'],
    aiStart: ['Подобрать питомца','Жануар іріктеу','Find my match'],
    aiSearching: ['ИИ сравнивает анкеты приютов…','ЖИ панажай анкеталарын салыстырып жатыр…','AI is comparing shelter profiles…'],
    aiResult: ['Кто вам подходит','Сізге кім лайық','Your best matches'],
    aiMeet: ['Познакомиться с самым подходящим','Ең лайығымен танысу','Meet the best match'],
    aiLocal: ['Подбор по правилам (ИИ доступен в версии с подключённым Claude)','Ереже бойынша іріктеу (ЖИ Claude қосылған нұсқада жұмыс істейді)','Rule-based match (AI runs where Claude is connected)'],
    aiByClaude: ['Подобрано ИИ (Claude) по вашим ответам','Жауаптарыңызға қарап ЖИ (Claude) іріктеді','Matched by AI (Claude) from your answers'],
    match: ['совпадение', 'сәйкестік', 'match'],
    forSh: ['Для приютов', 'Панажайлар үшін', 'For shelters'],
    forShSub: ['Что Pet Care даёт приютам', 'Pet Care панажайларға не береді', 'What Pet Care gives shelters'],
    voices: ['Голос приютов','Панажайлар не дейді','Shelters speak'],
    voicesNote: ['Цитаты и факты из публикаций СМИ и открытых страниц приютов. Это не отзывы о Pet Care.','БАҚ жарияланымдары мен панажайлардың ашық парақшаларынан алынған дәйексөздер. Бұл Pet Care туралы пікірлер емес.','Quotes and facts from media and shelters’ public pages. These are not reviews of Pet Care.'],
    source: ['Источник', 'Дереккөз', 'Source'],
    monthly: ['Каждый месяц', 'Ай сайын', 'Monthly']
  };
  const t = (k) => tr(T[k]);
  const cityName = (c) => tr((typeof CITY !== 'undefined' && CITY[c]) || [c]);

  /* ---------- иконки ---------- */
  const I = {
    home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    pets: '<circle cx="7" cy="8" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="17" cy="8" r="2"/><path d="M12 11c-3 0-6 3.5-6 6 0 2 2 2.5 3 2s2-1 3-1 2 .5 3 1 3 0 3-2c0-2.5-3-6-6-6z"/>',
    funds: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    shelters: '<path d="M3 20V9l9-5 9 5v11"/><path d="M9 20v-6h6v6"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 5-5 8-5s6.5 1 8 5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    check: '<path d="M5 12.5 10 17l9-10"/>'
  };
  const svg = (k, sw) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 2.2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
  const ver = () => `<span class="ver">${svg('check', 3)}${t('verified')}</span>`;

  /* ---------- маскот: растущий щенок, 5 стадий ---------- */
  function puppy(stage, size, live) {
    const D = '#06302F';
    let s = `<svg class="pup${live ? ' live' : ''}" width="${size}" height="${size}" viewBox="0 0 200 200" fill="none" aria-hidden="true">`;
    if (stage >= 3) s += `<g class="pp-new pp-house"><path d="M2 118 L40 82 L78 118 V182 H2 Z" fill="#E6E6FA" stroke="${D}" stroke-width="4" stroke-linejoin="round"/><rect x="12" y="140" width="18" height="42" rx="4" fill="#0ABAB5" stroke="${D}" stroke-width="4"/></g>`;
    s += `<ellipse class="pp-shadow" cx="100" cy="186" rx="60" ry="8" fill="${D}" opacity="0.12"/>`;
    if (stage >= 4) s += `<path class="pp-new" d="M62 108 Q100 98 138 108 L184 184 Q100 198 16 184 Z" fill="#0ABAB5" stroke="${D}" stroke-width="4" stroke-linejoin="round"/>`;
    s += `<g class="pp-body"><path class="pp-tail" d="M146 142 Q172 128 166 104" stroke="${D}" stroke-width="5" stroke-linecap="round"/><ellipse cx="100" cy="146" rx="50" ry="40" fill="#FFDAB9" stroke="${D}" stroke-width="5"/><ellipse cx="100" cy="154" rx="26" ry="22" fill="#FFFACD"/><ellipse cx="78" cy="182" rx="15" ry="9" fill="#FFDAB9" stroke="${D}" stroke-width="4"/><ellipse cx="122" cy="182" rx="15" ry="9" fill="#FFDAB9" stroke="${D}" stroke-width="4"/>`;
    if (stage >= 1) s += `<g class="pp-new"><path d="M64 108 Q100 124 136 108 L138 122 Q100 138 62 122 Z" fill="#FFB6C1" stroke="${D}" stroke-width="4" stroke-linejoin="round"/><path d="M116 122 L126 150 L110 148 L106 126 Z" fill="#FFB6C1" stroke="${D}" stroke-width="4" stroke-linejoin="round"/></g>`;
    s += `<g class="pp-head"><path class="pp-earL" d="M56 54 Q30 52 32 94 Q36 112 52 104 Q62 82 66 62 Z" fill="#F5B98A" stroke="${D}" stroke-width="5" stroke-linejoin="round"/><path class="pp-earR" d="M144 54 Q170 52 168 94 Q164 112 148 104 Q138 82 134 62 Z" fill="#F5B98A" stroke="${D}" stroke-width="5" stroke-linejoin="round"/><circle cx="100" cy="74" r="46" fill="#FFDAB9" stroke="${D}" stroke-width="5"/><ellipse cx="100" cy="92" rx="24" ry="17" fill="#FFFACD"/><g class="pp-eyes"><circle cx="80" cy="70" r="7" fill="${D}"/><circle cx="82.5" cy="67.5" r="2.4" fill="#fff"/><circle cx="120" cy="70" r="7" fill="${D}"/><circle cx="122.5" cy="67.5" r="2.4" fill="#fff"/></g><circle cx="68" cy="86" r="7" fill="#FFB6C1"/><circle cx="132" cy="86" r="7" fill="#FFB6C1"/><ellipse cx="100" cy="84" rx="8" ry="6" fill="${D}"/><path d="M92 96 Q96 101 100 96 Q104 101 108 96" stroke="${D}" stroke-width="4" stroke-linecap="round"/></g></g>`;
    if (stage >= 2) s += `<path class="pp-new pp-heart" d="M164 46 C150 36 148 24 156 20 C161 17 164 21 164 24 C164 21 167 17 172 20 C180 24 178 36 164 46 Z" fill="#FFB6C1" stroke="${D}" stroke-width="4" stroke-linejoin="round"/>`;
    if (stage >= 4) s += `<path class="pp-new pp-star" d="M100 0 L107 15 L123 16 L111 26 L115 42 L100 33 L85 42 L89 26 L77 16 L93 15 Z" fill="#FFFACD" stroke="${D}" stroke-width="4" stroke-linejoin="round"/>`;
    return s + '</svg>';
  }
  /* ---------- радость щенка: прыжок, сердечки, полоска XP, рост ---------- */
  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lastJoy() { try { const j = JSON.parse(sessionStorage.getItem('pc_joy') || 'null'); sessionStorage.removeItem('pc_joy'); return j; } catch (e) { return null; } }
  function lvAt(xp) { let i = 0; LV.forEach((l, k) => { if (xp >= l.xp) i = k; }); const n = LV[i + 1]; return { i, pct: n ? Math.round(((xp - LV[i].xp) / (n.xp - LV[i].xp)) * 100) : 100 }; }
  function joyBlock(size) {
    const j = lastJoy(); const li = levelInfo();
    const from = j ? lvAt(j.from) : { i: li.i, pct: li.pct };
    return { j, html: `<div class="joy" data-from="${from.i}" data-to="${li.i}" data-p0="${from.pct}" data-p1="${li.pct}" data-size="${size}"><div class="joy-pup">${puppy(from.i, size, true)}</div><div class="joy-hearts" aria-hidden="true"></div>
      <div class="joy-lv"><b class="joy-name">${esc(tr(LV[from.i].sub))}</b> · <span class="joy-xp">${j ? j.from : S.xp}</span> XP${j ? ` <span class="joy-plus">+${S.xp - j.from}</span>` : ''}</div><div class="bar" style="height:12px;margin:8px auto 0;max-width:240px"><i class="joy-bar" style="width:${from.pct}%"></i></div><p class="joy-up" hidden>${['Новый уровень!', 'Жаңа деңгей!', 'Level up!'][L()]}</p></div>` };
  }
  function runJoy(delay) {
    const el = document.querySelector('.joy'); if (!el) return;
    const p1 = +el.dataset.p1, to = +el.dataset.to, from = +el.dataset.from;
    const fin = () => { el.querySelector('.joy-bar').style.width = p1 + '%'; el.querySelector('.joy-xp').textContent = S.xp; el.querySelector('.joy-name').textContent = tr(LV[to].sub); if (to > from) { el.querySelector('.joy-pup').innerHTML = puppy(to, +el.dataset.size, true); el.querySelector('.joy-up').hidden = false; } };
    if (reduced()) return fin();
    setTimeout(() => {
      const pup = el.querySelector('.joy-pup'); pup.classList.add('jump');
      const hb = el.querySelector('.joy-hearts');
      hb.innerHTML = Array.from({ length: 7 }, (_, i) => `<i style="--dx:${(i - 3) * 22}px;--d:${i * 70}ms">❤</i>`).join('');
      const xpEl = el.querySelector('.joy-xp'), a = +xpEl.textContent, t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 900); xpEl.textContent = Math.round(a + (S.xp - a) * k); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      const bar = el.querySelector('.joy-bar');
      if (to > from) {
        bar.style.width = '100%';
        setTimeout(() => { pup.classList.remove('jump'); pup.innerHTML = puppy(to, +el.dataset.size, true); pup.classList.add('grow'); el.querySelector('.joy-name').textContent = tr(LV[to].sub); el.querySelector('.joy-up').hidden = false; bar.style.transition = 'none'; bar.style.width = '0%'; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = ''; bar.style.width = p1 + '%'; })); }, 1000);
      } else bar.style.width = p1 + '%';
    }, delay || 0);
  }
  /* ---------- уровни и тихие награды ---------- */
  const LV = PC.LEVELS;
  function levelInfo() {
    let i = 0; LV.forEach((l, k) => { if (S.xp >= l.xp) i = k; });
    const next = LV[i + 1];
    const pct = next ? Math.round(((S.xp - LV[i].xp) / (next.xp - LV[i].xp)) * 100) : 100;
    return { i, cur: LV[i], next, pct };
  }
  const XP = { adopt: 20, fund: 25, vol: 30, ready: 30, fav: 5 };
  const BADGE_OF = { adopt: 'first', fund: 'fund', vol: 'vol', ready: 'ready', fav: 'heart' };
  let toastT;
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1600); }
  function award(kind, label) {
    try { sessionStorage.setItem('pc_joy', JSON.stringify({ from: S.xp, kind })); } catch (e) {}
    S.xp += XP[kind] || 0;
    S.hist.unshift({ kind, label, at: Date.now() });
    S.hist = S.hist.slice(0, 30);
    if (!S.badges.includes('first')) S.badges.push('first');
    const b = BADGE_OF[kind]; if (b && !S.badges.includes(b)) S.badges.push(b);
    save();
    toast(`+${XP[kind] || 0} XP`);
  }

  /* ---------- данные ---------- */
  /* ---------- расширенная база из документа команды: 12 приютов, 7 городов ---------- */
  const CITY = { ast: ['Астана', 'Астана', 'Astana'], alm: ['Алматы', 'Алматы', 'Almaty'], shy: ['Шымкент', 'Шымкент', 'Shymkent'], kar: ['Караганда', 'Қарағанды', 'Karaganda'], pav: ['Павлодар', 'Павлодар', 'Pavlodar'], kos: ['Костанай', 'Қостанай', 'Kostanay'], ukg: ['Усть-Каменогорск', 'Өскемен', 'Ust-Kamenogorsk'] };
  const addOnce = (arr, items) => items.forEach((x) => { if (!arr.some((y) => y.id === x.id)) arr.push(x); });
  addOnce(PC.SHELTERS, [
    { id: 'vtoraya', name: '«Вторая жизнь»', city: 'shy', addr: ['Адрес уточняется через официальный аккаунт, визиты по согласованию', 'Мекенжай ресми аккаунт арқылы нақтыланады, келу — келісім бойынша', 'Address via the official account, visits by arrangement'], hours: ['По согласованию', 'Келісім бойынша', 'By arrangement'], focus: ['Спасение собак и кошек, реабилитация, пристройство, защита от жестокого обращения', 'Ит пен мысықты құтқару, оңалту, үйге беру, қатыгездіктен қорғау', 'Rescue, rehab and rehoming of dogs and cats'], ig: 'pomogi_zhivotnym', needs: [['Корма', 'Азық', 'Food'], ['Стерилизация', 'Зарарсыздандыру', 'Sterilisation'], ['Ветпрепараты', 'Ветеринарлық дәрі', 'Vet medicine'], ['Волонтёры-передержки', 'Уақытша күтетін волонтёрлер', 'Foster volunteers']] },
    { id: 'dobry', name: 'ОФ «Добрый город»', city: 'kar', addr: ['Сеть передержек и партнёрские ветклиники, адреса по согласованию', 'Уақытша күтім желісі және серіктес ветклиникалар, мекенжай — келісім бойынша', 'Foster network and partner vet clinics'], hours: ['По согласованию', 'Келісім бойынша', 'By arrangement'], focus: ['Спасение, лечение, стерилизация, каталог пристройства', 'Құтқару, емдеу, зарарсыздандыру, үйге беру каталогы', 'Rescue, treatment, sterilisation, adoption catalogue'], ig: 'dobrygorod_krg', needs: [['Оплата лечения и передержек', 'Емдеу мен уақытша күтімге төлем', 'Vet and foster costs'], ['Корма', 'Азық', 'Food'], ['Автоволонтёрство', 'Көлікпен көмек', 'Drivers']] },
    { id: 'dari', name: 'ОО «Дари Добро»', city: 'kar', addr: ['Карагандинская область, посещение по согласованию', 'Қарағанды облысы, келу — келісім бойынша', 'Karaganda region, visits by arrangement'], hours: ['По согласованию', 'Келісім бойынша', 'By arrangement'], focus: ['Помощь бездомным животным, лечение, поиск хозяев, просвещение', 'Үйсіз жануарларға көмек, емдеу, ие іздеу, ағарту', 'Helping strays, treatment, rehoming, education'], bin: '170640023434', needs: [['Корма', 'Азық', 'Food'], ['Ветпомощь', 'Ветеринарлық көмек', 'Vet care'], ['Пелёнки', 'Жөргек', 'Pads'], ['Стерилизация', 'Зарарсыздандыру', 'Sterilisation']] },
    { id: 'serdca', name: 'ОФ «Сердца Павлодара»', city: 'pav', addr: ['ул. Аэропорт, строение 50', 'Аэропорт к-сі, 50-құрылыс', '50 Aeroport St'], hours: ['По предварительному звонку', 'Алдын ала қоңырау шалып', 'Call ahead'], focus: ['Содержание, лечение, стерилизация и пристройство собак и кошек', 'Ит пен мысықты күту, емдеу, зарарсыздандыру және үйге беру', 'Care, treatment, sterilisation and rehoming'], site: 'serdca-pavlodara.org', phone: '+7 705 987 04 04', scale: ['Под опекой около 85 кошек и 90 собак', 'Қамқорлықта 85-ке жуық мысық пен 90 ит бар', 'About 85 cats and 90 dogs in care'], scaleSrc: 'Казахстанская правда', needs: [['Корма и крупы', 'Азық пен жарма', 'Food & grains'], ['Дрова и утепление', 'Отын және жылыту', 'Firewood & insulation'], ['Медикаменты', 'Дәрі-дәрмек', 'Medicine'], ['Помощь руками', 'Қол ұшын беру', 'Hands-on help']] },
    { id: 'kzpulse', name: 'ОО «Костанай Зоо Пульс»', city: 'kos', addr: ['ул. Гоголя, 144', 'Гоголь к-сі, 144', '144 Gogol St'], hours: ['По согласованию', 'Келісім бойынша', 'By arrangement'], focus: ['Реабилитация бездомных животных, приют, поиск новых семей', 'Үйсіз жануарларды оңалту, панажай, жаңа отбасы іздеу', 'Rehab, shelter and new families'], phone: '+7 777 276 23 34', phone2: '+7 (7142) 90-06-71', extra: ['В 2ГИС волонтёры публикуют контакты кураторов по пристройству котят после лечения', '2ГИС-те волонтёрлер емделген мысық балаларын үйге беру кураторларының байланысын жариялайды', 'Volunteers list kitten-adoption curators on 2GIS'], needs: [['Сухие и влажные корма', 'Құрғақ және ылғал азық', 'Dry & wet food'], ['Лекарства', 'Дәрі-дәрмек', 'Medicine'], ['Наполнители', 'Толтырғыштар', 'Litter'], ['Волонтёры', 'Волонтёрлер', 'Volunteers']] },
    { id: 'dvoryanin', name: 'ОФ «Дворянин»', city: 'ukg', addr: ['ул. Протозанова, 81, офис 1', 'Протозанов к-сі, 81, 1-кеңсе', '81 Protozanov St, office 1'], hours: ['По согласованию', 'Келісім бойынша', 'By arrangement'], focus: ['Защита прав животных, стерилизация, пристройство', 'Жануарлар құқығын қорғау, зарарсыздандыру, үйге беру', 'Animal rights, sterilisation, rehoming'], site: 'dvoryanin.kz', ig: 'dvoryaninuk', phone: '+7 (7232) 75-47-27', extra: ['Ящики для пожертвований: ветклиники «Зоовита» (ул. Чехова, 65; пр. Назарбаева, 103) и «Вет-эксперт» (ул. Лихарева, 8/1)', 'Қайырымдылық жәшіктері: «Зоовита» ветклиникалары (Чехов к-сі, 65; Назарбаев д-ғы, 103) және «Вет-эксперт» (Лихарев к-сі, 8/1)', 'Donation boxes at Zoovita (65 Chekhov St; 103 Nazarbayev Ave) and Vet-Expert (8/1 Likharev St) clinics'], needs: [['Лечение', 'Емдеу', 'Treatment'], ['Корма', 'Азық', 'Food'], ['Передержки', 'Уақытша күтім', 'Fostering'], ['Юридическая помощь', 'Заң көмегі', 'Legal help']] },
    { id: 'newchance', name: 'ОФ «Новый шанс»', city: 'alm', addr: ['Алматинская область, адрес не публикуют — по записи', 'Алматы облысы, мекенжай жарияланбайды — алдын ала жазылу арқылы', 'Almaty region, address on request'], hours: ['По записи', 'Алдын ала жазылу арқылы', 'By appointment'], focus: ['Собаки, пострадавшие от людей: лечение, реабилитация, поиск семьи', 'Адамнан зардап шеккен иттер: емдеу, оңалту, отбасы іздеу', 'Dogs hurt by people: treatment, rehab, rehoming'], site: 'newchance.kz', phone: '+7 707 897 57 27', scale: ['Около 100 собак; за год новый дом нашли 38', '100-ге жуық ит; бір жылда 38-і жаңа үй тапты', 'About 100 dogs; 38 rehomed in a year'], scaleSrc: 'Informburo', reports: true, extra: ['Публикует финансовые отчёты о поступлениях и расходах на сайте', 'Сайтта түсім мен шығыс туралы қаржы есептерін жариялайды', 'Publishes income and spending reports on its website'], needs: [['Корм', 'Азық', 'Food'], ['Лечение', 'Емдеу', 'Treatment'], ['Новые семьи', 'Жаңа отбасы', 'New families']] }
  ]);
  /* дополнения к приютам из data.js */
  const _bim = PC.SHELTERS.find((x) => x.id === 'bim'); if (_bim && !_bim.scale) { _bim.scale = ['С 2010 года спасено около 1 500 животных, постоянно около 150 собак', '2010 жылдан бері 1 500-ге жуық жануар құтқарылды, тұрақты 150-ге жуық ит бар', 'About 1,500 rescued since 2010; ~150 dogs in care']; _bim.scaleSrc = 'wbim.kz'; }
  const _kp = PC.SHELTERS.find((x) => x.id === 'kotopes'); if (_kp && !_kp.scale) { _kp.scale = ['Спасено более 3 000 животных, под опекой 50–100 ежемесячно', '3 000-нан астам жануар құтқарылды, ай сайын 50–100 жануар қамқорлықта', '3,000+ rescued, 50–100 in care monthly']; }
  addOnce(PC.PETS, [
    { id: 'nayda', name: ['Найда'], kind: 'dog', sex: 'f', age: ['~1 год', '~1 жас', '~1 yr'], sh: 'vtoraya', photo: 'nayda.jpg', traits: [['Привита'], ['Стерилизована'], ['Быстро учит команды']], story: ['Спасена с окраины города в истощённом состоянии, сейчас полностью здорова. Активная и дружелюбная.'] },
    { id: 'tobi', name: ['Тоби'], kind: 'dog', sex: 'm', age: ['~8 мес.', '~8 ай', '~8 mo'], sh: 'dobry', photo: 'tobi.jpg', traits: [['Привит по возрасту'], ['Обработан от паразитов'], ['Ладит с собаками']], story: ['Живёт на волонтёрской передержке. Игривый, ищет активных и заботливых хозяев.'] },
    { id: 'businka', name: ['Бусинка'], kind: 'cat', sex: 'f', age: ['~2 года', '~2 жас', '~2 yrs'], sh: 'serdca', photo: 'businka.jpg', traits: [['Привита'], ['Стерилизована'], ['Для квартиры']], story: ['Осталась без дома после переезда прежних хозяев. Спокойная, аккуратная, очень тянется к людям.'] },
    { id: 'graf', name: ['Граф'], kind: 'dog', sex: 'm', age: ['~4 года', '~4 жас', '~4 yrs'], sh: 'kzpulse', photo: 'graf.jpg', traits: [['Привит'], ['Кастрирован'], ['Охранные качества']], story: ['Прошёл реабилитацию в приюте. Верный и спокойный с семьёй, идеально подойдёт для частного дома.'] }
  ]);
  addOnce(PC.FUNDS, [
    { id: 'f5', sh: 'serdca', kind: ['Зима', 'Қыс', 'Winter'], title: ['Утепление вольеров и дрова на зиму'], goal: 380000, raised: 220000 },
    { id: 'f6', sh: 'vtoraya', kind: ['Лечение', 'Емдеу', 'Treatment'], title: ['Погашение долга в ветклинике и стационар'], goal: 250000, raised: 140000 }
  ]);

  /* ---------- реальные истории «после помощи» (СМИ) ---------- */
  const STORIES = [
    { city: ['Алматы', 'Алматы', 'Almaty'], sh: 'newchance', t: ['Брауни нашла семью через сайт', 'Брауни отбасын сайт арқылы тапты', 'Brownie found a family online'], d: ['Первая собака, которая нашла дом через каталог sobachka.kz: девочку Брауни из приюта «Новый шанс» выбрала вся семья. Тот же принцип, что у Pet Care: единая витрина анкет.', 'sobachka.kz каталогы арқылы үй тапқан алғашқы ит: «Новый шанс» панажайынан Брауниді бүкіл отбасы болып таңдады. Pet Care-дің де қағидасы осы: барлық анкета бір жерде.', 'The first dog rehomed via the sobachka.kz catalogue: a whole family picked Brownie from New Chance. Same idea as Pet Care — one catalogue.'], src: 'Informburo', url: 'https://informburo.kz/novosti/v-almaty-stalo-odnim-schastlivym-psom-bolshe-blagodarya-proektu-sobachkakz.html' },
    { city: ['Актобе', 'Ақтөбе', 'Aktobe'], t: ['Щенков спасли от усыпления', 'Күшіктерді өлімнен құтқарды', 'Puppies saved from euthanasia'], d: ['Волонтёры забрали из пункта отлова в Кызылжаре щенков 2–3 месяцев, которым грозило усыпление. Вскоре у малышей началась чумка — их выходили, вылечили и вырастили.', 'Волонтёрлер Қызылжардағы аулау пунктінен өлім қаупі төнген 2–3 айлық күшіктерді алып кетті. Көп ұзамай күшіктер обаға шалдықты — оларды бағып-қағып, емдеп, өсіріп шықты.', 'Volunteers took 2–3-month-old puppies facing euthanasia from the Kyzylzhar pound. They caught distemper, were nursed back and raised.'], src: 'Актобе Таймс' },
    { city: ['Актобе', 'Ақтөбе', 'Aktobe'], t: ['Пёс снова доверяет людям', 'Ит адамға қайта сенді', 'A dog learned to trust again'], d: ['Пса бросили хозяева при продаже дома, новые владельцы боялись к нему подойти. После реабилитации в приюте он стал спокойно брать еду из рук.', 'Иесі үйін сатқанда итті тастап кетті, жаңа иелері оған жақындаудан қорықты. Панажайда оңалғаннан кейін ол адамның қолынан тамақ ала бастады.', 'Left behind when his owners sold the house, he scared the new owners. After rehab at the shelter he now takes food from people’s hands.'], src: 'Актобе Таймс' },
    { city: ['Алматы', 'Алматы', 'Almaty'], sh: 'newchance', t: ['38 собак за год — домой', 'Бір жылда 38 ит үйлі болды', '38 dogs rehomed in a year'], d: ['В «Новом шансе» около 100 собак, многие поступили с тяжёлыми травмами. За год новый дом обрели 38 из них — каждую анкету нужно было увидеть.', '«Новый шанс» панажайында 100-ге жуық ит бар, көбі ауыр жарақатпен түскен. Бір жылда олардың 38-і жаңа үй тапты — әр анкетаны біреу көруі керек еді.', 'New Chance keeps about 100 dogs, many badly injured. 38 found homes in a year — each profile had to be seen by someone.'], src: 'Informburo', url: 'https://informburo.kz/stati/oslepsego-psa-ostavili-v-metel-u-dorogi-umirat-cto-ne-tak-v-obshhestve-s-gumannym-otnoseniem-k-zivotnym' }
  ];
  /* ---------- факты: почему это важно ---------- */
  const FACTS = [
    { n: '436 997', t: ['животных отловили и усыпили в 18 регионах за 2019–2024', '2019–2024 жылдары 18 өңірде ауланып, өлтірілген жануарлар', 'animals caught and euthanised in 18 regions, 2019–2024'], sub: ['Программу «отлов — стерилизация — вакцинация — выпуск» прошли только 32 433 (меньше 7,5%)', '«Аулау — зарарсыздандыру — екпе — қайта жіберу» бағдарламасынан тек 32 433 жануар өтті (7,5%-дан аз)', 'Only 32,433 went through trap-neuter-vaccinate-return (under 7.5%)'], src: 'Tengrinews, май 2026', url: 'https://tengrinews.kz/article/brodyachie-jivotnyie-beshenstvo-gumanizm-kazahstan-perenyat-4032/' },
    { n: '84%', t: ['отловленных в 2025 году усыпили', '2025 жылы ауланғандардың өлтірілгені', 'of animals caught in 2025 were euthanised'], sub: ['286 644 отловлено, 241 671 усыплено', '286 644 ауланды, 241 671 өлтірілді', '286,644 caught, 241,671 euthanised'], src: 'Tengrinews, май 2026', url: 'https://tengrinews.kz/article/brodyachie-jivotnyie-beshenstvo-gumanizm-kazahstan-perenyat-4032/' },
    { n: '74 000 ₸', t: ['стоит стерилизация и выпуск одной собаки', 'бір итті зарарсыздандырып, қайта жіберу құны', 'to sterilise and return one dog'], sub: ['Отлов и усыпление — около 11 000 ₸, поэтому бюджеты выбирают его. Но без пристройства популяция восстанавливается за 1–2 года', 'Аулау мен өлтіру — шамамен 11 000 ₸, сондықтан бюджет соны таңдайды. Бірақ үйге бермесе, саны 1–2 жылда қайта көбейеді', 'Catch-and-kill costs ~11,000 ₸, so budgets choose it — yet without rehoming numbers recover in 1–2 years'], src: 'Orda.kz, апрель 2026', url: 'https://orda.kz/skolko-deneg-sjekonomit-gosudarstvo-pozvoliv-ubivat-brodjachih-sobak-413560/' },
    { n: '>30%', t: ['собак, отловленных в Астане в 2024, — хозяйские', '2024 жылы Астанада ауланған иттердің иесі бар', 'of dogs caught in Astana in 2024 had owners'], sub: ['После массового чипирования в TAÑBA отлов в 2026 году снизился на 45,8%', 'TAÑBA-да жаппай чиптеуден кейін 2026 жылы аулау 45,8%-ға азайды', 'After mass chipping in TAÑBA, catching fell 45.8% in 2026'], src: 'Астана ветсервис' },
    { n: '89%', t: ['укусов в Алматы в 2025 — от домашних животных', '2025 жылы Алматыдағы тістеудің иесі бар жануарлардан болғаны', 'of bites in Almaty in 2025 were by owned pets'], sub: ['Из 6 169 случаев только 652 связаны с бродячими животными', '6 169 жағдайдың тек 652-сі ғана қаңғыбас жануарларға қатысты', 'Only 652 of 6,169 involved strays'], src: 'Kazinform, февраль 2026', url: 'https://www.inform.kz/ru/bolee-6-tisyach-almatintsev-pozhalovalis-na-ukusi-zhivotnih-v-2025-godu-97ea09' },
    { n: '1.01.2027', t: ['фонды обязаны раскрывать поступления и расходы', 'қорлар түсім мен шығысты жариялауға міндетті', 'charities must disclose income and spending'], sub: ['Запускается единый цифровой ресурс благотворительности; не менее 80% пожертвований — на сами программы. Pet Care уже сейчас показывает отчёт с чеком', 'Қайырымдылықтың бірыңғай цифрлық ресурсы іске қосылады; қайырымдылықтың кемінде 80%-ы бағдарламаның өзіне жұмсалуы тиіс. Pet Care чекпен есепті қазірдің өзінде көрсетеді', 'A single digital charity register launches; at least 80% of donations must go to programmes. Pet Care already shows receipts'], src: '24KZ', url: 'https://24.kz/ru/news/social/805140-blagotvoritelnye-fondy-obyazhut-otchityvatsya-o-raskhodakh' }
  ];

  const SH = Object.fromEntries(PC.SHELTERS.map((s) => [s.id, s]));
  const PET = Object.fromEntries(PC.PETS.map((p) => [p.id, p]));
  const FUND = Object.fromEntries(PC.FUNDS.map((f) => [f.id, f]));
  const urgent = () => [...PC.FUNDS].sort((a, b) => (b.raised / b.goal) - (a.raised / a.goal))[0];
  const petOfDay = () => PC.PETS[new Date().getDate() % PC.PETS.length];
  const BREAK = { f1: [[0.6, ['Сухой корм', 'Құрғақ азық', 'Dry food']], [0.25, ['Крупы и мясо', 'Жарма мен ет', 'Grains & meat']], [0.15, ['Доставка', 'Жеткізу', 'Delivery']]],
    f2: [[0.7, ['Операции в клинике','Клиникадағы ота','Clinic surgery']], [0.2, ['Чипы и регистрация', 'Чиптер мен тіркеу', 'Chips & registration']], [0.1, ['Послеоперационный уход','Отадан кейінгі күтім','Aftercare']]],
    f3: [[0.55, ['Лекарства', 'Дәрі-дәрмек', 'Medicine']], [0.45, ['Стационар', 'Стационар', 'Inpatient care']]],
    f5: [[0.55, ['Дрова и уголь', 'Отын мен көмір', 'Firewood & coal']], [0.45, ['Утеплитель для вольеров','Вольерлерді жылытуға материал','Insulation']]],
    f6: [[0.7, ['Долг ветклинике','Ветклиникаға берешек','Vet clinic debt']], [0.3, ['Стационар', 'Стационар', 'Inpatient care']]],
    f4: [[0.5, ['Утеплитель и доски','Жылытқыш пен тақтай','Insulation & boards']], [0.3, ['Будки','Ит үйшіктері','Kennels']], [0.2, ['Работа мастеров','Шеберлердің еңбекақысы','Labour']]] };
  const ig = (h) => `https://ig.me/m/${encodeURIComponent(h)}`;


  /* ---------- подбор питомца ---------- */
  const MATCH = {
    baron: { energy: 2, size: 'm', age: 'young', char: 'calm', kids: true, dogs: null, cats: null, apt: true, first: true, leash: true },
    marta: { energy: 1, size: 's', age: 'young', char: 'cuddly', kids: null, dogs: false, cats: false, apt: true, first: true },
    rex: { energy: 3, size: 'm', age: 'baby', char: 'play', kids: null, dogs: true, cats: null, apt: false, first: false },
    alma: { energy: 1, size: 'l', age: 'adult', char: 'calm', kids: null, dogs: null, cats: null, apt: false, first: true, car: true },
    simba: { energy: 2, size: 's', age: 'young', char: 'play', kids: true, dogs: null, cats: true, apt: true, first: true },
    jessie: { energy: 2, size: 'm', age: 'young', char: 'smart', kids: null, dogs: null, cats: null, apt: true, first: true },
    nayda: { energy: 3, size: 'm', age: 'young', char: 'smart', kids: null, dogs: null, cats: null, apt: true, first: true },
    tobi: { energy: 3, size: 'm', age: 'baby', char: 'play', kids: null, dogs: true, cats: null, apt: true, first: false },
    businka: { energy: 1, size: 's', age: 'young', char: 'calm', kids: null, dogs: null, cats: null, apt: true, first: true },
    graf: { energy: 2, size: 'l', age: 'adult', char: 'guard', kids: true, dogs: null, cats: null, apt: false, first: false }
  };
  const Lb = (ru, kk, en) => [ru, kk, en];
  const QM = [
    ['kind', Lb('Кого ищете?', 'Кімді іздейсіз?', 'Who are you looking for?'), [['dog', Lb('Собаку', 'Ит', 'A dog')], ['cat', Lb('Кошку', 'Мысық', 'A cat')], ['any', Lb('Неважно', 'Маңызды емес', 'Either')]], true],
    ['city', Lb('Ваш город', 'Қалаңыз', 'Your city'), [...Object.keys(CITY).map((c) => [c, CITY[c]]), ['any', Lb('Готов(а) поехать в другой город', 'Басқа қалаға баруға дайынмын', 'Will travel')]], true],
    ['home', Lb('Где живёте?', 'Қайда тұрасыз?', 'Where do you live?'), [['apt', Lb('Своя квартира', 'Өз пәтерім', 'Own flat')], ['rent', Lb('Съёмная квартира', 'Жалдамалы пәтер', 'Rented flat')], ['house', Lb('Дом с двором', 'Ауласы бар үй', 'House with yard')], ['dorm', Lb('Живу с родителями', 'Ата-анаммен тұрамын', 'With parents')]], true],
    ['time', Lb('Сколько времени на питомца в день?', 'Күніне жануарға қанша уақыт бөле аласыз?', 'Daily time for a pet?'), [['1', Lb('До часа', 'Бір сағатқа дейін', 'Under an hour')], ['2', Lb('1–2 часа', '1–2 сағат', '1–2 hours')], ['3', Lb('Больше 2 часов', '2 сағаттан көп', 'Over 2 hours')]], true],
    ['size', Lb('Размер', 'Өлшемі', 'Size'), [['s', Lb('Маленький', 'Кішкентай', 'Small')], ['m', Lb('Средний', 'Орташа', 'Medium')], ['l', Lb('Крупный', 'Ірі', 'Large')], ['any', Lb('Неважно', 'Маңызды емес', 'Any')]]],
    ['age', Lb('Возраст питомца', 'Жануардың жасы', 'Pet’s age'), [['baby', Lb('Малыш до года', 'Бір жасқа дейін', 'Under 1')], ['young', Lb('Молодой 1–3', 'Жас (1–3 жас)', 'Young 1–3')], ['adult', Lb('Взрослый 3+', 'Ересек 3+', 'Adult 3+')], ['any', Lb('Неважно', 'Маңызды емес', 'Any')]]],
    ['char', Lb('Какой характер нравится?', 'Қандай мінез ұнайды?', 'Preferred personality'), [['calm', Lb('Спокойный', 'Тыныш', 'Calm')], ['play', Lb('Игривый', 'Ойнақы', 'Playful')], ['cuddly', Lb('Ласковый', 'Еркелегіш', 'Cuddly')], ['smart', Lb('Умный, легко учится', 'Ақылды', 'Smart, trainable')], ['guard', Lb('Охранник', 'Күзетші', 'Guardian')], ['any', Lb('Неважно', 'Маңызды емес', 'Any')]]],
    ['activity', Lb('Ваш отдых', 'Демалысыңыз', 'Your free time'), [['home', Lb('Дома, кино, книги', 'Үйде: кино, кітап', 'Home, films, books')], ['walks', Lb('Прогулки в парке', 'Саябақта серуен', 'Walks in the park')], ['sport', Lb('Бег, походы, спорт', 'Жүгіру, жорық, спорт', 'Running, hiking')]]],
    ['kids', Lb('Есть дети?', 'Балаңыз бар ма?', 'Children at home?'), [['small', Lb('Да, маленькие', 'Иә, кішкентай', 'Yes, young')], ['big', Lb('Да, школьники', 'Иә, мектеп жасында', 'Yes, school-age')], ['n', Lb('Нет', 'Жоқ', 'No')]]],
    ['pets', Lb('Другие животные дома?', 'Үйде басқа жануар бар ма?', 'Other pets at home?'), [['dog', Lb('Есть собака', 'Ит бар', 'A dog')], ['cat', Lb('Есть кошка', 'Мысық бар', 'A cat')], ['n', Lb('Нет', 'Жоқ', 'None')]]],
    ['exp', Lb('Опыт с животными', 'Жануар асырау тәжірибесі', 'Experience'), [['first', Lb('Первый питомец', 'Алғашқы жануар', 'First pet')], ['had', Lb('Уже был', 'Бұрын болған', 'Had pets before')]]],
    ['budget', Lb('Бюджет на питомца в месяц', 'Жануарға айлық бюджет', 'Monthly budget'), [['low', Lb('До 15 000 ₸', '15 000 ₸-ге дейін', 'Under 15,000 ₸')], ['mid', Lb('15–30 тыс. ₸', '15–30 мың ₸', '15–30k ₸')], ['high', Lb('Больше 30 тыс. ₸', '30 мың ₸-ден жоғары', 'Over 30k ₸')]]]
  ];
  const REQ = QM.filter((q) => q[3]).map((q) => q[0]);
  function localMatch(a, text) {
    const tx = (text || '').toLowerCase();
    if (!a.kind || a.kind === 'any') { if (/кош|кот|мысық|cat/.test(tx)) a.kind = 'cat'; else if (/собак|пёс|пес|\bит\b|dog/.test(tx)) a.kind = 'dog'; }
    const R = (ru, kk, en) => tr([ru, kk, en]);
    return PC.PETS.map((p) => {
      const m = MATCH[p.id] || {}; let sc = 55; const why = [];
      if (a.kind && a.kind !== 'any') { if (p.kind === a.kind) sc += 12; else sc -= 50; }
      const city = SH[p.sh].city;
      if (a.city && a.city !== 'any') { if (city === a.city) { sc += 14; why.push(R('Ваш город', 'Сіздің қалаңыз', 'Your city')); } else sc -= 22; }
      const tm = +a.time || 2; const want = a.activity === 'sport' ? 3 : a.activity === 'home' ? 1 : tm;
      const d = Math.abs((m.energy || 2) - Math.round((tm + want) / 2)); sc -= d * 11; if (!d) why.push(R('Темперамент под ваш ритм', 'Мінезі өмір ырғағыңызға сай', 'Energy fits your pace'));
      if (a.home === 'apt' || a.home === 'rent' || a.home === 'dorm') { if (m.apt === false) sc -= 16; else if (m.apt) why.push(R('Подходит для квартиры', 'Пәтерде ұстауға болады', 'Flat-friendly')); if (a.home === 'rent' && m.size === 'l') sc -= 8; }
      if (a.home === 'house' && m.apt === false) { sc += 10; why.push(R('Для частного дома', 'Жеке үйге лайық', 'For a house')); }
      if (a.size && a.size !== 'any') { if (m.size === a.size) { sc += 8; why.push(R('Нужный размер', 'Сіз қалаған өлшем', 'Right size')); } else sc -= 6; }
      if (a.age && a.age !== 'any') { if (m.age === a.age) { sc += 7; } else sc -= 5; }
      if (a.char && a.char !== 'any') { if (m.char === a.char) { sc += 12; why.push(R('Характер как вы хотели', 'Сіз қалаған мінез', 'The personality you want')); } else sc -= 4; }
      if (a.kids === 'small' || a.kids === 'big') { if (m.kids) { sc += 10; why.push(R('Ладит с детьми', 'Балалармен тату', 'Good with kids')); } else if (a.kids === 'small' && (m.energy === 3 || m.char === 'guard')) sc -= 10; }
      if (a.pets === 'dog') { if (m.dogs === false) sc -= 30; else if (m.dogs) { sc += 10; why.push(R('Ладит с собаками', 'Иттермен тату', 'Good with dogs')); } }
      if (a.pets === 'cat') { if (m.cats === false) sc -= 30; else if (m.cats) { sc += 10; why.push(R('Ладит с кошками', 'Мысықтармен тату', 'Good with cats')); } else if (p.kind === 'dog') sc -= 4; }
      if (a.exp === 'first') { if (m.first === false) sc -= 15; else why.push(R('Хорош для первого питомца', 'Алғаш асырайтындарға лайық', 'Good first pet')); }
      if (a.budget === 'low' && m.size === 'l') sc -= 8;
      if (/спокой|тих|тыныш|calm|quiet/.test(tx) && m.energy === 1) { sc += 8; why.push(R('Спокойный характер', 'Тыныш мінез', 'Calm nature')); }
      if (/актив|бег|спорт|поход|белсенді|active|run/.test(tx) && m.energy === 3) { sc += 8; why.push(R('Активный, как вы просили', 'Сіз қалағандай белсенді', 'Active, as asked')); }
      if (/охран|двор|күзет|guard/.test(tx) && m.char === 'guard') { sc += 8; }
      return { id: p.id, score: Math.max(5, Math.min(97, Math.round(sc))), why: why.slice(0, 3) };
    }).sort((x, y) => y.score - x.score).slice(0, 3);
  }
  let samplePromise = null;
  function getSample() {
    if (!samplePromise) samplePromise = (window.claude && window.claude.use) ? window.claude.use('sample').catch(() => null) : Promise.resolve(null);
    return samplePromise;
  }
  async function aiMatch(a, text) {
    const sample = await Promise.race([getSample(), new Promise((r) => setTimeout(() => r(null), 4000))]);
    if (!sample) return { picks: localMatch(a, text), ai: false };
    const pets = PC.PETS.map((p) => ({ id: p.id, name: p.name[0], kind: p.kind, sex: p.sex, age: p.age[0], city: CITY[SH[p.sh].city][0], shelter: SH[p.sh].name, traits: p.traits.map((x) => x[0]), story: p.story[0], energy_1to3: (MATCH[p.id] || {}).energy, size: (MATCH[p.id] || {}).size, for_flat: (MATCH[p.id] || {}).apt }));
    const lang = ['русском', 'казахском', 'английском'][L()];
    const prompt = `Ты помогаешь подобрать питомца из приюта. Вот анкеты животных (JSON):\n${JSON.stringify(pets)}\nОтветы человека: ${JSON.stringify(a)}\nЕго описание своими словами: «${text || '—'}»\nВыбери 3 самых подходящих животных. Учитывай город, жильё, время, детей, других животных, опыт и описание. Не выдумывай фактов, которых нет в анкетах. Ответь ТОЛЬКО JSON без пояснений: {"picks":[{"id":"...","score":число 40-97,"why":["коротко","коротко"]}]} — причины на ${lang} языке, до 6 слов каждая.`;
    try {
      const r = await sample(prompt, { modelTier: 'quick' });
      const m = (r.text || '').match(/\{[\s\S]*\}/);
      const j = m ? JSON.parse(m[0]) : null;
      const picks = (j && Array.isArray(j.picks) ? j.picks : []).filter((x) => PET[x.id]).slice(0, 3).map((x) => ({ id: x.id, score: Math.max(1, Math.min(99, Math.round(+x.score || 0))), why: (Array.isArray(x.why) ? x.why : []).slice(0, 3).map(String) }));
      if (!picks.length) throw new Error('empty');
      return { picks, ai: true };
    } catch (e) { return { picks: localMatch(a, text), ai: false }; }
  }

  /* ---------- голос приютов: реальные цитаты из СМИ (не отзывы о Pet Care) ---------- */
  const VOICES = [
    { who: 'Наталья Сульжик, основатель приюта «Белый Бим» (Алматы)', text: 'Считает, что зоозащитным организациям нужно действовать сообща.', quote: false, src: 'BES.media, 14.04.2026', url: 'https://bes.media/blogs/natalya-sulzhik-vseh-ubit-nevozmozhno-eto-zakoni-prirodi-cherez-5-let-mi-utonem-v-sobakah/' },
    { who: 'Приют Натальи Сульжик (ОО Animal Security, Алматы)', text: '«К нам поступает очень много просьб от неравнодушных людей поместить животное в приют»', quote: true, src: 'страница организации на hh.kz', url: 'https://hh.kz/employer/1967444' },
    { who: 'Руководитель приюта «Сердце ангела» (под Астаной)', text: '«Содержать приют с таким количеством животных — это очень затратно, это очень большие деньги»', quote: true, src: 'Tengrinews.kz', url: 'https://tengrinews.kz/article/mne-skazali-tyi-pozorish-semyu-i-familiyu-otday-priyut-2588/' },
    { who: 'ОФ «Сердца Павлодара»', text: 'В центре реабилитации фонда живут 85 кошек и около 90 собак.', quote: false, src: 'Казахстанская правда', url: 'https://kazpravda.kz/n/v-rezhime-vyzhivaniya-id' }
  ];
  const FOR_SH = [
    [['Регулярная поддержка', 'Тұрақты қолдау', 'Monthly support'], ['Люди подписываются помогать приюту каждый месяц, а не разово: меньше кассовых разрывов на корм и лечение.','Адамдар панажайға бір рет емес, ай сайын көмектеседі: азық пен емдеуге қаражат үзілмейді.','People support a shelter every month, not once.']],
    [['Единая витрина анкет','Барлық анкета бір жерде','One catalogue'], ['Анкета за 2 минуты, фильтры по городу и характеру и ИИ-подбор: питомцы быстрее находят дом.','Анкета 2 минутта толтырылады, қала мен мінез бойынша сүзгі және ЖИ-іріктеу бар: жануарлар үйін тезірек табады.','2-minute profiles, filters and AI matching.']],
    [['Запись волонтёров','Волонтёрлерді жазып алу','Volunteer booking'], ['Слоты на выгул, автопомощь и фото: приют видит, кто и когда придёт.','Серуендетуге, көлікпен көмекке, фотоға уақыт таңдалады: панажай кім, қашан келетінін көреді.','Slots for walks, driving and photos.']],
    [['Доверие к сборам', 'Жинақтарға сенім', 'Trust in funds'], ['Отметка «Проверенный приют» и отчёт с чеком отличают вас от фейковых сборов на личные карты.','«Тексерілген панажай» белгісі мен чекпен есеп сізді жеке картаға ақша жинайтын жалған жинақтардан ажыратады.','Verified badge and receipts set you apart from fakes.']],
    [['Срочный поиск дома', 'Шұғыл үй іздеу', 'Urgent rehoming'], ['Пометка «Срочно» поднимает анкету наверх и в рассылку тем, кто подходит по подбору.','«Шұғыл» белгісі анкетаны тізімнің басына шығарады және іріктеуге сай адамдарға хабарлама жібереді.','An “Urgent” flag lifts the profile to matching people.']],
    [['QR-постер для стенда','Стендке арналған QR-постер','QR poster'], ['Посетители приюта сканируют QR и сразу видят анкету питомца.','Панажайға келушілер QR-кодты сканерлеп, жануардың анкетасын бірден көреді.','Visitors scan and see the pet profile.']]
  ];

  /* ---------- каркас экрана ---------- */
  function frame({ title, back, body, cta, tab }) {
    $('#top').innerHTML = back
      ? `<a class="back" href="${back}" aria-label="Назад">${svg('back', 2.6)}</a><span class="ttl">${esc(title)}</span><span style="width:40px"></span>`
      : `<span class="brand"><i>${puppyIcon()}</i>Pet Care</span><div class="lang" role="group" aria-label="${t('lang')}">${['RU', 'KZ', 'EN'].map((x, k) => `<button data-lang="${k}" aria-pressed="${k === L()}">${x}</button>`).join('')}</div>`;
    $('#view').onclick = null;
    $('#view').innerHTML = body;
    $('#view').scrollTop = 0;
    $('#cta').innerHTML = cta || '';
    const tabs = [['home', '#/'], ['pets', '#/pets'], ['funds', '#/funds'], ['shelters', '#/shelters'], ['me', '#/me']];
    $('#tabs').innerHTML = tabs.map(([k, h]) => `<a href="${h}" ${k === tab ? 'aria-current="page"' : ''}>${svg(k)}${t(k)}</a>`).join('');
  }
  function puppyIcon() { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="#06302F" aria-hidden="true"><circle cx="7" cy="8" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="17" cy="8" r="2"/><path d="M12 11c-3 0-6 3.5-6 6 0 2 2 2.5 3 2s2-1 3-1 2 .5 3 1 3 0 3-2c0-2.5-3-6-6-6z"/></svg>'; }
  const fundCard = (f, big) => {
    const pct = Math.round((f.raised / f.goal) * 100);
    return `<a class="card" href="#/fund/${f.id}"><span class="chip">${esc(tr(f.kind))}</span><h3 style="margin:8px 0 4px">${esc(tr(f.title))}</h3><p class="muted" style="margin:0 0 10px">${esc(SH[f.sh].name)} · ${ver()}</p><div class="bar"><i style="width:${pct}%"></i></div><p class="muted" style="margin:8px 0 0"><b style="color:var(--ink)">${pct}%</b> · ${fmt(f.raised)} ${t('of')} ${fmt(f.goal)}${big ? ` · ${t('left')} ${fmt(f.goal - f.raised)}` : ''}</p></a>`;
  };
  const petCard = (p) => `<a class="pet" href="#/pet/${p.id}"><img src="${p.photo}" alt="${esc(tr(p.name))}" loading="lazy"><div><b>${esc(tr(p.name))}</b><span>${esc(tr(p.age))} · ${esc(SH[p.sh].name)}</span></div></a>`;

  /* ---------- экраны ---------- */
  const V = {};
  V.home = () => {
    const li = levelInfo(), f = urgent(), p = petOfDay();
    frame({ tab: 'home', body: `
      <h2>${t('hi')}</h2>
      <a class="card mini-pet" href="#/me" style="margin-top:12px">${puppy(li.i, 72, true)}<div style="flex:1"><p class="muted" style="margin:0">${t('yourPet')}</p><h3>${esc(tr(li.cur.sub))} · ${S.xp} XP</h3><div class="bar" style="margin-top:6px;height:10px"><i style="width:${li.pct}%"></i></div></div></a>
      <p class="muted" style="margin:18px 0 8px;font-weight:800">${t('today')}</p>
      ${fundCard(f, true)}
      <div class="row2" style="margin-top:12px"><a class="card" href="#/stories" style="background:var(--teal)"><h3>${['Истории после помощи','Көмектен кейінгі оқиғалар','Stories after help'][L()]}</h3><p class="muted" style="margin:4px 0 0;color:var(--ink)">${['Реальные, из СМИ','Нақты, БАҚ-тан','Real, from the media'][L()]}</p></a><a class="card" href="#/facts" style="background:var(--lav)"><h3>${['Почему это важно','Бұл неге маңызды','Why it matters'][L()]}</h3><p class="muted" style="margin:4px 0 0;color:var(--ink)">${['Цифры 2019–2026','2019–2026 сандары','Numbers 2019–2026'][L()]}</p></a></div>
      <p class="muted" style="margin:18px 0 8px;font-weight:800">${t('waitHome')}</p>
      <a class="card" href="#/match" style="background:var(--pink);margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:8px"><div><h3>${t('aiTitle')}?</h3><p class="muted" style="margin:2px 0 0;color:var(--ink)">${t('aiSub')}</p></div><span style="font-size:22px;font-weight:800">›</span></a>
      <a class="card" href="#/pet/${p.id}" style="display:flex;gap:12px;align-items:center"><img src="${p.photo}" alt="" style="width:84px;height:84px;border-radius:16px;object-fit:cover;border:2px solid var(--ink)"><div><h3>${esc(tr(p.name))}</h3><p class="muted" style="margin:4px 0">${esc(tr(p.age))} · ${esc(SH[p.sh].name)}</p>${ver()}</div></a>`,
      cta: `<a class="btn money" href="#/fund/${f.id}">${t('helpToday')}</a>` });
  };
  V.pets = (q) => {
    const fl = q.f || 'all';
    const list = PC.PETS.filter((p) => fl === 'all' || (fl === 'dog' && p.kind === 'dog') || (fl === 'cat' && p.kind === 'cat') || SH[p.sh].city === fl);
    const fb = [['all', t('all')], ['dog', t('dogs')], ['cat', t('cats')], ...Object.keys(CITY).filter((c) => PC.PETS.some((p) => SH[p.sh].city === c)).map((c) => [c, cityName(c)])].map(([v, lab]) => `<button data-filter="${v}" aria-pressed="${v === fl}">${esc(lab)}</button>`).join('');
    frame({ tab: 'pets', body: `<h2>${t('pets')}</h2><a class="card" href="#/meet" style="background:var(--teal);display:flex;gap:12px;align-items:center;margin:8px 0 0"><span class="mini-stack" aria-hidden="true"><img src="${PC.PETS[1].photo}" alt=""><img src="${PC.PETS[0].photo}" alt=""></span><div><h3>${['Знакомство', 'Танысу', 'Meet'][L()]}</h3><p class="muted" style="margin:2px 0 0;color:var(--ink)">${['Листайте анкеты, как стопку карточек', 'Анкеталарды карточкалар сияқты парақтаңыз', 'Swipe through profiles'][L()]}</p></div></a><a class="card" href="#/match" style="background:var(--pink);display:flex;gap:12px;align-items:center;margin:8px 0 12px"><span style="width:44px;height:44px;border-radius:22px;background:var(--white);border:2px solid var(--ink);display:flex;align-items:center;justify-content:center;font:800 14px Manrope;flex:none">ИИ</span><div><h3>${t('aiTitle')}</h3><p class="muted" style="margin:2px 0 0;color:var(--ink)">${t('aiSub')}</p></div></a><p class="muted" style="margin:0 0 8px">${t('demo')}</p><div class="filter" role="group">${fb}</div><div class="grid">${list.map(petCard).join('')}</div>`,
      cta: `<a class="btn adopt" href="#/match">${t('aiTitle')}</a>` });
  };
  V.pet = (q, id) => {
    const p = PET[id]; if (!p) return go('#/pets');
    const s = SH[p.sh];
    frame({ tab: 'pets', back: '#/pets', title: tr(p.name), body: `
      <img class="hero-img" src="${p.photo}" alt="${esc(tr(p.name))}">
      <h2>${esc(tr(p.name))}</h2><p class="muted" style="margin:0">${esc(tr(p.age))} · ${p.sex === 'm' ? ['мальчик','еркек','boy'][L()] : ['девочка','ұрғашы','girl'][L()]}</p>
      <div class="chips">${p.traits.map((x) => `<span class="chip">${esc(tr(x))}</span>`).join('')}</div>
      <h3 style="margin-top:6px">${t('story')}</h3><p class="muted" style="font-size:15px">${esc(tr(p.story))}</p>
      <a class="card" href="#/shelter/${s.id}" style="margin-top:10px"><p class="muted" style="margin:0">${t('shelter')}</p><h3 style="margin:2px 0 6px">${esc(s.name)}</h3>${ver()}</a>
      <p class="note" style="margin-top:12px">${t('demo')}</p>`,
      cta: `<div class="row2"><a class="btn money" href="#/give/${(PC.FUNDS.find((f) => f.sh === p.sh) || urgent()).id}?pet=${p.id}">${['Помочь приюту','Панажайға көмектесу','Help the shelter'][L()]}</a><a class="btn adopt" href="#/adopt/${p.id}">${t('adopt')}</a></div>` });
  };
  V.adopt = (q, id) => {
    const p = PET[id]; if (!p) return go('#/pets');
    const qs = PC.QUIZ.slice(0, 3);
    frame({ tab: 'pets', back: `#/pet/${id}`, title: t('hAdopt'), body: `
      <p class="chip" style="margin-top:8px">${t('ready1')}</p>
      ${qs.map((x, i) => `<div style="margin-top:16px"><h3>${esc(tr(x.q))}</h3>${x.o.map((o, k) => `<button class="opt" data-q="${i}" data-o="${k}" aria-pressed="false">${esc(tr(o[0]))}</button>`).join('')}</div>`).join('')}
      <p class="err" id="qerr" hidden>${t('answerAll')}</p>`,
      cta: `<button class="btn adopt" id="toStep2">${t('next')}</button>` });
    const ans = {};
    $('#view').onclick = (e) => { const b = e.target.closest('.opt'); if (!b) return; ans[b.dataset.q] = +b.dataset.o; document.querySelectorAll(`.opt[data-q="${b.dataset.q}"]`).forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#qerr').hidden = true; };
    $('#toStep2').onclick = () => {
      if (Object.keys(ans).length < qs.length) { $('#qerr').hidden = false; $('#qerr').scrollIntoView({ block: 'center' }); return; }
      if (!S.ready) { S.ready = true; award('ready', tr(T.hReady)); }
      step2(p);
    };
  };
  function step2(p) {
    const s = SH[p.sh];
    const text = T.msg(tr(p.name), s.name)[L()];
    frame({ tab: 'pets', back: `#/adopt/${p.id}`, title: t('hAdopt'), body: `
      <p class="chip" style="margin-top:8px">${t('ready2')}</p>
      <div class="card" style="display:flex;gap:12px;align-items:center;margin-top:12px"><img src="${p.photo}" alt="" style="width:64px;height:64px;border-radius:14px;object-fit:cover;border:2px solid var(--ink)"><div><h3>${esc(tr(p.name))}</h3><p class="muted" style="margin:2px 0">${esc(s.name)}</p>${ver()}</div></div>
      <label for="msg" class="muted" style="display:block;margin:14px 0 6px;font-weight:800">${s.ig ? 'Instagram @' + esc(s.ig) : esc(s.phone || s.site || '')}</label>
      <textarea id="msg">${esc(text)}</textarea>`,
      cta: `<div class="row2"><button class="btn sec" id="cp">${t('copy')}</button><a class="btn adopt" id="sendig" href="${s.ig ? ig(s.ig) : s.phone ? 'tel:' + s.phone.replace(/[^+\d]/g, '') : 'https://' + s.site}" target="_blank" rel="noopener">${t('send')}</a></div>` });
    $('#cp').onclick = async () => { try { await navigator.clipboard.writeText($('#msg').value); toast(t('copied')); } catch (e) { $('#msg').select(); } };
    $('#sendig').onclick = () => award('adopt', `${tr(T.hAdopt)}: ${tr(p.name)}`);
  }
  V.funds = () => {
    frame({ tab: 'funds', body: `<h2>${t('funds')}</h2><p class="muted" style="margin:0 0 12px">${['Только проверенные приюты. После сбора — отчёт с чеком.','Тек тексерілген панажайлар. Жинақ біткен соң — чекпен есеп.','Verified shelters only. Every fund ends with a receipt.'][L()]}</p><div class="stack">${PC.FUNDS.map((f) => fundCard(f)).join('')}</div>`,
      cta: `<a class="btn money" href="#/fund/${urgent().id}">${t('mostUrgent')}</a>` });
  };
  V.fund = (q, id) => {
    const f = FUND[id]; if (!f) return go('#/funds');
    const s = SH[f.sh], pct = Math.round((f.raised / f.goal) * 100);
    frame({ tab: 'funds', back: '#/funds', title: tr(f.kind), body: `
      <h2>${esc(tr(f.title))}</h2><a href="#/shelter/${s.id}" class="muted" style="text-decoration:none">${esc(s.name)} · ${ver()}</a>
      <div class="today" style="margin-top:14px"><p style="margin:0;font:700 34px Unbounded,sans-serif">${pct}%</p><p style="margin:2px 0 10px;font-weight:700">${fmt(f.raised)} ${t('raised')} ${t('of')} ${fmt(f.goal)}</p><div class="bar" style="background:var(--lemon)"><i style="width:${pct}%;background:var(--ink)"></i></div></div>
      <h3 style="margin-top:18px">${t('goesTo')}</h3>
      <ul class="hist">${BREAK[f.id].map(([k, n]) => `<li><span>${esc(tr(n))}</span><span>${fmt(f.goal * k)}</span></li>`).join('')}</ul>
      <h3 style="margin-top:18px">${t('howReport')}</h3>
      <ol class="steps">${T.stepsR.map((x, i) => `<li class="${i < 1 ? 'done' : i === 1 ? 'now' : ''}"><i>${i < 1 ? '✓' : i + 1}</i>${esc(tr(x))}</li>`).join('')}</ol>
      <a class="btn sec" href="#/report/${f.id}" style="margin-top:12px">${t('seeReport')}</a>`,
      cta: `<a class="btn money" href="#/give/${f.id}">${t('helpFund')}</a>` });
  };
  V.give = (q, id) => {
    const f = FUND[id]; if (!f) return go('#/funds');
    let amt = 0; const mon = q.m === '1';
    frame({ tab: 'funds', back: `#/fund/${id}`, title: mon ? t('monthly') : t('helpFund'), body: `
      <h2>${t('amount')}</h2>${mon ? `<p class="chip" style="background:var(--teal)">${t('monthly')}</p>` : ''}<p class="muted">${esc(tr(f.title))}</p>
      <div class="amount" role="group" style="margin-top:12px">${[1000, 2000, 5000, 10000, 20000, 50000].map((a) => `<button data-a="${a}" aria-pressed="false">${a.toLocaleString('ru-RU')} ₸</button>`).join('')}</div>
      <p class="err" id="aerr" hidden>${t('pickAmount')}</p>
      <p class="note" style="margin-top:16px">${t('payNote')}</p>`,
      cta: `<button class="btn money" id="pay">${t('pay')}</button>` });
    $('#view').onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; amt = +b.dataset.a; document.querySelectorAll('[data-a]').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#aerr').hidden = true; };
    $('#pay').onclick = () => { try { sessionStorage.setItem('pc_pet', q.pet || ''); } catch (e) {} if (!amt) { $('#aerr').hidden = false; $('#aerr').scrollIntoView({ block: 'center' }); return; } try { sessionStorage.setItem('pc_amt', amt); } catch (e) {} award('fund', `${mon ? tr(T.monthly) : tr(T.hFund)}: ${fmt(amt)}`); go(`#/thanks/${id}`); };
  };
  V.thanks = (q, id) => {
    const f = FUND[id]; if (!f) return go('#/funds');
    let amt = 0; try { amt = +sessionStorage.getItem('pc_amt') || 0; } catch (e) {}
    const r0 = f.raised, r1 = Math.min(f.goal, f.raised + amt), p0 = Math.round(r0 / f.goal * 100), p1 = Math.round(r1 / f.goal * 100);
    const jb = joyBlock(150);
    const D = '#06302F';
    const bag = `<svg width="64" height="84" viewBox="0 0 80 180" aria-hidden="true"><path d="M8 70 Q8 54 20 52 L60 52 Q72 54 72 70 L76 168 Q76 176 68 176 L12 176 Q4 176 4 168 Z" fill="#FFB6C1" stroke="${D}" stroke-width="5"/><path d="M20 52 L24 40 L56 40 L60 52" fill="#FFB6C1" stroke="${D}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="40" cy="118" rx="12" ry="10" fill="${D}"/><circle cx="26" cy="100" r="5" fill="${D}"/><circle cx="35" cy="92" r="5" fill="${D}"/><circle cx="45" cy="92" r="5" fill="${D}"/><circle cx="54" cy="100" r="5" fill="${D}"/></svg>`;
    const bowl = `<svg width="150" height="70" viewBox="0 0 150 70" aria-hidden="true"><ellipse class="kibble" cx="75" cy="22" rx="50" ry="12" fill="#F5B98A" stroke="${D}" stroke-width="4"/><path d="M8 22 H142 L128 62 Q75 72 22 62 Z" fill="#0ABAB5" stroke="${D}" stroke-width="4" stroke-linejoin="round"/><text x="75" y="50" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="14" fill="${D}">${esc(SH[f.sh].name).slice(0, 18)}</text></svg>`;
    frame({ tab: 'funds', back: `#/fund/${id}`, title: t('thanks'), body: `
      <div class="fly-scene" aria-hidden="true"><div class="fly-bag">${bag}</div><div class="fly-bowl">${bowl}</div><div class="paws"></div></div>
      <div class="card" style="margin-top:4px"><p class="muted" style="margin:0 0 6px">${esc(tr(f.title))}</p><div class="bar"><i class="fund-bar" style="width:${p0}%"></i></div><p class="muted" style="margin:8px 0 0"><b class="fund-pct" style="color:var(--ink)">${p0}%</b> · ${amt ? `<b style="color:var(--ink)">+${fmt(amt)}</b> · ` : ''}${['ещё на шаг ближе к цели', 'мақсатқа бір қадам жақын', 'one step closer'][L()]}</p></div>
      <div style="text-align:center;margin-top:14px">${jb.html}<h2 style="margin-top:6px">${t('thanks')}</h2><p class="muted" style="font-size:15px">${t('thanksT')}</p></div>
      <ol class="steps card" style="margin-top:10px">${T.stepsR.map((x, i) => `<li class="${i < 2 ? 'done' : i === 2 ? 'now' : ''}"><i>${i < 2 ? '✓' : i + 1}</i>${esc(tr(x))}</li>`).join('')}</ol>`,
      cta: `<a class="btn money" href="#/report/${id}?after=1">${['Что произошло после помощи','Көмектен кейін не өзгерді','What happened next'][L()]}</a>` });
    const finBar = () => { $('.fund-bar').style.width = p1 + '%'; $('.fund-pct').textContent = p1 + '%'; };
    if (reduced()) { finBar(); runJoy(0); return; }
    const sc = $('.fly-scene'); sc.classList.add('go');
    setTimeout(() => {
      finBar();
      $('.paws').innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="--a:${-170 + i * 30}deg;--r:${70 + (i % 3) * 26}px;--c:${['#FFB6C1', '#0ABAB5', '#E6E6FA', '#FFDAB9'][i % 4]}">${puppyIcon().replace('fill="#06302F"', 'fill="currentColor"')}</i>`).join('');
      sc.classList.add('burst');
    }, 900);
    runJoy(1500);
  };
  function delivered(w) {
    const D = '#06302F';
    const bag = (x, c, r) => `<g transform="translate(${x} 0) rotate(${r} 40 150)"><path d="M8 70 Q8 54 20 52 L60 52 Q72 54 72 70 L76 168 Q76 176 68 176 L12 176 Q4 176 4 168 Z" fill="${c}" stroke="${D}" stroke-width="4"/><path d="M20 52 L24 40 L56 40 L60 52" fill="${c}" stroke="${D}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="40" cy="118" rx="12" ry="10" fill="${D}"/><circle cx="26" cy="100" r="5" fill="${D}"/><circle cx="35" cy="92" r="5" fill="${D}"/><circle cx="45" cy="92" r="5" fill="${D}"/><circle cx="54" cy="100" r="5" fill="${D}"/><rect x="16" y="140" width="48" height="10" rx="4" fill="#FFFACD"/></g>`;
    return `<svg width="${w}" viewBox="0 0 340 200" fill="none" role="img" aria-label="Корм доставлен в приют"><rect width="340" height="200" rx="18" fill="#E6E6FA"/><rect x="0" y="176" width="340" height="24" fill="#FFDAB9"/>${bag(30, '#FFB6C1', -4)}${bag(100, '#0ABAB5', 3)}${bag(66, '#FFDAB9', 0).replace('translate(66 0)', 'translate(66 -10) scale(1)')}<g transform="translate(200 62) scale(0.62)"><path d="M56 54 Q30 52 32 94 Q36 112 52 104 Q62 82 66 62 Z" fill="#F5B98A" stroke="${D}" stroke-width="5"/><path d="M144 54 Q170 52 168 94 Q164 112 148 104 Q138 82 134 62 Z" fill="#F5B98A" stroke="${D}" stroke-width="5"/><path d="M40 200 V120 A60 60 0 0 1 160 120 V200 Z" fill="#FFDAB9" stroke="${D}" stroke-width="5"/><circle cx="80" cy="96" r="8" fill="${D}"/><circle cx="120" cy="96" r="8" fill="${D}"/><circle cx="66" cy="114" r="8" fill="#FFB6C1"/><circle cx="134" cy="114" r="8" fill="#FFB6C1"/><ellipse cx="100" cy="114" rx="9" ry="7" fill="${D}"/><path d="M90 126 Q95 132 100 126 Q105 132 110 126" stroke="${D}" stroke-width="4" stroke-linecap="round"/></g><rect x="214" y="18" width="110" height="30" rx="15" fill="#FFFACD" stroke="${D}" stroke-width="3"/><text x="269" y="38" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="13" fill="${D}">Доставлено ✓</text></svg>`;
  }
  V.report = (q, id) => {
    const f = FUND[id]; if (!f) return go('#/funds');
    const s = SH[f.sh], after = q.after === '1', li = levelInfo();
    let pid = ''; try { pid = sessionStorage.getItem('pc_pet') || ''; } catch (e) {}
    const pet = PET[pid];
    frame({ tab: 'funds', back: after ? `#/thanks/${id}` : `#/fund/${id}`, title: after ? ['После помощи', 'Көмектен кейін', 'After you helped'][L()] : t('report'), body: `
      ${after ? `<p class="chip" style="margin-top:8px">${['Через неделю · демо', 'Бір аптадан кейін · демо', 'One week later · demo'][L()]}</p><h2>${['Вот что сделала ваша помощь','Көмегіңіздің нәтижесі','Here’s what your help did'][L()]}</h2>` : `<h2>${esc(tr(f.title))}</h2>`}
      <p class="muted" style="margin:0 0 10px">${esc(s.name)} · ${ver()}</p>
      <figure class="card" style="margin:0;padding:10px">${delivered('100%')}<figcaption class="muted" style="margin:8px 4px 0">${['Фото от приюта: корм привезли 14.11.2026', 'Панажайдан фото: азық 14.11.2026 жеткізілді', 'Photo from the shelter: food delivered 14.11.2026'][L()]}</figcaption></figure>
      <div class="receipt" style="margin-top:12px"><div style="display:flex;justify-content:space-between;font-weight:800"><span>${t('bought')}</span><span>12.11.2026</span></div>
      ${BREAK[f.id].map(([k, n]) => `<div class="line"><span>${esc(tr(n))}</span><span>${fmt(f.goal * k)}</span></div>`).join('')}
      <div class="tot"><span>${t('total')}</span><span>${fmt(f.goal)}</span></div><p class="muted" style="margin:8px 0 0;font-size:12px">${['Чек загружен приютом и сверен Pet Care', 'Чекті панажай жүктеді, Pet Care тексерді', 'Receipt uploaded by the shelter, checked by Pet Care'][L()]}</p></div>
      ${pet ? `<a class="card" href="#/pet/${pet.id}" style="display:flex;gap:12px;align-items:center;margin-top:12px"><img src="${pet.photo}" alt="" style="width:64px;height:64px;border-radius:14px;object-fit:cover;border:2px solid var(--ink)"><p style="margin:0;font-weight:700;font-size:14px">${esc(tr(pet.name))} ${['и ещё 40 хвостиков приюта сыты этот месяц','панажайдағы тағы 40 жануар осы ай аш қалмайды','and 40 more shelter pets are fed this month'][L()]}</p></a>` : ''}
      ${after ? `<div class="card" style="display:flex;gap:12px;align-items:center;margin-top:12px;background:var(--lemon)">${puppy(li.i, 72)}<div><p class="muted" style="margin:0">${t('yourPet')}</p><h3>${esc(tr(li.cur.sub))} · ${S.xp} XP</h3><div class="bar" style="margin-top:6px;height:10px"><i style="width:${li.pct}%"></i></div></div></div>` : ''}
      <p class="note" style="margin-top:12px">${t('demoReport')}</p>
      ${after ? `<a class="card" href="#/stories" style="display:block;margin-top:12px;background:var(--teal)"><h3>${['Реальные истории после помощи','Көмектен кейінгі нақты оқиғалар','Real stories after help'][L()]} ›</h3></a>` : ''}`,
      cta: `<div class="row2"><a class="btn sec" href="#/">${t('toHome')}</a><a class="btn money" href="#/give/${id}">${['Помочь ещё','Тағы көмектесу','Help again'][L()]}</a></div>` });
  };
  /* ---------- волонтёрство: задача → день → время → контакты ---------- */
  const TASKS = [['walk', ['Выгул собак', 'Ит серуендету', 'Dog walking'], '2 ч'], ['car', ['Автоволонтёр','Көлікпен көмек','Driver'], '1–3 ч'], ['photo', ['Фото для анкет','Анкетаға фото түсіру','Profile photos'], '1 ч'], ['clean', ['Уборка вольеров', 'Вольер тазалау', 'Kennel cleaning'], '2 ч']];
  V.volunteer = (q, id) => {
    const s = SH[id]; if (!s) return go('#/shelters');
    const sel = {};
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; });
    const wd = (d) => d.toLocaleDateString(['ru-RU', 'kk-KZ', 'en-GB'][L()], { weekday: 'short' });
    frame({ tab: 'shelters', back: `#/shelter/${id}`, title: t('volunteer'), body: `
      <h2>${esc(s.name)}</h2><p class="muted" style="margin:0">${esc(cityName(s.city))} · ${ver()}</p>
      <h3 style="margin-top:16px">${['Чем поможете?', 'Немен көмектесесіз?', 'How will you help?'][L()]}</h3>
      <div class="slots" style="grid-template-columns:1fr 1fr">${TASKS.map(([k, lab, d]) => `<button class="slot" data-g="task" data-v="${k}" aria-pressed="false">${esc(tr(lab))}<br><span class="muted" style="font-size:12px">${d}</span></button>`).join('')}</div>
      <h3 style="margin-top:16px">${['День', 'Күн', 'Day'][L()]}</h3>
      <div class="days">${days.map((d, i) => `<button class="slot" data-g="day" data-v="${i}" aria-pressed="false">${esc(wd(d))}<br>${d.getDate()}</button>`).join('')}</div>
      <h3 style="margin-top:16px">${['Время', 'Уақыт', 'Time'][L()]}</h3>
      <div class="slots">${['10:00', '14:00', '17:00'].map((x) => `<button class="slot" data-g="time" data-v="${x}" aria-pressed="false">${x}</button>`).join('')}</div>
      <h3 style="margin-top:16px">${['Контакты', 'Байланыс', 'Contacts'][L()]}</h3>
      <input class="field" id="vname" autocomplete="name" placeholder="${['Имя','Атыңыз','Name'][L()]}"><input class="field" id="vphone" type="tel" autocomplete="tel" placeholder="+7 7__ ___ __ __">
      <div class="note" style="margin-top:14px"><b>${['Правила безопасности', 'Қауіпсіздік ережелері', 'Safety rules'][L()]}:</b> ${['первый визит — с координатором приюта и инструктаж 15 минут; до 16 лет — только со взрослым; к животным в карантине не подходим.','алғаш келгенде — панажай үйлестірушісімен бірге, 15 минуттық нұсқаулық; 16 жасқа дейінгілер — тек ересекпен; карантиндегі жануарларға жақындамаймыз.','first visit with a shelter coordinator and a 15-minute briefing; under 16 only with an adult; no contact with quarantined animals.'][L()]}</div>
      <p class="err" id="verr" hidden></p>`,
      cta: `<button class="btn vol" id="vgo">${['Записаться', 'Жазылу', 'Book a slot'][L()]}</button>` });
    $('#view').onclick = (e) => { const b = e.target.closest('[data-g]'); if (!b) return; sel[b.dataset.g] = b.dataset.v; document.querySelectorAll(`[data-g="${b.dataset.g}"]`).forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#verr').hidden = true; };
    $('#vgo').onclick = () => {
      const nm = $('#vname').value.trim(), ph = $('#vphone').value.replace(/\D/g, '');
      const miss = !sel.task ? ['Выберите, чем поможете','Қалай көмектесетініңізді таңдаңыз','Choose a task'] : !sel.day ? ['Выберите день', 'Күнді таңдаңыз', 'Choose a day'] : !sel.time ? ['Выберите время', 'Уақытты таңдаңыз', 'Choose a time'] : !nm ? ['Введите имя', 'Атыңызды енгізіңіз', 'Enter your name'] : ph.length < 10 ? ['Введите номер телефона', 'Телефон нөмірін енгізіңіз', 'Enter a phone number'] : null;
      if (miss) { $('#verr').textContent = tr(miss); $('#verr').hidden = false; $('#verr').scrollIntoView({ block: 'center' }); return; }
      const d = days[+sel.day], task = TASKS.find((x) => x[0] === sel.task);
      const info = { sh: id, task: tr(task[1]), date: d.toLocaleDateString(['ru-RU', 'kk-KZ', 'en-GB'][L()], { weekday: 'long', day: 'numeric', month: 'long' }), time: sel.time };
      try { sessionStorage.setItem('pc_vol', JSON.stringify(info)); } catch (e) { window.__pcVol = info; }
      award('vol', `${tr(T.hVol)}: ${s.name}`);
      go('#/volok');
    };
  };
  V.volok = () => {
    let v = window.__pcVol; try { v = JSON.parse(sessionStorage.getItem('pc_vol')) || v; } catch (e) {}
    if (!v || !SH[v.sh]) return go('#/shelters');
    const s = SH[v.sh];
    frame({ tab: 'shelters', back: `#/shelter/${s.id}`, title: ['Заявка отправлена', 'Өтінім жіберілді', 'Request sent'][L()], body: `
      <div style="text-align:center;padding-top:16px">${joyBlock(130).html}<h2>${['Вы записаны!', 'Сіз жазылдыңыз!', 'You’re booked!'][L()]}</h2></div>
      <div class="card"><dl class="kv" style="margin:0"><dt>${t('shelter')}</dt><dd>${esc(s.name)}</dd><dt>${['Задача', 'Тапсырма', 'Task'][L()]}</dt><dd>${esc(v.task)}</dd><dt>${['Когда', 'Қашан', 'When'][L()]}</dt><dd>${esc(v.date)}, ${esc(v.time)}</dd><dt>${t('address')}</dt><dd>${esc(tr(s.addr))}</dd></dl></div>
      <ol class="steps card" style="margin-top:12px"><li class="done"><i>✓</i>${['Заявка отправлена приюту','Өтінім панажайға жіберілді','Request sent to shelter'][L()]}</li><li class="now"><i>2</i>${['Приют подтвердит в течение дня', 'Панажай бір күн ішінде растайды', 'Shelter confirms within a day'][L()]}</li><li><i>3</i>${['Напоминание за день до визита','Келуден бір күн бұрын еске саламыз','Reminder a day before'][L()]}</li></ol>`,
      cta: `<a class="btn sec" href="#/">${t('toHome')}</a>` });
    runJoy(300);
  };
  /* ---------- карта Казахстана: 7 городов ---------- */
  const KZ_OUT = [[46.5,48.5],[47.5,50.4],[48.8,50.8],[50.8,51.6],[52.3,51.8],[55.6,50.6],[57,51.1],[59.5,50.6],[61,50.8],[61.6,51.3],[60,52],[61,52.9],[61.2,53.9],[65.2,54.6],[68.2,55],[70.8,55.2],[73.4,54],[76.8,54.3],[78,53.3],[80,51],[82.8,51],[85.2,49.6],[87.3,49.1],[85.5,47],[83,47.2],[82.4,45.4],[80,44.9],[80.5,42.3],[79,42.8],[74.4,43.2],[71.2,42.7],[70.9,42.2],[69,41.4],[68.4,40.6],[66.6,41.1],[66,42.9],[61.9,43.5],[58.6,45.6],[55.9,45],[55.9,41.3],[53,42],[52.7,41.7],[52.4,42.9],[51.3,43.2],[50.8,44.6],[51.3,45.3],[53,45.3],[53,46.8],[51.2,47],[49.2,46.4],[48.6,46.6],[48,47.7]];
  const CITY_LL = { ast: [71.43, 51.13], alm: [76.89, 43.24], shy: [69.6, 42.3], kar: [73.1, 49.8], pav: [76.95, 52.29], kos: [63.62, 53.21], ukg: [82.6, 49.95] };
  const kzX = (lon) => (lon - 45.5) * 6.7, kzY = (lat) => (55.8 - lat) * 10;
  const LBL = { ast: [-11, 4, 'end'], kar: [-11, 6, 'end'], pav: [0, -12, 'middle'], kos: [0, -12, 'middle'], ukg: [-20, 22, 'middle'], alm: [0, 21, 'middle'], shy: [-11, 4, 'end'] };
  function kzMap(active) {
    const path = 'M' + KZ_OUT.map(([a, b]) => `${kzX(a).toFixed(1)} ${kzY(b).toFixed(1)}`).join(' L') + ' Z';
    const dots = Object.keys(CITY_LL).map((c, i) => { const [a, b] = CITY_LL[c], x = kzX(a), y = kzY(b), n = PC.SHELTERS.filter((s) => s.city === c).length, on = active === c;
      return `<a href="#/shelters?c=${c}" aria-label="${esc(cityName(c))}: ${n}" class="kz-city${on ? ' on' : ''}" style="--d:${i * 0.35}s"><circle class="kz-pulse" cx="${x}" cy="${y}" r="7"/><circle cx="${x}" cy="${y}" r="${on ? 9 : 7}" fill="${on ? '#FFB6C1' : '#0ABAB5'}" stroke="#06302F" stroke-width="2.5"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#06302F">${n}</text><text x="${x + LBL[c][0]}" y="${y + LBL[c][1]}" text-anchor="${LBL[c][2]}" font-size="10.5" font-weight="800" fill="#06302F" paint-order="stroke" stroke="#E6E6FA" stroke-width="3">${esc(cityName(c))}</text></a>`; }).join('');
    return `<div class="card kz" style="margin:4px 0 12px;padding:10px 10px 6px"><svg viewBox="0 -4 285 164" width="100%" role="group" aria-label="${['Карта приютов', 'Панажайлар картасы', 'Shelter map'][L()]}" font-family="Manrope,sans-serif"><path d="${path}" fill="#E6E6FA" stroke="#06302F" stroke-width="2.5" stroke-linejoin="round"/>${dots}</svg><p class="muted" style="margin:0;font-size:12px;text-align:center">${['13 приютов · 7 городов · нажмите на город', '13 панажай · 7 қала · қаланы басыңыз', '13 shelters · 7 cities · tap a city'][L()]}</p></div>`;
  }
  V.shelters = (q) => {
    const c = q.c || 'all';
    const list = PC.SHELTERS.filter((s) => c === 'all' || s.city === c);
    const fb = [['all', t('all')], ...Object.keys(CITY).map((x) => [x, cityName(x)])].map(([v, lab]) => `<button data-city="${v}" aria-pressed="${v === c}">${esc(lab)}</button>`).join('');
    frame({ tab: 'shelters', body: `<h2>${t('shelters')}</h2><a class="card" href="#/forshelters" style="background:var(--lav);margin:8px 0 10px;display:flex;justify-content:space-between;align-items:center;gap:10px"><div><h3>${t('forSh')}</h3><p class="muted" style="margin:2px 0 0">${t('voices')} · ${t('forShSub')}</p></div><span style="font-size:22px;font-weight:800">›</span></a>${kzMap(c)}<div class="filter" role="group">${fb}</div><div class="stack">${list.map((s) => `<a class="card" href="#/shelter/${s.id}"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3>${esc(s.name)}</h3><span class="chip">${esc(cityName(s.city))}</span></div><p class="muted" style="margin:6px 0">${esc(tr(s.focus))}</p>${ver()}</a>`).join('')}</div>`,
      cta: `<a class="btn vol" href="#/volunteer/${list[0].id}">${t('volunteer')}</a>` });
  };
  V.shelter = (q, id) => {
    const s = SH[id]; if (!s) return go('#/shelters');
    const pets = PC.PETS.filter((p) => p.sh === id);
    frame({ tab: 'shelters', back: '#/shelters', title: s.name, body: `
      <h2>${esc(s.name)}</h2><p class="muted" style="margin:0">${esc(tr(s.focus))}</p>
      <div class="card" style="margin-top:14px;background:var(--lemon)"><div style="display:flex;align-items:center;gap:10px"><span style="width:40px;height:40px;border-radius:20px;background:var(--teal);border:2px solid var(--ink);display:flex;align-items:center;justify-content:center">${svg('check', 3)}</span><h3>${t('checkTitle')}</h3></div>
      <ul class="steps checks">${T.checks.map((x) => `<li class="done"><i>✓</i>${esc(tr(x))}</li>`).join('')}</ul><p class="muted" style="margin:6px 0 0;font-size:13px">${t('checkNote')}</p></div>
      <dl class="kv"><dt>${['Город', 'Қала', 'City'][L()]}</dt><dd>${esc(cityName(s.city))}</dd><dt>${t('address')}</dt><dd>${esc(tr(s.addr))}</dd><dt>${t('hours')}</dt><dd>${esc(tr(s.hours))}</dd>${s.phone ? `<dt>${t('phone')}</dt><dd><a href="tel:${s.phone.replace(/[^+\d]/g, '')}">${esc(s.phone)}</a>${s.phone2 ? `<br><a href="tel:${s.phone2.replace(/[^+\d]/g, '')}">${esc(s.phone2)}</a>` : ''}</dd>` : ''}${s.ig ? `<dt>Instagram</dt><dd><a href="https://instagram.com/${esc(s.ig)}" target="_blank" rel="noopener">@${esc(s.ig)}</a></dd>` : ''}${s.site ? `<dt>${['Сайт', 'Сайт', 'Website'][L()]}</dt><dd><a href="https://${esc(s.site)}" target="_blank" rel="noopener">${esc(s.site)}</a></dd>` : ''}${s.bin ? `<dt>БИН</dt><dd>${esc(s.bin)}</dd>` : ''}</dl>
      ${s.scale ? `<p class="note" style="margin-top:12px">${esc(tr(s.scale))}${s.scaleSrc ? ` · ${t('source')}: ${esc(s.scaleSrc)}` : ''}</p>` : ''}${s.extra ? `<p class="note" style="margin-top:8px;background:var(--white);border:2px solid var(--ink)">${esc(tr(s.extra))}</p>` : ''}
      <h3 style="margin-top:16px">${t('needs')}</h3><div class="chips">${s.needs.map((n) => `<span class="chip">${esc(tr(n))}</span>`).join('')}</div>
      ${pets.length ? `<h3 style="margin-top:12px">${t('petsHere')}</h3><div class="grid" style="margin-top:10px">${pets.map(petCard).join('')}</div>` : ''}`,
      cta: `<div class="row2"><a class="btn money" href="#/give/${(PC.FUNDS.find((f) => f.sh === s.id) || PC.FUNDS[0]).id}?m=1">${t('monthly')}</a><a class="btn vol" href="#/volunteer/${s.id}">${t('volunteer')}</a></div>` });
  };
  V.me = () => {
    const li = levelInfo();
    const BG = PC.BADGES.filter((b) => ['first', 'heart', 'ready', 'vol', 'fund', 's7'].includes(b.id));
    frame({ tab: 'me', body: `
      <div style="text-align:center;padding-top:8px">${puppy(li.i, 170, true)}<p class="muted" style="margin:4px 0 0">${t('level')}</p><h2 style="margin:2px 0">${esc(tr(li.cur.sub))}</h2>
      <div class="bar" style="margin:10px 20px 6px"><i style="width:${li.pct}%"></i></div><p class="muted" style="margin:0">${S.xp} XP${li.next ? ` · ${li.next.xp - S.xp} XP ${t('toNext')} ${li.next.name}` : ''}</p></div>
      <h3 style="margin-top:22px">${t('history')}</h3>
      ${S.hist.length ? `<ul class="hist">${S.hist.map((h) => `<li><span>${esc(h.label)}</span><span class="muted">${new Date(h.at).toLocaleDateString('ru-RU')}</span></li>`).join('')}</ul>` : `<p class="muted">${t('emptyHist')}</p>`}
      ${S.fav.filter((x) => PET[x]).length ? `<h3 style="margin-top:22px">${['Хочу познакомиться', 'Танысқым келеді', 'Want to meet'][L()]}</h3><div class="grid" style="margin-top:10px">${S.fav.filter((x) => PET[x]).map((x) => petCard(PET[x])).join('')}</div>` : ''}
      <h3 style="margin-top:22px">${t('badges')}</h3><p class="muted" style="margin:2px 0 12px">${t('quiet')}</p>
      <div class="badges">${BG.map((b) => `<div class="badge ${S.badges.includes(b.id) ? '' : 'off'}"><i>${b.e}</i>${esc(tr(b.t))}</div>`).join('')}</div>
      <h3 style="margin-top:22px">${['Цвет = действие', 'Түс = әрекет', 'Colour = action'][L()]}</h3><div class="legend"><span style="background:var(--pink)">${['Помочь деньгами','Қаражатпен көмектесу','Give money'][L()]}</span><span style="background:var(--teal)">${['Взять питомца','Жануар асырап алу','Adopt'][L()]}</span><span style="background:var(--lav)">${['Волонтёрство', 'Волонтёрлік', 'Volunteer'][L()]}</span></div>`,
      cta: `<a class="btn money" href="#/">${t('helpToday')}</a>` });
  };


  /* ---------- знакомство: стопка анкет, свайп ---------- */
  V.meet = () => {
    const seen = new Set(); let order = PC.PETS.map((p) => p.id);
    const LBL = { yes: ['Познакомиться', 'Танысу', 'Meet'], no: ['Дальше', 'Келесі', 'Next'] };
    frame({ tab: 'pets', back: '#/pets', title: ['Знакомство', 'Танысу', 'Meet'][L()], body: `
      <p class="muted" style="margin:0 0 10px">${['Листайте анкеты: вправо — хочу познакомиться, влево — дальше. Понравившиеся сохраняются в профиле.', 'Анкеталарды парақтаңыз: оңға — танысқым келеді, солға — келесі. Ұнағандары профильде сақталады.', 'Swipe right to meet, left for next. Likes are saved in your profile.'][L()]}</p>
      <div class="deck" id="deck"></div><div id="deckEnd"></div>`,
      cta: `<div class="row2"><button class="btn sec" id="mNo" style="white-space:nowrap;font-size:15px">✕ ${tr(LBL.no)}</button><button class="btn adopt" id="mYes" style="white-space:nowrap;font-size:15px">❤ ${tr(LBL.yes)}</button></div>` });
    const deck = $('#deck');
    const cardHtml = (p) => `<div class="mcard" data-id="${p.id}"><img src="${p.photo}" alt="${esc(tr(p.name))}" draggable="false"><span class="stamp yes">${['ЗНАКОМЛЮСЬ', 'ТАНЫСАМЫН', 'MEET'][L()]}</span><span class="stamp no">${['ДАЛЬШЕ', 'КЕЛЕСІ', 'NEXT'][L()]}</span><div class="minfo"><h3>${esc(tr(p.name))} <span class="muted" style="font-weight:700">· ${esc(tr(p.age))}</span></h3><p class="muted" style="margin:2px 0 6px">${esc(SH[p.sh].name)} · ${esc(cityName(SH[p.sh].city))}</p><div class="chips" style="margin:0">${p.traits.slice(0, 3).map((x) => `<span class="chip">${esc(tr(x))}</span>`).join('')}</div></div></div>`;
    const render = () => {
      const left = order.filter((x) => !seen.has(x)).slice(0, 3);
      deck.innerHTML = left.slice().reverse().map((id) => cardHtml(PET[id])).join('');
      deck.style.display = left.length ? '' : 'none';
      if (!left.length) {
        const fav = S.fav.filter((x) => PET[x]);
        $('#cta').innerHTML = `<a class="btn adopt" href="#/pets">${['К анкетам', 'Анкеталарға', 'All pets'][L()]}</a>`;
        $('#deckEnd').innerHTML = `<div class="card" style="text-align:center">${puppy(levelInfo().i, 90, true)}<h3>${['Вы посмотрели всех', 'Барлығын көрдіңіз', 'You’ve seen everyone'][L()]}</h3><p class="muted">${fav.length ? ['Хотите познакомиться:', 'Танысқыңыз келеді:', 'You’d like to meet:'][L()] : ['Попробуйте ИИ-подбор', 'ЖИ-іріктеуді қолданып көріңіз', 'Try AI matching'][L()]}</p></div>${fav.length ? `<div class="grid" style="margin-top:10px">${fav.map((x) => petCard(PET[x])).join('')}</div>` : ''}`;
      }
      bind();
    };
    const decide = (yes) => {
      const top = deck.querySelector('.mcard:last-child'); if (!top || top.dataset.busy) return;
      top.dataset.busy = '1'; const id = top.dataset.id;
      if (yes && !S.fav.includes(id)) { S.fav.push(id); award('fav', `${['Хочу познакомиться', 'Танысқым келеді', 'Want to meet'][L()]}: ${tr(PET[id].name)}`); try { sessionStorage.removeItem('pc_joy'); } catch (e) {} }
      top.style.transition = 'transform .35s ease-in, opacity .35s'; top.style.transform = `translate(${yes ? 520 : -520}px, 40px) rotate(${yes ? 24 : -24}deg)`; top.style.opacity = '0';
      setTimeout(() => { seen.add(id); render(); }, reduced() ? 0 : 320);
    };
    function bind() {
      const top = deck.querySelector('.mcard:last-child'); if (!top) return;
      let x0 = 0, y0 = 0, dx = 0, drag = false;
      top.onpointerdown = (e) => { drag = true; x0 = e.clientX; y0 = e.clientY; top.setPointerCapture(e.pointerId); top.style.transition = 'none'; };
      top.onpointermove = (e) => { if (!drag) return; dx = e.clientX - x0; const dy = (e.clientY - y0) * 0.3; top.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 14}deg)`; top.style.setProperty('--yes', Math.max(0, Math.min(1, dx / 90))); top.style.setProperty('--no', Math.max(0, Math.min(1, -dx / 90))); };
      top.onpointerup = top.onpointercancel = () => { if (!drag) return; drag = false; if (Math.abs(dx) > 90) decide(dx > 0); else { top.style.transition = 'transform .3s cubic-bezier(.3,1.6,.5,1)'; top.style.transform = ''; top.style.setProperty('--yes', 0); top.style.setProperty('--no', 0); } dx = 0; };
    }
    $('#mYes').onclick = () => decide(true); $('#mNo').onclick = () => decide(false);
    render();
  };
  V.match = () => {
    const ans = {};
    frame({ tab: 'pets', back: '#/pets', title: t('aiTitle'), body: `
      <h2>${t('aiTitle')}</h2><p class="muted" style="margin:0">${t('aiSub')}</p>
      ${QM.map(([k, q, opts, req]) => `<div style="margin-top:16px"><h3>${esc(tr(q))}${req ? '' : ` <span class="muted" style="font:600 12px Manrope">${['по желанию','қаласаңыз','optional'][L()]}</span>`}</h3><div class="chips" role="group">${opts.map(([v, lab]) => `<button class="chip qm" style="padding:9px 14px;font-size:14px;border:2px solid var(--ink);background:var(--white)" data-k="${k}" data-v="${v}" aria-pressed="false">${esc(tr(lab))}</button>`).join('')}</div></div>`).join('')}
      <h3 style="margin-top:16px">${['Опишите своими словами (необязательно)', 'Өз сөзіңізбен жазыңыз (міндетті емес)', 'Describe in your own words (optional)'][L()]}</h3>
      <textarea id="mtext" style="margin-top:8px;min-height:90px" placeholder="${['Например: работаю из дома, хочу спокойного друга для прогулок в парке','Мысалы: үйден жұмыс істеймін, саябақта бірге серуендейтін тыныш дос іздеймін','e.g. I work from home and want a calm walking buddy'][L()]}"></textarea>
      <p class="err" id="merr" hidden>${['Ответьте на первые 4 вопроса', 'Алғашқы 4 сұраққа жауап беріңіз', 'Answer the first 4 questions'][L()]}</p>`,
      cta: `<button class="btn adopt" id="mgo">${t('aiStart')}</button>` });
    $('#view').onclick = (e) => { const b = e.target.closest('.qm'); if (!b) return; ans[b.dataset.k] = b.dataset.v; document.querySelectorAll(`.qm[data-k="${b.dataset.k}"]`).forEach((x) => { x.setAttribute('aria-pressed', x === b); x.style.background = x === b ? 'var(--pink)' : 'var(--white)'; }); $('#merr').hidden = true; };
    $('#mgo').onclick = async () => {
      if (REQ.some((k) => !ans[k])) { $('#merr').hidden = false; $('#merr').scrollIntoView({ block: 'center' }); return; }
      const text = $('#mtext').value.trim();
      $('#mgo').disabled = true; $('#mgo').textContent = t('aiSearching');
      const pool = PC.PETS.slice(0, 6);
      $('#view').innerHTML = `<div class="sniff"><h2>${t('aiSearching')}</h2><p class="muted">${['Сверяем ваши ответы с анкетами 13 приютов', 'Жауаптарыңызды 13 панажай анкеталарымен салыстырамыз', 'Matching your answers with 13 shelters'][L()]}</p>
        <div class="sniff-row">${pool.map((p, i) => `<img src="${p.photo}" alt="" style="--i:${i}">`).join('')}<div class="sniff-pup">${puppy(levelInfo().i, 86, true)}</div></div>
        <div class="sniff-dots" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
      $('#view').scrollTop = 0;
      const [res] = await Promise.all([aiMatch(Object.assign({}, ans), text), new Promise((r) => setTimeout(r, reduced() ? 0 : 2600))]);
      try { sessionStorage.setItem('pc_match', JSON.stringify(res)); } catch (e) { window.__pcMatch = res; }
      go('#/matchres');
    };
  };
  V.matchres = () => {
    let res = window.__pcMatch; try { res = JSON.parse(sessionStorage.getItem('pc_match')) || res; } catch (e) {}
    if (!res) return go('#/match');
    const best = res.picks[0];
    frame({ tab: 'pets', back: '#/match', title: t('aiResult'), body: `
      <h2>${t('aiResult')}</h2><p class="note">${res.ai ? t('aiByClaude') : t('aiLocal')}</p>
      <div class="stack" style="margin-top:12px">${res.picks.map((x, k) => { const p = PET[x.id]; return `<a class="card rise" href="#/pet/${p.id}" style="display:flex;gap:12px;align-items:flex-start;--k:${k}"><img src="${p.photo}" alt="" style="width:88px;height:88px;border-radius:16px;object-fit:cover;border:2px solid var(--ink);flex:none"><div style="flex:1"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><h3>${esc(tr(p.name))}</h3><span class="chip" style="background:var(--teal)"><b class="cnt" data-n="${x.score}">${x.score}</b>% ${t('match')}</span></div><p class="muted" style="margin:4px 0">${esc(tr(p.age))} · ${esc(SH[p.sh].name)}</p><div class="chips" style="margin:6px 0 0">${x.why.map((w) => `<span class="chip">${esc(w)}</span>`).join('')}</div></div></a>`; }).join('')}</div>`,
      cta: `<a class="btn adopt" href="#/pet/${best.id}">${t('aiMeet')}</a>` });
    if (!reduced()) document.querySelectorAll('.cnt').forEach((el, k) => { const n = +el.dataset.n; el.textContent = '0'; const t0 = performance.now() + k * 180; const st = (t) => { const q = Math.max(0, Math.min(1, (t - t0) / 1100)); el.textContent = Math.round(n * (1 - Math.pow(1 - q, 3))); if (q < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); });
  };
  V.stories = () => {
    frame({ tab: 'home', back: '#/', title: ['Истории после помощи', 'Көмектен кейінгі оқиғалар', 'Stories after help'][L()], body: `
      <h2>${['Что меняет помощь', 'Көмек нені өзгертеді', 'What help changes'][L()]}</h2>
      <p class="note">${['Реальные истории из публикаций СМИ. Это не отзывы о Pet Care, а примеры того, что приложение помогает повторять.', 'БАҚ жарияланымдарындағы нақты оқиғалар. Бұл Pet Care туралы пікір емес, қосымша қайталауға көмектесетін мысалдар.', 'Real stories from the media — not reviews of Pet Care, but what the app helps repeat.'][L()]}</p>
      <div class="stack" style="margin-top:12px">${STORIES.map((x) => `<article class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><h3>${esc(tr(x.t))}</h3><span class="chip">${esc(tr(x.city))}</span></div><p style="margin:8px 0 0;line-height:1.5">${esc(tr(x.d))}</p><p class="muted" style="margin:8px 0 0;font-size:13px">${t('source')}: ${x.url ? `<a href="${x.url}" target="_blank" rel="noopener">${esc(x.src)}</a>` : esc(x.src)}${x.sh && SH[x.sh] ? ` · <a href="#/shelter/${x.sh}">${esc(SH[x.sh].name)}</a>` : ''}</p></article>`).join('')}</div>`,
      cta: `<a class="btn money" href="#/funds">${['Помочь приюту', 'Панажайға көмектесу', 'Help a shelter'][L()]}</a>` });
  };
  V.facts = () => {
    frame({ tab: 'home', back: '#/', title: ['Почему это важно', 'Бұл неге маңызды', 'Why it matters'][L()], body: `
      <h2>${['Проблема в цифрах', 'Мәселе сандармен', 'The problem in numbers'][L()]}</h2>
      <div class="stack" style="margin-top:12px">${FACTS.map((x, i) => `<div class="card" style="background:${['#FFFFFF', '#FFF6D6', '#FFFFFF', '#E6E6FA', '#FFFFFF', '#CFF3F1'][i]}"><p style="margin:0;font:800 30px/1.1 Manrope,sans-serif">${esc(x.n)}</p><h3 style="margin:4px 0 0">${esc(tr(x.t))}</h3><p class="muted" style="margin:6px 0 0">${esc(tr(x.sub))}</p><p class="muted" style="margin:6px 0 0;font-size:12px">${t('source')}: ${x.url ? `<a href="${x.url}" target="_blank" rel="noopener">${esc(x.src)}</a>` : esc(x.src)}</p></div>`).join('')}</div>
      <p class="note" style="margin-top:12px">${['Вывод: каждое животное, которое быстрее нашло дом или передержку, — это жизнь, сохранённая без затрат бюджета.', 'Қорытынды: үй немесе уақытша күтім тезірек табылған әр жануар — бюджетке шығынсыз сақталған өмір.', 'Every animal rehomed or fostered sooner is a life saved at no cost to the budget.'][L()]}</p>`,
      cta: `<a class="btn adopt" href="#/match">${['Подобрать питомца', 'Жануар іріктеу', 'Find a pet'][L()]}</a>` });
  };
  V.forshelters = () => {
    frame({ tab: 'shelters', back: '#/shelters', title: t('forSh'), body: `
      <h2>${t('forShSub')}</h2>
      <div class="stack" style="margin-top:12px">${FOR_SH.map(([h, d], i) => `<div class="card" style="display:flex;gap:12px"><span style="width:34px;height:34px;border-radius:17px;flex:none;background:${['#0ABAB5', '#FFB6C1', '#FFDAB9', '#E6E6FA', '#FFB6C1', '#0ABAB5'][i]};border:2px solid var(--ink);display:flex;align-items:center;justify-content:center;font-weight:800">${i + 1}</span><div><h3>${esc(tr(h))}</h3><p class="muted" style="margin:4px 0 0">${esc(tr(d))}</p></div></div>`).join('')}</div>
      <h2 style="margin-top:22px">${t('voices')}</h2><p class="note">${t('voicesNote')}</p>
      <div class="stack" style="margin-top:12px">${VOICES.map((v) => `<figure class="card" style="margin:0"><blockquote style="margin:0;font:700 16px/1.45 Manrope,sans-serif">${esc(v.text)}</blockquote><figcaption class="muted" style="margin-top:8px">${esc(v.who)} · <a href="${v.url}" target="_blank" rel="noopener">${t('source')}: ${esc(v.src)}</a></figcaption></figure>`).join('')}</div>`,
      cta: `<a class="btn" href="#/shelters">${['Смотреть приюты', 'Панажайларды көру', 'See shelters'][L()]}</a>` });
  };

  /* ---------- маршрутизация ---------- */
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function route() {
    const [path, qs] = (location.hash.slice(1) || '/').split('?');
    const q = Object.fromEntries(new URLSearchParams(qs || ''));
    const parts = path.split('/').filter(Boolean);
    const name = parts[0] || 'home';
    (V[name] || V.home)(q, parts[1]);
    $('#view').focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const lb = e.target.closest('[data-lang]'); if (lb) { S.lang = +lb.dataset.lang; document.documentElement.lang = ['ru', 'kk', 'en'][S.lang]; save(); route(); return; }
    const fb = e.target.closest('[data-filter]'); if (fb) { go(`#/pets?f=${fb.dataset.filter}`); return; }
    const cb = e.target.closest('[data-city]'); if (cb) { go(`#/shelters?c=${cb.dataset.city}`); }
  });
  /* ---------- заставка при первом входе ---------- */
  (function splash() {
    let seen = false; try { seen = localStorage.getItem('pc_splash') === '1'; localStorage.setItem('pc_splash', '1'); } catch (e) {}
    if (seen || reduced()) return;
    const el = document.createElement('div'); el.className = 'splash'; el.setAttribute('aria-hidden', 'true');
    const paw = puppyIcon().replace('width="20" height="20"', 'width="44" height="44"');
    el.innerHTML = `<div class="splash-paws">${Array.from({ length: 7 }, (_, i) => `<i style="--i:${i};left:${8 + i * 12}%;top:${78 - i * 9 + (i % 2 ? 4 : -4)}%">${paw}</i>`).join('')}</div><div class="splash-logo"><div class="splash-pup">${puppy(0, 120, true)}</div><b>Pet Care</b><span>${['Помогать — просто', 'Көмектесу — оңай', 'Helping made simple'][L()]}</span></div>`;
    $('#phone').appendChild(el);
    const bye = () => { el.classList.add('out'); setTimeout(() => el.remove(), 400); };
    el.onclick = bye; setTimeout(bye, 1900);
  })();
  window.addEventListener('hashchange', route);
  document.documentElement.lang = ['ru', 'kk', 'en'][S.lang];
  route();
})();
