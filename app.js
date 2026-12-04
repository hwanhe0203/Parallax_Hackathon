const DENOMS = ['장로교', '감리교', '침례교', '성결교', '순복음·오순절', '성공회', '루터교', '재림교(안식일교회)', '구세군', '가톨릭', '정교회', '기타', '교단 무관·잘 모르겠음'];
const ANY = DENOMS[DENOMS.length - 1];
const OPEN = '교단 무관';
const CAT = { scripture: '성경 본문', life: '삶의 질문' };
const MODE = { online: '온라인', offline: '오프라인' };
const STORE_KEY = 'malssum-itda-my-groups';
const DETAIL_KEYS = ['time', 'placeLabel', 'place', 'leader', 'target', 'method', 'note'];
const SAMPLE_NOTE = '참여 문의 양식을 작성하면 이어지는 안내 시안을 볼 수 있어요.';

const $ = (selector) => document.querySelector(selector);
const filterForm = $('#filters');
const grid = $('#group-grid');
const resultCount = $('#result-count');
const noResults = $('#no-results');
const chipBox = $('#denom-chips');
const denomSelect = $('#denom-select');
const hostDenom = $('#host-denom');
const dialog = $('#form-dialog');
const dialogTitle = $('#dialog-title');
const dialogContext = $('#dialog-context');
const joinForm = $('#join-form');
const hostForm = $('#host-form');
const successBox = $('#form-success');
const successTitle = $('#success-title');
const successText = $('#success-text');
const privacyNote = $('.privacy-note');
let previousFocus = null;
let scrollAfterClose = false;

const esc = (value) => String(value).replace(/[&<>\x22\x27]/g, (c) => '&#' + c.charCodeAt(0) + ';');

const sample = (id, cat, denom, mode, title, intro, when, time, placeLabel, place, leader, target, method, note) => ({
  id, cat, denom, mode, title, intro, when,
  d: { time, placeLabel, place, leader, target, method, note: note || SAMPLE_NOTE }
});

const SAMPLES = [
  sample('gospel', 'scripture', '장로교', 'offline', '복음서 함께 읽기', '예수님의 이야기를 천천히 읽고, 마음에 남은 장면을 나눠요.', '목요일 저녁', '매주 목요일 오후 7시 30분', '장소', '서울 성수동 인근, 정확한 장소는 문의 후 안내', '복음서를 함께 읽으며 서로의 질문을 소중히 여기는 진행자예요.', '성경을 처음 펼쳐 보는 분도 환영해요.', '본문 읽기, 열린 질문, 각자의 한 주 돌아보기 순서로 진행해요.'),
  sample('psalms', 'scripture', OPEN, 'online', '시편과 오늘의 마음', '시편의 솔직한 마음을 빌려 오늘의 기쁨과 걱정을 나눠요.', '수요일 저녁', '매주 수요일 오후 8시', '모임 방식', '화상 모임으로 만나며, 링크는 참여 전 별도 안내해요.', '시편을 일상의 언어로 천천히 함께 읽는 진행자예요.', '신앙의 배경과 상관없이 자기 마음을 나누고 싶은 분.', '짧은 시편을 읽고, 떠오른 감정을 차분히 나눠요.'),
  sample('family', 'life', '침례교', 'offline', '관계와 가정', '가까운 사이일수록 어려운 대화, 함께 배우며 풀어가요.', '토요일 오전', '격주 토요일 오전 10시', '장소', '서울 마포구 인근 모임 공간', '서로의 경험을 판단 없이 듣는 대화를 이끄는 진행자예요.', '혼자 참여해도 괜찮고, 관계를 돌아보고 싶은 누구나.', '삶의 사례를 나눈 뒤 관련 본문과 질문을 함께 살펴봐요.'),
  sample('work', 'life', OPEN, 'online', '진로와 직장', '일의 의미와 다음 걸음을 두고 편안하게 생각을 나눠요.', '화요일 저녁', '매주 화요일 오후 8시', '모임 방식', '화상 모임으로 만나고 소규모 대화방을 활용해요.', '다양한 일의 경험과 고민을 연결해 주는 진행자예요.', '취업 준비생, 직장인 등 진로가 고민인 분.', '질문 하나를 중심으로 이야기하고 관련 본문을 함께 읽어요.'),
  sample('care', 'life', '재림교(안식일교회)', 'online', '마음 돌봄 · 불안', '불안을 서둘러 없애기보다, 서로의 마음을 잘 들어줘요.', '목요일 저녁', '매주 목요일 오후 9시', '모임 방식', '온라인 소모임, 카메라와 발언은 편한 만큼만 참여해요.', '안전한 경청과 서로를 존중하는 약속을 안내하는 진행자예요.', '마음 돌봄이 필요하거나 이야기를 들어주고 싶은 분.', '체크인, 짧은 본문 읽기, 자율 나눔으로 진행해요.', '이 모임은 전문 상담이나 의료 서비스를 대신하지 않아요.'),
  sample('first', 'scripture', '장로교', 'offline', '성경 처음 읽기', '어디서부터 읽을지 막막한 날, 첫 장을 함께 넘겨봐요.', '일요일 오후', '매주 일요일 오후 3시', '장소', '인천 부평구 인근 열린 모임 공간', '성경을 처음 읽는 분의 질문을 함께 찾아보는 진행자예요.', '초보자 환영, 성경을 한 번도 읽지 않아도 괜찮아요.', '짧게 읽고 낯선 표현이나 궁금한 점을 함께 이야기해요.'),
  sample('romans', 'scripture', '감리교', 'online', '로마서 천천히 읽기', '한 주에 한 장씩, 어려운 표현을 쉬운 말로 풀어 읽어요.', '토요일 아침', '격주 토요일 오전 9시', '모임 방식', '화상 모임으로 만나며, 링크는 참여 전 별도 안내해요.', '본문을 함께 곱씹도록 돕는 진행자예요.', '한 번에 끝까지 읽기 어려웠던 분.', '본문 읽기, 궁금한 점 나누기, 한 줄 정리 순서로 진행해요.'),
  sample('youth', 'life', '순복음·오순절', 'offline', '청년 신앙 질문', '믿음과 일상 사이의 솔직한 질문을 편하게 꺼내 봐요.', '금요일 저녁', '매주 금요일 오후 8시', '장소', '서울 영등포구 인근 모임 공간', '질문을 환영하는 분위기를 만드는 진행자예요.', '20~30대 청년, 혼자 와도 괜찮아요.', '질문 카드로 시작해 관련 본문을 함께 읽어요.')
];

function isValidMine(g) {
  return g && /^my-\d+$/.test(g.id) && CAT[g.cat] && MODE[g.mode]
    && ['title', 'intro', 'denom', 'when'].every((k) => typeof g[k] === 'string')
    && g.d && DETAIL_KEYS.every((k) => typeof g.d[k] === 'string');
}

function loadMine() {
  try {
    const list = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
    return Array.isArray(list) ? list.filter(isValidMine).map((g) => ({ ...g, mine: true })) : [];
  } catch (error) {
    return [];
  }
}

function saveMine() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(mine)); } catch (error) { /* 저장 불가 시 화면에서만 유지 */ }
}

let mine = loadMine();

function cardHTML(g) {
  const d = g.d;
  const rows = [['요일·시간', d.time], [d.placeLabel, d.place], ['리더 소개', d.leader], ['참여 대상', d.target], ['진행 방식', d.method], ['참여 안내', d.note]];
  const tag = g.mine ? `<span class='sample-tag tag-mine'>내가 올린 모임</span>` : `<span class='sample-tag'>화면 예시</span>`;
  const rowsHTML = rows.map((r) => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('');
  return `<article class='group-card' data-category='${g.cat}' data-denomination='${esc(g.denom)}' data-mode='${g.mode}'>
    <div class='card-topline'><span class='topic-tag tag-${g.cat}'>${CAT[g.cat]}</span>${tag}</div>
    <h3>${esc(g.title)}</h3>
    <p class='card-intro'>${esc(g.intro)}</p>
    <div class='card-meta'><span>교단 · ${esc(g.denom)}</span><span>${MODE[g.mode]} · ${esc(g.when)}</span></div>
    <button class='detail-toggle' type='button' aria-expanded='false' aria-controls='detail-${g.id}'><span>모임 자세히 보기</span><span class='toggle-icon' aria-hidden='true'>＋</span></button>
    <div class='detail-panel' id='detail-${g.id}' hidden>
      <dl>${rowsHTML}</dl>
      <button class='button button-primary button-card' type='button' data-open-form='join' data-group='${esc(g.title)}'>참여 문의하기 <span aria-hidden='true'>→</span></button>
    </div>
  </article>`;
}

const cards = () => [...grid.querySelectorAll('.group-card')];

function collapse(card) {
  card.querySelector('.detail-toggle').setAttribute('aria-expanded', 'false');
  card.querySelector('.detail-panel').hidden = true;
}

function syncChips(value) {
  for (const chip of chipBox.querySelectorAll('.chip')) {
    chip.setAttribute('aria-pressed', String(chip.dataset.value === value));
  }
}

function applyFilters() {
  const f = new FormData(filterForm);
  let visible = 0;
  for (const card of cards()) {
    const denom = card.dataset.denomination;
    const matches = (f.get('category') === 'all' || card.dataset.category === f.get('category'))
      && (f.get('denomination') === 'all' || denom === f.get('denomination') || denom === OPEN)
      && (f.get('mode') === 'all' || card.dataset.mode === f.get('mode'));
    card.hidden = !matches;
    if (matches) visible += 1; else collapse(card);
  }
  resultCount.textContent = `모임 ${visible}개`;
  noResults.hidden = visible > 0;
  syncChips(f.get('denomination'));
}

function render() {
  grid.innerHTML = [...mine].reverse().concat(SAMPLES).map(cardHTML).join('');
  applyFilters();
}

chipBox.innerHTML = DENOMS.map((d) => {
  const any = d === ANY;
  return `<button type='button' class='chip${any ? ' chip-any' : ''}' data-value='${any ? 'all' : esc(d)}' aria-pressed='false'>${esc(d)}</button>`;
}).join('');
denomSelect.innerHTML = `<option value='all'>전체 (${ANY})</option>` + DENOMS.filter((d) => d !== ANY).map((d) => `<option value='${esc(d)}'>${esc(d)}</option>`).join('');
hostDenom.innerHTML = DENOMS.map((d) => `<option value='${d === ANY ? OPEN : esc(d)}'>${esc(d)}</option>`).join('');

filterForm.addEventListener('change', applyFilters);

function showSuccess(title, text) {
  joinForm.hidden = true;
  hostForm.hidden = true;
  successTitle.textContent = title;
  successText.textContent = text;
  successBox.hidden = false;
  privacyNote.hidden = true;
  successBox.querySelector('button').focus();
}

function openForm(type, groupName) {
  previousFocus = document.activeElement;
  const isHost = type === 'host';
  dialogTitle.textContent = isHost ? '모임 소개하기' : '참여 문의하기';
  dialogContext.textContent = isHost
    ? '하고 싶은 주제를 올리면 모임 목록 맨 위에 카드로 나타나요.'
    : `${groupName || '관심 있는 모임'}에 대해 궁금한 점을 남겨보세요.`;
  joinForm.reset();
  hostForm.reset();
  joinForm.hidden = isHost;
  hostForm.hidden = !isHost;
  successBox.hidden = true;
  privacyNote.hidden = false;
  dialog.showModal();
  dialog.querySelector('input:not([type=hidden])')?.focus();
}

document.addEventListener('click', (event) => {
  const toggle = event.target.closest('.detail-toggle');
  if (toggle && grid.contains(toggle)) {
    const card = toggle.closest('.group-card');
    const shouldOpen = toggle.getAttribute('aria-expanded') !== 'true';
    cards().forEach((c) => { if (c !== card) collapse(c); });
    toggle.setAttribute('aria-expanded', String(shouldOpen));
    card.querySelector('.detail-panel').hidden = !shouldOpen;
    return;
  }
  const opener = event.target.closest('[data-open-form]');
  if (opener) {
    openForm(opener.dataset.openForm, opener.dataset.group);
    return;
  }
  const chip = event.target.closest('.chip');
  if (chip) {
    denomSelect.value = chip.dataset.value;
    applyFilters();
    document.getElementById('모임').scrollIntoView({ behavior: 'smooth' });
  }
});

function closeDialog() {
  dialog.close();
}

dialog.querySelector('.dialog-close').addEventListener('click', closeDialog);
dialog.querySelector('.success-close').addEventListener('click', closeDialog);
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeDialog();
});
dialog.addEventListener('close', () => {
  joinForm.reset();
  hostForm.reset();
  joinForm.hidden = false;
  hostForm.hidden = true;
  successBox.hidden = true;
  privacyNote.hidden = false;
  previousFocus?.focus();
  if (scrollAfterClose) {
    scrollAfterClose = false;
    document.getElementById('모임').scrollIntoView({ behavior: 'smooth' });
  }
});

joinForm.addEventListener('submit', (event) => {
  event.preventDefault();
  joinForm.reset();
  showSuccess('내용을 확인했어요', '이 화면은 시안이며 실제로 전송되지 않았고, 입력 내용도 저장되지 않았어요.');
});

hostForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const f = new FormData(hostForm);
  const read = (name) => String(f.get(name) || '').trim();
  const mode = read('mode');
  const online = mode === 'online';
  const group = {
    id: 'my-' + Date.now(),
    mine: true,
    cat: read('category'),
    denom: read('denomination'),
    mode,
    title: read('group'),
    intro: read('description'),
    when: read('when') || '일정 협의',
    d: {
      time: read('when') || '참여자와 함께 정해요',
      placeLabel: online ? '모임 방식' : '장소',
      place: online ? '온라인 모임' : '참여자와 함께 정해요',
      leader: read('name') + ' 님이 소개한 모임',
      target: '함께 나누고 싶은 누구나',
      method: '소개 글을 참고해 주세요.',
      note: '내 브라우저에서만 보이는 시안이에요.'
    }
  };
  mine = mine.concat(group).slice(-20);
  saveMine();
  filterForm.reset();
  render();
  hostForm.reset();
  scrollAfterClose = true;
  showSuccess('모임이 목록에 올라갔어요', `「${group.title}」을(를) 모임 목록 맨 위에 추가했어요. 이 브라우저에만 저장되고 서버로 전송되지 않아요.`);
});

render();
