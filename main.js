/* IT Ticket System — main.js */
'use strict';

const STORAGE_KEY = 'it_ticket_system_data_v1';
const THEME_KEY   = 'it_ticket_system_theme_v1';

// ── Seed Data ─────────────────────────────────────────────────────────
const ASSIGNEES = {
  LT: 'Lyshan T.',
  MT: 'Mike T.',
  AJ: 'Alex J.',
};

const SEED_TICKETS = [
  { id: '#2045', title: 'VPN Connection Failed',     desc: 'Cannot connect to company VPN from home office', requester: 'john.doe',    category: 'network',  priority: 'high',   status: 'open',        assigned: 'LT' },
  { id: '#2044', title: 'Printer Not Responding',    desc: 'HP LaserJet 4050 showing offline status',        requester: 'sarah.smith', category: 'hardware', priority: 'medium', status: 'in-progress', assigned: 'MT' },
  { id: '#2043', title: 'Email Sync Issues',         desc: 'Outlook not syncing with Exchange server',       requester: 'mike.jones',  category: 'software', priority: 'medium', status: 'open',        assigned: 'LT' },
  { id: '#2042', title: 'Software Installation',     desc: 'Need Adobe Creative Suite installed',            requester: 'emma.wilson', category: 'software', priority: 'low',    status: 'in-progress', assigned: 'AJ' },
  { id: '#2041', title: 'Laptop Screen Flickering',  desc: 'Dell Latitude screen flickers intermittently',   requester: 'david.brown', category: 'hardware', priority: 'high',   status: 'open',        assigned: 'LT' },
  { id: '#2040', title: 'Password Reset',            desc: 'Forgot Windows domain password',                 requester: 'lisa.davis',  category: 'access',   priority: 'low',    status: 'resolved',    assigned: 'MT' },
  { id: '#2039', title: 'Network Drive Access',      desc: 'Cannot access shared network drive S:',          requester: 'tom.miller',  category: 'network',  priority: 'medium', status: 'in-progress', assigned: 'AJ' },
  { id: '#2038', title: 'Slow Computer Performance', desc: 'System running very slow, needs optimization',   requester: 'amy.taylor',  category: 'hardware', priority: 'low',    status: 'open',        assigned: 'MT' },
];

let tickets = loadTickets();
let nextId  = Math.max(2045, ...tickets.map(t => parseTicketId(t.id))) + 1;

let activeFilter = 'all';
let activeSort   = 'id-desc';
let searchQuery  = '';

// ── Persistence ───────────────────────────────────────────────────────
function loadTickets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (_) {
    // Ignore storage access errors
  }
  return SEED_TICKETS.map(t => ({ ...t }));
}

function saveTickets() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  } catch (_) {
    // Ignore storage access errors
  }
}

// ── Theme ─────────────────────────────────────────────────────────────
function initTheme() {
  let theme = 'light';
  try {
    theme = localStorage.getItem(THEME_KEY) || 'light';
  } catch (_) {}
  applyTheme(theme);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = document.getElementById('themeIcon');
  const btn  = document.getElementById('themeToggle');
  if (icon) {
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
  if (btn) {
    btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    btn.setAttribute('title', theme === 'dark' ? 'Light mode' : 'Dark mode');
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (_) {}
}

// ── Rendering ─────────────────────────────────────────────────────────
function renderTickets(list) {
  const container = document.getElementById('ticketContainer');
  const summary   = document.getElementById('resultsSummary');

  if (!list.length) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-inbox" aria-hidden="true"></i>
        <p>No matching tickets found</p>
        <span>Try clearing your search or switching to a different filter.</span>
      </div>
    `;
    summary.textContent = 'Showing 0 of ' + tickets.length + ' tickets';
    return;
  }

  container.innerHTML = list.map(t => `
    <div
      class="ticket-item"
      role="row"
      tabindex="0"
      onclick="openDetailModal('${escHtml(t.id)}')"
      onkeydown="handleRowKey(event, '${escHtml(t.id)}')"
      aria-label="Open ticket ${escHtml(t.id)}: ${escHtml(t.title)}"
    >
      <div class="ticket-id" role="cell">${escHtml(t.id)}</div>
      <div class="ticket-main" role="cell">
        <div class="ticket-title-row">
          <span class="ticket-title">${escHtml(t.title)}</span>
          ${t.category ? `<span class="category-tag">${escHtml(t.category)}</span>` : ''}
        </div>
        <div class="ticket-desc">${escHtml(t.desc)}</div>
      </div>
      <div class="requester-cell" role="cell">${escHtml(t.requester)}</div>
      <div class="priority-cell" role="cell"><span class="priority ${escHtml(t.priority)}">${escHtml(t.priority)}</span></div>
      <div class="status-cell" role="cell"><span class="status ${escHtml(t.status)}">${escHtml(t.status.replace('-', ' '))}</span></div>
      <div class="assignee" role="cell">
        <div class="avatar av-${escHtml(t.assigned)}">${escHtml(t.assigned)}</div>
        <span>${escHtml(ASSIGNEES[t.assigned] || t.assigned)}</span>
      </div>
    </div>
  `).join('');

  summary.textContent = `Showing ${list.length} of ${tickets.length} ticket${tickets.length === 1 ? '' : 's'}`;
}

function handleRowKey(e, id) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openDetailModal(id);
  }
}

function updateStats() {
  const open     = tickets.filter(t => t.status === 'open').length;
  const progress = tickets.filter(t => t.status === 'in-progress').length;
  const resolved = tickets.filter(t => t.status === 'resolved').length;
  const high     = tickets.filter(t => t.priority === 'high').length;

  document.getElementById('openCount').textContent     = open;
  document.getElementById('progressCount').textContent = progress;
  document.getElementById('resolvedCount').textContent = resolved;
  document.getElementById('highCount').textContent     = high;

  document.getElementById('countAll').textContent      = tickets.length;
  document.getElementById('countOpen').textContent     = open;
  document.getElementById('countProgress').textContent = progress;
  document.getElementById('countResolved').textContent = resolved;
  document.getElementById('countHigh').textContent     = high;
}

// ── Filter / Search / Sort ────────────────────────────────────────────
function applyFilter(filter) {
  activeFilter = filter;

  document.querySelectorAll('.filter-tab').forEach(tab => {
    const isActive = tab.dataset.filter === filter;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-pressed', String(isActive));
  });

  document.querySelectorAll('.stat-card').forEach(card => {
    card.classList.toggle('active', card.dataset.statFilter === filter);
  });

  applyAll();
}

function applySort(sort) {
  activeSort = sort;
  applyAll();
}

function applySearch(value) {
  searchQuery = String(value || '').trim().toLowerCase();
  applyAll();
}

function applyAll() {
  let list = [...tickets];

  if (activeFilter !== 'all') {
    list = list.filter(t => t.status === activeFilter || t.priority === activeFilter);
  }

  if (searchQuery) {
    list = list.filter(t => {
      const assigneeName = (ASSIGNEES[t.assigned] || t.assigned).toLowerCase();
      return (
        t.id.toLowerCase().includes(searchQuery) ||
        t.title.toLowerCase().includes(searchQuery) ||
        t.desc.toLowerCase().includes(searchQuery) ||
        t.requester.toLowerCase().includes(searchQuery) ||
        (t.category || '').toLowerCase().includes(searchQuery) ||
        assigneeName.includes(searchQuery)
      );
    });
  }

  if (activeSort === 'id-asc') {
    list.sort((a, b) => parseTicketId(a.id) - parseTicketId(b.id));
  } else if (activeSort === 'id-desc') {
    list.sort((a, b) => parseTicketId(b.id) - parseTicketId(a.id));
  } else if (activeSort === 'priority') {
    const order = { high: 0, medium: 1, low: 2 };
    list.sort((a, b) => {
      const diff = (order[a.priority] ?? 3) - (order[b.priority] ?? 3);
      return diff !== 0 ? diff : parseTicketId(b.id) - parseTicketId(a.id);
    });
  }

  renderTickets(list);
}

// ── New Ticket Modal ──────────────────────────────────────────────────
function openModal() {
  document.getElementById('newTicketModal').classList.add('active');
  document.getElementById('ticketTitle').focus();
}

function closeModal() {
  document.getElementById('newTicketModal').classList.remove('active');
  document.getElementById('ticketForm').reset();
}

function createTicket(e) {
  e.preventDefault();
  const form = e.target;
  const newTicket = {
    id:        '#' + nextId++,
    title:     form.title.value.trim(),
    desc:      form.description.value.trim(),
    requester: form.requester.value.trim() || 'guest',
    category:  form.category.value,
    priority:  form.priority.value,
    status:    'open',
    assigned:  form.assignee.value,
  };

  tickets.unshift(newTicket);
  saveTickets();
  updateStats();
  applyAll();
  closeModal();
  showToast(`Ticket ${newTicket.id} created`);
}

// ── Detail Modal ──────────────────────────────────────────────────────
function openDetailModal(id) {
  const ticket = tickets.find(t => t.id === id);
  if (!ticket) return;

  document.getElementById('detailTicketId').value    = ticket.id;
  document.getElementById('detailId').textContent    = ticket.id;
  document.getElementById('detailTitle').textContent = ticket.title;
  document.getElementById('detailDesc').textContent  = ticket.desc;
  document.getElementById('detailRequester').textContent = ticket.requester;
  document.getElementById('detailCategory').textContent  = ticket.category || 'other';
  document.getElementById('detailStatus').value      = ticket.status;
  document.getElementById('detailPriority').value    = ticket.priority;
  document.getElementById('detailAssignee').value    = ticket.assigned;

  document.getElementById('detailModal').classList.add('active');
  document.getElementById('detailStatus').focus();
}

function closeDetailModal() {
  document.getElementById('detailModal').classList.remove('active');
}

function saveTicketUpdate(e) {
  e.preventDefault();
  const id = document.getElementById('detailTicketId').value;
  const ticket = tickets.find(t => t.id === id);
  if (!ticket) return;

  ticket.status   = document.getElementById('detailStatus').value;
  ticket.priority = document.getElementById('detailPriority').value;
  ticket.assigned = document.getElementById('detailAssignee').value;

  saveTickets();
  updateStats();
  applyAll();
  closeDetailModal();
  showToast(`Updated ticket ${ticket.id}`);
}

function deleteCurrentTicket() {
  const id = document.getElementById('detailTicketId').value;
  const idx = tickets.findIndex(t => t.id === id);
  if (idx === -1) return;

  tickets.splice(idx, 1);
  saveTickets();
  updateStats();
  applyAll();
  closeDetailModal();
  showToast(`Deleted ticket ${id}`);
}

// ── Toast ─────────────────────────────────────────────────────────────
function showToast(message) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fas fa-check-circle" aria-hidden="true"></i><span>${escHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 2400);
}

// ── Event listeners ───────────────────────────────────────────────────
document.getElementById('newTicketModal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});
document.getElementById('detailModal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeDetailModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal();
    closeDetailModal();
  }
});

// ── Utilities ─────────────────────────────────────────────────────────
function parseTicketId(id) {
  return parseInt(String(id).replace(/[^0-9]/g, ''), 10) || 0;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── Init ──────────────────────────────────────────────────────────────
initTheme();
updateStats();
applyFilter('all');
