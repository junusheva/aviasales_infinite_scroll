const $ = (selector) => document.querySelector(selector);
const toast = (message) => {
  const node = $('#toast'); node.textContent = message; node.classList.add('show');
  clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => node.classList.remove('show'), 2200);
};

document.querySelectorAll('.tab').forEach((tab) => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach((item) => item.classList.remove('active'));
  tab.classList.add('active');
  if (tab.dataset.tab !== 'flights') toast(`${tab.innerText.trim()} — раздел скоро откроется`);
}));

$('#swap').addEventListener('click', () => {
  const from = $('#from'), to = $('#to'); [from.value, to.value] = [to.value, from.value];
});

document.querySelectorAll('[data-date]').forEach((button) => button.addEventListener('click', () => {
  $('#modalTitle').textContent = button.dataset.date === 'departure' ? 'Когда летим?' : 'Когда обратно?';
  $('#modal').dataset.target = button.dataset.date; $('#modal').showModal();
}));

document.querySelectorAll('.calendar button').forEach((day) => day.addEventListener('click', () => {
  const target = document.querySelector(`[data-date="${$('#modal').dataset.target}"] span`);
  target.textContent = `${day.textContent} июля`; target.style.color = '#172238'; $('#modal').close();
}));
$('.close').addEventListener('click', () => $('#modal').close());

let passengers = 1;
$('#passengers').addEventListener('click', () => {
  passengers = passengers === 4 ? 1 : passengers + 1;
  $('#passengerCount').textContent = `${passengers} ${passengers === 1 ? 'пассажир' : 'пассажира'}`;
});

$('#flightForm').addEventListener('submit', (event) => {
  event.preventDefault();
  if (!$('#from').value.trim() || !$('#to').value.trim()) { toast('Укажите, куда хотите полететь'); $('#to').focus(); return; }
  toast(`Ищем билеты: ${$('#from').value} → ${$('#to').value}`);
});

$('.hint button').addEventListener('click', (event) => event.currentTarget.parentElement.remove());
$('#currency').addEventListener('click', () => toast('Валюта: российский рубль'));

const destinations = [
  ['Токио', 'TYO'], ['Стамбул', 'IST'], ['Бангкок', 'BKK'], ['Сеул', 'ICN'],
  ['Тбилиси', 'TBS'], ['Дубай', 'DXB'], ['Рим', 'FCO'], ['Баку', 'GYD'],
  ['Пхукет', 'HKT'], ['Белград', 'BEG'], ['Мале', 'MLE'], ['Ташкент', 'TAS']
];
const hubs = ['IST', 'DXB', 'DOH', 'ICN', 'TAS', 'AUH'];
const airlines = [['KC', '#178bdb'], ['TK', '#e43f4e'], ['FZ', '#f4a922'], ['HY', '#2f78cc'], ['QR', '#742648']];
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const pad = (number) => String(number).padStart(2, '0');
const randomTime = () => `${pad(Math.floor(Math.random() * 24))}:${pick(['00', '05', '10', '15', '20', '30', '40', '45', '50', '55'])}`;
const formatPrice = (amount) => `${amount.toLocaleString('ru-RU')} ₸`;

function createTicket() {
  const [city, code] = pick(destinations);
  const [airline, color] = pick(airlines);
  const direct = Math.random() > .58;
  const hours = direct ? Math.floor(Math.random() * 7) + 3 : Math.floor(Math.random() * 18) + 10;
  const minutes = pick([0, 15, 25, 35, 45, 50]);
  const day = Math.floor(Math.random() * 23) + 8;
  const nextDay = hours > 14;
  const card = document.createElement('article');
  card.className = 'ticket-card';
  card.innerHTML = `
    <div class="ticket-top">
      <div><div class="ticket-price">${formatPrice(Math.floor(Math.random() * 170 + 45) * 1000)}</div>
        <div class="ticket-tags"><span>Багаж ${pick([20, 23, 25])} кг</span><span>Ручная кладь ${pick([7, 8, 10])} кг</span></div>
      </div>
      <div class="ticket-actions"><button class="feature" type="button" aria-label="Особое предложение">${direct ? '⚡ Прямой' : '◷ Выгодный'}</button><button class="save-ticket" type="button" aria-label="Добавить в избранное">♡</button><button class="share-ticket" type="button" aria-label="Поделиться">⇧</button></div>
    </div>
    <div class="ticket-route">
      <div class="airport-side"><span class="airline-logo" style="background:${color}">${airline}</span><strong class="ticket-time">${randomTime()}</strong><span class="airport-city">Алматы</span><span class="airport-date">${day} июл, ${pick(['ср','чт','пт','сб','вс'])}</span></div>
      <div class="route-line"><div class="route-info">${hours} ч ${minutes ? `${minutes} мин` : ''} в пути, ${direct ? 'без пересадок' : '1 пересадка'}</div><div class="route-track"><span></span></div><div class="route-codes"><b>ALA</b>${direct ? '' : `<b>${pick(hubs)}</b>`}<b>${code}</b></div></div>
      <div class="airport-side"><strong class="ticket-time">${randomTime()}</strong><span class="airport-city">${city}</span><span class="airport-date">${day + (nextDay ? 1 : 0)} июл, ${pick(['чт','пт','сб','вс','пн'])}</span></div>
    </div>`;
  return card;
}

const ticketList = $('#ticketList');
function appendTickets(amount = 4) {
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < amount; index += 1) fragment.append(createTicket());
  ticketList.append(fragment);
}
appendTickets(5);

let feedBusy = false;
const feedObserver = new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting || feedBusy) return;
  feedBusy = true;
  window.setTimeout(() => { appendTickets(4); feedBusy = false; }, 450);
}, { rootMargin: '500px 0px' });
feedObserver.observe($('#feedSentinel'));

ticketList.addEventListener('click', (event) => {
  const save = event.target.closest('.save-ticket');
  const share = event.target.closest('.share-ticket');
  if (save) { save.classList.toggle('saved'); save.textContent = save.classList.contains('saved') ? '♥' : '♡'; toast(save.classList.contains('saved') ? 'Билет сохранён' : 'Удалено из избранного'); }
  if (share) toast('Ссылка на билет скопирована');
});
