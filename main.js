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

// ── Security Allow-Lists & Rate Limiting ──────────────────────────────
const ALLOWED_PRIORITIES = new Set(['low', 'medium', 'high']);
const ALLOWED_STATUSES   = new Set(['open', 'in-progress', 'resolved']);
const ALLOWED_CATEGORIES = new Set(['hardware', 'software', 'network', 'access', 'other']);
const ALLOWED_ASSIGNEES  = new Set(Object.keys(ASSIGNEES));
const CREATE_COOLDOWN_MS = 1500;
let lastCreateAt = 0;

function cleanText(val, maxLen) {
  return String(val ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeTicket(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const idNum = parseTicketId(raw.id);
  const title = cleanText(raw.title, 120);
  const desc  = cleanText(raw.desc, 500);
  if (!idNum || !title || !desc) return null;

  return {
    id:        '#' + idNum,
    title,
    desc,
    requester: cleanText(raw.requester, 60) || 'guest',
    category:  ALLOWED_CATEGORIES.has(raw.category) ? raw.category : 'other',
    priority:  ALLOWED_PRIORITIES.has(raw.priority) ? raw.priority : 'medium',
    status:    ALLOWED_STATUSES.has(raw.status)     ? raw.status   : 'open',
    assigned:  ALLOWED_ASSIGNEES.has(raw.assigned)  ? raw.assigned : 'LT',
  };
}

// ── Persistence ───────────────────────────────────────────────────────
function loadTickets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(sanitizeTicket).filter(Boolean);
      }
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

function toggleSortMenu(e) {
  e.stopPropagation();
  const dd = document.getElementById('sortDropdown');
  const trigger = document.getElementById('sortTrigger');
  const isOpen = dd.classList.toggle('open');
  trigger.setAttribute('aria-expanded', String(isOpen));
}

function closeSortMenu() {
  const dd = document.getElementById('sortDropdown');
  const trigger = document.getElementById('sortTrigger');
  if (!dd || !trigger) return;
  dd.classList.remove('open');
  trigger.setAttribute('aria-expanded', 'false');
}

function selectSortOption(value, label) {
  document.getElementById('sortLabel').textContent = label;
  document.querySelectorAll('#sortMenu .custom-option').forEach(opt => {
    const active = opt.dataset.value === value;
    opt.classList.toggle('active', active);
    opt.setAttribute('aria-selected', String(active));
  });
  closeSortMenu();
  applySort(value);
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
  document.querySelectorAll('#ticketForm select').forEach(syncCustomSelect);
}

function createTicket(e) {
  e.preventDefault();
  const now = Date.now();
  if (now - lastCreateAt < CREATE_COOLDOWN_MS) {
    showToast('Please wait a moment before creating another ticket');
    return;
  }

  const form = e.target;
  const candidate = sanitizeTicket({
    id:        '#' + nextId,
    title:     form.title.value,
    desc:      form.description.value,
    requester: form.requester.value || 'guest',
    category:  form.category.value,
    priority:  form.priority.value,
    status:    'open',
    assigned:  form.assignee.value,
  });

  if (!candidate) {
    showToast('Please enter a valid title and description');
    return;
  }

  nextId++;
  lastCreateAt = now;
  tickets.unshift(candidate);
  saveTickets();
  updateStats();
  applyAll();
  closeModal();
  showToast(`Ticket ${candidate.id} created`);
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

  syncCustomSelect(document.getElementById('detailStatus'));
  syncCustomSelect(document.getElementById('detailPriority'));
  syncCustomSelect(document.getElementById('detailAssignee'));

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

  const nextStatus   = document.getElementById('detailStatus').value;
  const nextPriority = document.getElementById('detailPriority').value;
  const nextAssignee = document.getElementById('detailAssignee').value;

  ticket.status   = ALLOWED_STATUSES.has(nextStatus)     ? nextStatus   : ticket.status;
  ticket.priority = ALLOWED_PRIORITIES.has(nextPriority) ? nextPriority : ticket.priority;
  ticket.assigned = ALLOWED_ASSIGNEES.has(nextAssignee)  ? nextAssignee : ticket.assigned;

  saveTickets();
  updateStats();
  applyAll();
  closeDetailModal();
  showToast(`Updated ticket ${ticket.id}`);
}

function deleteCurrentTicket() {
  const id = document.getElementById('detailTicketId').value;
  const ticket = tickets.find(t => t.id === id);
  if (!ticket) return;

  document.getElementById('confirmTicketLabel').textContent = `${ticket.id} (${ticket.title})`;
  document.getElementById('confirmDeleteModal').classList.add('active');
}

function closeConfirmDeleteModal() {
  document.getElementById('confirmDeleteModal').classList.remove('active');
}

function confirmDeleteTicket() {
  const id = document.getElementById('detailTicketId').value;
  const idx = tickets.findIndex(t => t.id === id);
  if (idx === -1) {
    closeConfirmDeleteModal();
    return;
  }

  tickets.splice(idx, 1);
  saveTickets();
  updateStats();
  applyAll();
  closeConfirmDeleteModal();
  closeDetailModal();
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
document.getElementById('confirmDeleteModal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeConfirmDeleteModal();
});
document.addEventListener('click', e => {
  const dd = document.getElementById('sortDropdown');
  if (dd && !dd.contains(e.target)) closeSortMenu();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const confirmModal = document.getElementById('confirmDeleteModal');
    if (confirmModal && confirmModal.classList.contains('active')) {
      closeConfirmDeleteModal();
      return;
    }
    closeSortMenu();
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

// ── Magnetic Proximity Logo ───────────────────────────────────────────
function initMagneticLogo() {
  const wrap = document.querySelector('.brand-sticker');
  const logo = document.querySelector('.sticker-logo');
  if (!wrap || !logo) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const RADIUS = 240; // px distance where the logo starts reacting
  const MAX_PULL_X = 12;
  const MAX_PULL_Y = 8;
  const MAX_ROTATE = 7;

  let targetX = 0, targetY = 0, targetR = 0, targetS = 1;
  let curX = 0, curY = 0, curR = 0, curS = 1;
  let rafId = null;

  function tick() {
    curX += (targetX - curX) * 0.14;
    curY += (targetY - curY) * 0.14;
    curR += (targetR - curR) * 0.14;
    curS += (targetS - curS) * 0.14;

    logo.style.transform =
      `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) ` +
      `rotate(${curR.toFixed(2)}deg) scale(${curS.toFixed(3)})`;

    const stillMoving =
      Math.abs(targetX - curX) > 0.05 ||
      Math.abs(targetY - curY) > 0.05 ||
      Math.abs(targetR - curR) > 0.05 ||
      Math.abs(targetS - curS) > 0.002;

    if (stillMoving) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (rafId === null) rafId = requestAnimationFrame(tick);
  }

  function reset() {
    targetX = 0;
    targetY = 0;
    targetR = 0;
    targetS = 1;
    wrap.classList.remove('is-near');
    startLoop();
  }

  document.addEventListener('mousemove', e => {
    const rect = wrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist < RADIUS) {
      const strength = 1 - dist / RADIUS;
      const eased = strength * strength;
      targetX = (dx / RADIUS) * MAX_PULL_X * (0.6 + eased);
      targetY = (dy / RADIUS) * MAX_PULL_Y * (0.6 + eased);
      targetR = (dx / RADIUS) * MAX_ROTATE * (0.5 + eased);
      targetS = 1 + eased * 0.08;
      wrap.classList.add('is-near');
      startLoop();
    } else if (wrap.classList.contains('is-near')) {
      reset();
    }
  }, { passive: true });

  document.addEventListener('mouseleave', reset);
  window.addEventListener('blur', reset);
}

// ── Reusable Modern Custom Selects (Modals) ───────────────────────────
const DOT_VALUES = new Set(['open', 'in-progress', 'resolved', 'high', 'medium', 'low']);

function initCustomSelects() {
  document.querySelectorAll('.select-wrap select').forEach(select => {
    if (select.dataset.enhanced === 'true') return;
    select.dataset.enhanced = 'true';

    const wrap = select.closest('.select-wrap');
    const oldChevron = wrap.querySelector('i');
    if (oldChevron) oldChevron.remove();

    select.classList.add('select-native-hidden');
    select.setAttribute('tabindex', '-1');
    select.setAttribute('aria-hidden', 'true');

    const container = document.createElement('div');
    container.className = 'custom-select full';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'custom-select-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const triggerText = document.createElement('span');
    triggerText.className = 'trigger-text';

    const chevron = document.createElement('i');
    chevron.className = 'fas fa-chevron-down sort-chevron';
    chevron.setAttribute('aria-hidden', 'true');

    trigger.appendChild(triggerText);
    trigger.appendChild(chevron);

    const menu = document.createElement('div');
    menu.className = 'custom-select-menu';
    menu.setAttribute('role', 'listbox');

    Array.from(select.options).forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'custom-option';
      btn.setAttribute('role', 'option');
      btn.dataset.value = opt.value;

      if (DOT_VALUES.has(opt.value)) {
        const dot = document.createElement('span');
        dot.className = `opt-dot dot-${opt.value}`;
        dot.setAttribute('aria-hidden', 'true');
        btn.appendChild(dot);
      }

      const labelSpan = document.createElement('span');
      labelSpan.textContent = opt.textContent;
      btn.appendChild(labelSpan);

      const check = document.createElement('i');
      check.className = 'fas fa-check opt-check';
      check.setAttribute('aria-hidden', 'true');
      btn.appendChild(check);

      btn.addEventListener('click', e => {
        e.stopPropagation();
        select.value = opt.value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        syncCustomSelect(select);
        closeAllCustomSelects();
      });

      menu.appendChild(btn);
    });

    trigger.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = !container.classList.contains('open');
      closeAllCustomSelects();
      if (willOpen) {
        container.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });

    container.appendChild(trigger);
    container.appendChild(menu);
    wrap.appendChild(container);
    select._customContainer = container;
    syncCustomSelect(select);
  });
}

function syncCustomSelect(select) {
  if (!select || !select._customContainer) return;
  const container = select._customContainer;
  const triggerText = container.querySelector('.trigger-text');
  const selectedOpt = select.options[select.selectedIndex] || select.options[0];
  if (!selectedOpt) return;

  triggerText.innerHTML = '';
  if (DOT_VALUES.has(selectedOpt.value)) {
    const dot = document.createElement('span');
    dot.className = `opt-dot dot-${selectedOpt.value}`;
    dot.setAttribute('aria-hidden', 'true');
    triggerText.appendChild(dot);
  }
  const span = document.createElement('span');
  span.textContent = selectedOpt.textContent;
  triggerText.appendChild(span);

  container.querySelectorAll('.custom-option').forEach(btn => {
    const isActive = btn.dataset.value === selectedOpt.value;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
}

function closeAllCustomSelects() {
  document.querySelectorAll('.custom-select.open').forEach(el => {
    el.classList.remove('open');
    const trig = el.querySelector('.custom-select-trigger');
    if (trig) trig.setAttribute('aria-expanded', 'false');
  });
}

document.addEventListener('click', () => closeAllCustomSelects());

// ── Basic Source-View / DevTools Deterrent ────────────────────────────
function initViewProtection() {
  document.addEventListener('contextmenu', e => e.preventDefault());

  document.addEventListener('keydown', e => {
    const key = e.key.toLowerCase();
    const blocked =
      e.key === 'F12' ||
      (e.ctrlKey && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
      (e.ctrlKey && (key === 'u' || key === 's'));

    if (blocked) {
      e.preventDefault();
      e.stopPropagation();
    }
  });
}

// ── Init ──────────────────────────────────────────────────────────────
initTheme();
initCustomSelects();
initMagneticLogo();
initViewProtection();
updateStats();
applyFilter('all');
