const form = document.getElementById('searchForm');
const titleInput = document.getElementById('bookTitle');
const authorInput = document.getElementById('bookAuthor');
const resultsEl = document.getElementById('results');
const statusEl = document.getElementById('status');
const countEl = document.getElementById('resultCount');
const detailEl = document.getElementById('detail');
const searchButton = document.getElementById('searchButton');
let currentText = '';

function cleanDescription(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value.value || '';
}
function shortText(s, max=1250) {
  s = (s || '').replace(/\s+/g,' ').trim();
  if (s.length > max) return s.slice(0,max).replace(/[ ,;:.!?-]+$/,'') + '…';
  return s;
}
function coverUrl(key) {
  return key ? `https://covers.openlibrary.org/b/olid/${encodeURIComponent(key)}-M.jpg` : '';
}
function showStatus(message) {
  statusEl.textContent = message;
  statusEl.style.display = 'block';
}
function makeCard(book) {
  const button = document.createElement('button');
  button.className = 'book-card';
  const img = document.createElement('img');
  img.alt = '';
  img.src = coverUrl(book.cover_edition_key);
  img.onerror = () => { const p=document.createElement('div');p.className='cover-placeholder';p.textContent='📖';img.replaceWith(p); };
  const meta = document.createElement('div');
  const title = document.createElement('div'); title.className='card-title'; title.textContent=book.title || 'Без названия';
  const author = document.createElement('div'); author.className='card-author'; author.textContent=(book.author_name||['Автор неизвестен']).slice(0,2).join(', ');
  const year = document.createElement('div'); year.className='card-year'; year.textContent=book.first_publish_year ? `Первое издание: ${book.first_publish_year}` : '';
  meta.append(title,author,year); button.append(img,meta);
  button.addEventListener('click',()=>openBook(book));
  return button;
}
async function openBook(book) {
  detailEl.classList.remove('hidden');
  document.getElementById('detailTitle').textContent=book.title || 'Без названия';
  document.getElementById('detailAuthor').textContent=(book.author_name||['Автор неизвестен']).join(', ');
  document.getElementById('detailDescription').textContent='Загружаем описание книги…';
  const cover=document.getElementById('detailCover'); cover.innerHTML='';
  if(book.cover_edition_key){const im=document.createElement('img');im.alt='Обложка книги';im.src=coverUrl(book.cover_edition_key);im.onerror=()=>{cover.textContent='📖'};cover.append(im)}else cover.textContent='📖';
  let description = '';
  if(book.key) {
    try {
      const response=await fetch(`https://openlibrary.org${book.key}.json`);
      if(response.ok){const data=await response.json();description=cleanDescription(data.description);}
    } catch(e) {}
  }
  if(!description) description = book.first_sentence ? cleanDescription(book.first_sentence) : '';
  if(!description) description='В открытом каталоге пока нет подробного описания этой книги. Попробуй выбрать другое издание или книгу.';
  description=shortText(description);
  document.getElementById('detailDescription').textContent=description;
  currentText = `${book.title}. Автор: ${(book.author_name||[]).join(', ')}. Краткое описание: ${description}`;
  document.getElementById('audioHint').textContent='Это описание из открытого книжного каталога, а не полный пересказ произведения.';
  detailEl.scrollIntoView({behavior:'smooth',block:'start'});
}
form.addEventListener('submit',async e=>{
  e.preventDefault();
  const title=titleInput.value.trim(), author=authorInput.value.trim();
  if(!title)return;
  searchButton.disabled=true; searchButton.querySelector('span').textContent='Ищем…';
  resultsEl.innerHTML=''; detailEl.classList.add('hidden');
  showStatus('Ищем книги в каталоге…'); countEl.textContent='ПОИСК';
  try {
    const params=new URLSearchParams({title,limit:'12'});
    if(author)params.set('author',author);
    const response=await fetch(`https://openlibrary.org/search.json?${params}`);
    if(!response.ok)throw new Error('Сервис поиска временно недоступен.');
    const data=await response.json();
    const docs=data.docs||[];
    countEl.textContent=`НАЙДЕНО: ${docs.length}`;
    if(!docs.length){showStatus('Ничего не найдено. Проверь название или попробуй убрать имя автора.');return;}
    statusEl.style.display='none';
    docs.forEach(book=>resultsEl.append(makeCard(book)));
  } catch(err){showStatus('Не получилось выполнить поиск. Проверь подключение к интернету и попробуй ещё раз.');countEl.textContent='ОШИБКА';}
  finally{searchButton.disabled=false;searchButton.querySelector('span').textContent='Найти книгу';}
});
const listen=document.getElementById('listenButton'), pause=document.getElementById('pauseButton'), stop=document.getElementById('stopButton');
function supported(){return 'speechSynthesis' in window;}
listen.addEventListener('click',()=>{
  if(!currentText)return;
  if(!supported()){document.getElementById('audioHint').textContent='Озвучивание не поддерживается этим браузером.';return;}
  speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(currentText);
  utterance.lang='ru-RU'; utterance.rate=0.95;
  utterance.onstart=()=>{pause.disabled=false;stop.disabled=false;listen.textContent='↻ Начать сначала';};
  utterance.onend=()=>{pause.disabled=true;stop.disabled=true;pause.textContent='Ⅱ Пауза';};
  utterance.onerror=()=>{pause.disabled=true;stop.disabled=true;};
  speechSynthesis.speak(utterance);
});
pause.addEventListener('click',()=>{
  if(!supported())return;
  if(speechSynthesis.paused){speechSynthesis.resume();pause.textContent='Ⅱ Пауза';}
  else if(speechSynthesis.speaking){speechSynthesis.pause();pause.textContent='▶ Продолжить';}
});
stop.addEventListener('click',()=>{if(supported())speechSynthesis.cancel();pause.disabled=true;stop.disabled=true;pause.textContent='Ⅱ Пауза';});

// Local-only demo profile for Part 1. Not secure production authentication.
const accountForm = document.getElementById('accountForm');
const accountName = document.getElementById('accountName');
const accountEmail = document.getElementById('accountEmail');
const accountPassword = document.getElementById('accountPassword');
const accountPanel = document.getElementById('accountPanel');
const accountHeading = document.getElementById('accountHeading');
const accountMessage = document.getElementById('accountMessage');
const logoutButton = document.getElementById('logoutButton');
let activeAccount = null;

function renderAccount() {
  if (activeAccount) {
    accountPanel.classList.add('signed-in');
    accountHeading.textContent = `Привет, ${activeAccount.name}!`;
    accountMessage.textContent = `Профиль ${activeAccount.email} открыт на этом устройстве.`;
    accountForm.classList.add('hidden');
    logoutButton.classList.remove('hidden');
  } else {
    accountPanel.classList.remove('signed-in');
    accountHeading.textContent = 'Создай свой книжный профиль';
    accountMessage.textContent = 'Сохраняй любимые книги на этом устройстве. Это демо-вход для первой версии.';
    accountForm.classList.remove('hidden');
    logoutButton.classList.add('hidden');
  }
}
function getLocalAccounts() {
  try { return JSON.parse(localStorage.getItem('lpv_demo_accounts') || '{}'); }
  catch(e) { return {}; }
}
document.getElementById('registerButton').addEventListener('click', (e) => {
  e.preventDefault();
  const name = accountName.value.trim();
  const email = accountEmail.value.trim().toLowerCase();
  const password = accountPassword.value;
  if (!name || !email || password.length < 6) {
    accountMessage.textContent = 'Заполни все поля. Пароль должен быть не короче 6 символов.';
    return;
  }
  const accounts = getLocalAccounts();
  if (accounts[email]) {
    accountMessage.textContent = 'Такой профиль уже есть на этом устройстве. Нажми «Войти».';
    return;
  }
  accounts[email] = {name, password};
  localStorage.setItem('lpv_demo_accounts', JSON.stringify(accounts));
  activeAccount = {name, email};
  accountPassword.value = '';
  renderAccount();
});
document.getElementById('loginButton').addEventListener('click', () => {
  const email = accountEmail.value.trim().toLowerCase();
  const password = accountPassword.value;
  const account = getLocalAccounts()[email];
  if (!account || account.password !== password) {
    accountMessage.textContent = 'Не удалось войти: проверь почту и пароль на этом устройстве.';
    return;
  }
  activeAccount = {name:account.name, email};
  accountPassword.value = '';
  renderAccount();
});
logoutButton.addEventListener('click', () => { activeAccount = null; renderAccount(); });
renderAccount();
