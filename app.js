const missions = [
  { title: 'Základy agentů', description: 'Rozliš chatbota, agenta a automatizaci. Pochop rozhodování krok za krokem.', accent: '#65f4e3' },
  { title: 'Zadání a instrukce', description: 'Definuj cíl, kontext, omezení a přesný požadovaný výstup.', accent: '#9d88ff' },
  { title: 'Nástroje', description: 'Nauč se, jak agent používá nástroje a kdy vyžaduje potvrzení.', accent: '#f28cff' },
  { title: 'Kontext a paměť', description: 'Rozliš instrukce, kontext úkolu a dlouhodobou paměť.', accent: '#70aaff' },
  { title: 'Plánování', description: 'Rozděl cíl na kroky, kontrolní body a bezpečné předání práce.', accent: '#ffb66d' },
  { title: 'Testování', description: 'Ověř výstup, zachyť chyby a iterativně zlepšuj zadání.', accent: '#65f4e3' },
  { title: 'Bezpečnost', description: 'Rozpoznej citlivé akce, nejistotu a potřebu lidského dohled.', accent: '#ff7e9d' },
  { title: 'Mini-projekt', description: 'Spoj naučené do užitečného workflow a otestuj ho v praxi.', accent: '#9d88ff' }
];

const storageKey = 'agent-academy-progress-v1';
let progress = JSON.parse(localStorage.getItem(storageKey) || '{}');
let currentId = null;
let currentFilter = 'all';

missions.forEach((mission, index) => {
  if (!progress[index]) progress[index] = { status: 'todo', note: '', updated: null };
});

const grid = document.getElementById('missionGrid');
const dialog = document.getElementById('missionDialog');

function statusLabel(status) {
  return { todo: 'NEZAČATO', active: 'ROZPRACOVÁNO', done: 'HOTOVO' }[status];
}

function save() {
  localStorage.setItem(storageKey, JSON.stringify(progress));
  render();
}

function render() {
  const values = Object.values(progress);
  const completed = values.filter(item => item.status === 'done').length;
  const active = values.filter(item => item.status === 'active').length;
  const percent = Math.round(completed / missions.length * 100);

  document.getElementById('completedCount').textContent = `${completed} / ${missions.length}`;
  document.getElementById('activeCount').textContent = active;
  document.getElementById('progressPercent').textContent = `${percent}%`;
  document.getElementById('progressOrb').style.setProperty('--progress', percent);
  document.getElementById('streakCount').textContent = `${getStreak()} dní`;

  const visible = missions.map((mission, index) => ({ mission, index })).filter(({ index }) => {
    return currentFilter === 'all' || progress[index].status === currentFilter;
  });

  grid.innerHTML = visible.map(({ mission, index }) => {
    const item = progress[index];
    return `<article class="mission-card ${item.status}" style="--accent:${mission.accent}" data-index="${index}" tabindex="0" role="button" aria-label="Otevřít ${mission.title}">
      <div class="card-top">
        <span class="node">NODE_${String(index + 1).padStart(2, '0')}</span>
        <span class="status-badge ${item.status}">${statusLabel(item.status)}</span>
      </div>
      <h3>${mission.title}</h3>
      <p>${item.note ? escapeHtml(item.note) : mission.description}</p>
      <div class="card-progress"><i></i></div>
    </article>`;
  }).join('') || '<p class="subtitle">V tomto filtru zatím žádná mise není.</p>';

  grid.querySelectorAll('.mission-card').forEach(card => {
    const open = () => openMission(Number(card.dataset.index));
    card.addEventListener('click', open);
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') open();
    });
  });
}

function getStreak() {
  const dates = Object.values(progress)
    .map(item => item.updated)
    .filter(Boolean)
    .map(value => new Date(value).toISOString().slice(0, 10));
  if (!dates.length) return 0;

  const unique = [...new Set(dates)].sort().reverse();
  const cursor = new Date(`${unique[0]}T12:00:00`);
  let streak = 0;
  while (unique.includes(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function openMission(index) {
  currentId = index;
  const mission = missions[index];
  document.getElementById('dialogIndex').textContent = `NODE_${String(index + 1).padStart(2, '0')}`;
  document.getElementById('dialogTitle').textContent = mission.title;
  document.getElementById('dialogDescription').textContent = mission.description;
  document.getElementById('dialogStatus').value = progress[index].status;
  document.getElementById('dialogNote').value = progress[index].note;
  dialog.showModal();
}

function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = value;
  return element.innerHTML;
}

document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    currentFilter = button.dataset.filter;
    render();
  });
});

document.getElementById('saveButton').addEventListener('click', () => {
  if (currentId === null) return;
  progress[currentId] = {
    status: document.getElementById('dialogStatus').value,
    note: document.getElementById('dialogNote').value.trim(),
    updated: new Date().toISOString()
  };
  save();
  dialog.close();
});

document.getElementById('resetButton').addEventListener('click', () => {
  if (!confirm('Resetovat celý pokrok?')) return;
  progress = {};
  missions.forEach((_, index) => progress[index] = { status: 'todo', note: '', updated: null });
  save();
});

render();
