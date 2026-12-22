<?php
// ── Security Headers & Session Hardening ──────────────────────────────
header_remove('X-Powered-By');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' data:; base-uri 'self'; form-action 'self'; frame-ancestors 'none';");

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'secure'   => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}
$csrfToken = $_SESSION['csrf_token'];
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="description" content="IT Support Ticket Management System">
  <meta name="robots" content="noindex">
  <meta name="csrf-token" content="<?= htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8') ?>">
  <title>IT Ticket</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%2334d399'/%3E%3Cstop offset='55%25' stop-color='%2322c55e'/%3E%3Cstop offset='100%25' stop-color='%2314b8a6'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='18' fill='url(%23g)'/%3E%3Cg transform='rotate(-5 32 32)'%3E%3Ctext x='31' y='44' text-anchor='middle' font-family='Arial Black,Impact,sans-serif' font-size='32' font-weight='900' font-style='italic' fill='none' stroke='%23111827' stroke-width='11' stroke-linejoin='round'%3EIT%3C/text%3E%3Ctext x='31' y='44' text-anchor='middle' font-family='Arial Black,Impact,sans-serif' font-size='32' font-weight='900' font-style='italic' fill='%23ffffff'%3EIT%3C/text%3E%3C/g%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:ital,wght@0,800;1,800;1,900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <link rel="stylesheet" href="style.css?v=<?= filemtime('style.css') ?>">
</head>
<body>
  <header class="header">
    <div class="header-inner">
      <a href="index.php" class="brand brand-sticker" aria-label="IT Support Tickets Home">
        <svg class="sticker-logo" viewBox="0 0 216 54" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ITTickets">
          <defs>
            <linearGradient id="stickerAccent" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#34d399"/>
              <stop offset="55%" stop-color="#22c55e"/>
              <stop offset="100%" stop-color="#14b8a6"/>
            </linearGradient>
            <linearGradient id="stickerSheen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
              <stop offset="45%" stop-color="#ffffff" stop-opacity="0"/>
              <stop offset="50%" stop-color="#ffffff" stop-opacity="0.6"/>
              <stop offset="55%" stop-color="#ffffff" stop-opacity="0"/>
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
            </linearGradient>
            <clipPath id="stickerClip">
              <text x="108" y="36" text-anchor="middle" font-family="'Poppins', 'Inter', system-ui, sans-serif" font-size="29" font-weight="900" font-style="italic" letter-spacing="-0.8">ITTickets</text>
            </clipPath>
          </defs>
          <g class="sticker-group" transform="rotate(-3.5 108 27)">
            <!-- Outer emerald-mint die-cut sticker halo -->
            <text x="108" y="36" text-anchor="middle"
              font-family="'Poppins', 'Inter', system-ui, sans-serif"
              font-size="29" font-weight="900" font-style="italic" letter-spacing="-0.8"
              fill="none" stroke="url(#stickerAccent)" stroke-width="15"
              stroke-linejoin="round" stroke-linecap="round">ITTickets</text>
            <!-- Crisp dark outline -->
            <text x="108" y="36" text-anchor="middle"
              font-family="'Poppins', 'Inter', system-ui, sans-serif"
              font-size="29" font-weight="900" font-style="italic" letter-spacing="-0.8"
              fill="none" stroke="#111827" stroke-width="9.5"
              stroke-linejoin="round" stroke-linecap="round">ITTickets</text>
            <!-- Bright crisp text fill -->
            <text x="108" y="36" text-anchor="middle"
              font-family="'Poppins', 'Inter', system-ui, sans-serif"
              font-size="29" font-weight="900" font-style="italic" letter-spacing="-0.8"
              fill="#ffffff">IT<tspan fill="#ecfdf5">Tickets</tspan></text>
            <!-- Animated glossy sheen sweep -->
            <rect class="sticker-sheen" x="-80" y="0" width="80" height="54" fill="url(#stickerSheen)" clip-path="url(#stickerClip)"/>
          </g>
        </svg>
      </a>

      <div class="header-actions">
        <button type="button" class="icon-btn" id="themeToggle" onclick="toggleTheme()" aria-label="Toggle dark mode" title="Switch theme">
          <i class="fas fa-moon" id="themeIcon" aria-hidden="true"></i>
        </button>
        <button type="button" class="btn btn-primary" onclick="openModal()">
          <i class="fas fa-plus" aria-hidden="true"></i>
          <span>New Ticket</span>
        </button>
      </div>
    </div>
  </header>

  <main class="container">
    <!-- Stats -->
    <section class="stats-bar" aria-label="Ticket Statistics">
      <button type="button" class="stat-card open" data-stat-filter="open" onclick="applyFilter('open')">
        <div class="stat-top">
          <span class="stat-label">Open</span>
          <span class="stat-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline>
              <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path>
            </svg>
          </span>
        </div>
        <p class="number" id="openCount">0</p>
        <span class="stat-hint">Awaiting action</span>
      </button>

      <button type="button" class="stat-card pending" data-stat-filter="in-progress" onclick="applyFilter('in-progress')">
        <div class="stat-top">
          <span class="stat-label">In Progress</span>
          <span class="stat-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9"></circle>
              <polyline points="12 7 12 12 15.5 14"></polyline>
            </svg>
          </span>
        </div>
        <p class="number" id="progressCount">0</p>
        <span class="stat-hint">Currently handled</span>
      </button>

      <button type="button" class="stat-card resolved" data-stat-filter="resolved" onclick="applyFilter('resolved')">
        <div class="stat-top">
          <span class="stat-label">Resolved</span>
          <span class="stat-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </span>
        </div>
        <p class="number" id="resolvedCount">0</p>
        <span class="stat-hint">Completed tickets</span>
      </button>

      <button type="button" class="stat-card high" data-stat-filter="high" onclick="applyFilter('high')">
        <div class="stat-top">
          <span class="stat-label">High Priority</span>
          <span class="stat-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </span>
        </div>
        <p class="number" id="highCount">0</p>
        <span class="stat-hint">Needs attention</span>
      </button>
    </section>

    <!-- Toolbar -->
    <section class="toolbar" aria-label="Search and filter tickets">
      <div class="filter-tabs" role="tablist" aria-label="Filter tickets">
        <button type="button" class="filter-tab" data-filter="all" onclick="applyFilter('all')" aria-pressed="true">
          All <span class="tab-count" id="countAll">0</span>
        </button>
        <button type="button" class="filter-tab" data-filter="open" onclick="applyFilter('open')" aria-pressed="false">
          Open <span class="tab-count" id="countOpen">0</span>
        </button>
        <button type="button" class="filter-tab" data-filter="in-progress" onclick="applyFilter('in-progress')" aria-pressed="false">
          In Progress <span class="tab-count" id="countProgress">0</span>
        </button>
        <button type="button" class="filter-tab" data-filter="resolved" onclick="applyFilter('resolved')" aria-pressed="false">
          Resolved <span class="tab-count" id="countResolved">0</span>
        </button>
        <button type="button" class="filter-tab" data-filter="high" onclick="applyFilter('high')" aria-pressed="false">
          High Priority <span class="tab-count" id="countHigh">0</span>
        </button>
      </div>

      <div class="toolbar-controls">
        <div class="search-box">
          <i class="fas fa-search" aria-hidden="true"></i>
          <input
            type="search"
            id="searchInput"
            placeholder="Search tickets..."
            aria-label="Search tickets"
            oninput="applySearch(this.value)"
          >
        </div>

        <div class="custom-select" id="sortDropdown">
          <button
            type="button"
            class="custom-select-trigger"
            id="sortTrigger"
            aria-haspopup="listbox"
            aria-expanded="false"
            aria-label="Sort tickets"
            onclick="toggleSortMenu(event)"
          >
            <i class="fas fa-arrow-down-wide-short sort-lead-icon" aria-hidden="true"></i>
            <span id="sortLabel">Newest First</span>
            <i class="fas fa-chevron-down sort-chevron" aria-hidden="true"></i>
          </button>
          <div class="custom-select-menu" id="sortMenu" role="listbox" aria-label="Sort options">
            <button type="button" class="custom-option active" role="option" aria-selected="true" data-value="id-desc" onclick="selectSortOption('id-desc', 'Newest First')">
              <i class="fas fa-clock opt-icon" aria-hidden="true"></i>
              <span>Newest First</span>
              <i class="fas fa-check opt-check" aria-hidden="true"></i>
            </button>
            <button type="button" class="custom-option" role="option" aria-selected="false" data-value="id-asc" onclick="selectSortOption('id-asc', 'Oldest First')">
              <i class="fas fa-history opt-icon" aria-hidden="true"></i>
              <span>Oldest First</span>
              <i class="fas fa-check opt-check" aria-hidden="true"></i>
            </button>
            <button type="button" class="custom-option" role="option" aria-selected="false" data-value="priority" onclick="selectSortOption('priority', 'By Priority')">
              <i class="fas fa-flag opt-icon" aria-hidden="true"></i>
              <span>By Priority</span>
              <i class="fas fa-check opt-check" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Ticket table -->
    <section class="ticket-list" role="table" aria-label="Tickets">
      <div class="ticket-header" role="row">
        <div role="columnheader">ID</div>
        <div role="columnheader">Issue</div>
        <div role="columnheader">Requester</div>
        <div role="columnheader">Priority</div>
        <div role="columnheader">Status</div>
        <div role="columnheader">Assigned</div>
      </div>
      <div id="ticketContainer" role="rowgroup"></div>
    </section>

    <p class="table-footer" id="resultsSummary" aria-live="polite"></p>
  </main>

  <!-- New Ticket Modal -->
  <div class="modal" id="newTicketModal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
    <div class="modal-content">
      <div class="modal-header">
        <div>
          <h2 id="modalTitle">New Support Ticket</h2>
          <p class="modal-subtitle">Describe the issue and assign a priority level.</p>
        </div>
        <button type="button" class="close-btn" onclick="closeModal()" aria-label="Close modal">
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>

      <form id="ticketForm" onsubmit="createTicket(event)">
        <div class="form-group">
          <label for="ticketTitle">Title <span class="req" aria-hidden="true">*</span></label>
          <input type="text" id="ticketTitle" name="title" placeholder="Brief summary of the issue" required maxlength="120">
        </div>

        <div class="form-group">
          <label for="ticketDesc">Description <span class="req" aria-hidden="true">*</span></label>
          <textarea id="ticketDesc" name="description" placeholder="Include relevant details, error messages, or steps to reproduce…" required maxlength="500"></textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="ticketRequester">Requester</label>
            <input type="text" id="ticketRequester" name="requester" placeholder="e.g. john.doe" maxlength="60">
          </div>
          <div class="form-group">
            <label for="ticketCategory">Category</label>
            <div class="select-wrap full">
              <select id="ticketCategory" name="category">
                <option value="hardware">Hardware</option>
                <option value="software">Software</option>
                <option value="network">Network</option>
                <option value="access">Access &amp; Account</option>
                <option value="other">Other</option>
              </select>
              <i class="fas fa-chevron-down" aria-hidden="true"></i>
            </div>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="ticketPriority">Priority</label>
            <div class="select-wrap full">
              <select id="ticketPriority" name="priority">
                <option value="low">Low</option>
                <option value="medium" selected>Medium</option>
                <option value="high">High</option>
              </select>
              <i class="fas fa-chevron-down" aria-hidden="true"></i>
            </div>
          </div>
          <div class="form-group">
            <label for="ticketAssignee">Assign To</label>
            <div class="select-wrap full">
              <select id="ticketAssignee" name="assignee">
                <option value="LT">Lyshan T.</option>
                <option value="MT">Mike T.</option>
                <option value="AJ">Alex J.</option>
              </select>
              <i class="fas fa-chevron-down" aria-hidden="true"></i>
            </div>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">
            <i class="fas fa-paper-plane" aria-hidden="true"></i>
            <span>Create Ticket</span>
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- Ticket Detail Modal -->
  <div class="modal" id="detailModal" role="dialog" aria-modal="true" aria-labelledby="detailTitle">
    <div class="modal-content">
      <div class="modal-header">
        <div>
          <span class="detail-id" id="detailId">#0000</span>
          <h2 id="detailTitle">Ticket Title</h2>
        </div>
        <button type="button" class="close-btn" onclick="closeDetailModal()" aria-label="Close modal">
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>

      <p class="detail-desc" id="detailDesc"></p>

      <div class="detail-meta">
        <div class="meta-item">
          <span class="meta-label">Requester</span>
          <span class="meta-value" id="detailRequester"></span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Category</span>
          <span class="meta-value capitalize" id="detailCategory"></span>
        </div>
      </div>

      <form id="detailForm" onsubmit="saveTicketUpdate(event)">
        <input type="hidden" id="detailTicketId">
        <div class="form-row">
          <div class="form-group">
            <label for="detailStatus">Status</label>
            <div class="select-wrap full">
              <select id="detailStatus">
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
              <i class="fas fa-chevron-down" aria-hidden="true"></i>
            </div>
          </div>
          <div class="form-group">
            <label for="detailPriority">Priority</label>
            <div class="select-wrap full">
              <select id="detailPriority">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <i class="fas fa-chevron-down" aria-hidden="true"></i>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label for="detailAssignee">Assigned To</label>
          <div class="select-wrap full">
            <select id="detailAssignee">
              <option value="LT">Lyshan T.</option>
              <option value="MT">Mike T.</option>
              <option value="AJ">Alex J.</option>
            </select>
            <i class="fas fa-chevron-down" aria-hidden="true"></i>
          </div>
        </div>

        <div class="modal-actions split">
          <button type="button" class="btn btn-danger-ghost" onclick="deleteCurrentTicket()">
            <i class="fas fa-trash-alt" aria-hidden="true"></i>
            <span>Delete</span>
          </button>
          <div class="modal-actions-right">
            <button type="submit" class="btn btn-primary">Save Changes</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- Confirm Delete Modal -->
  <div class="modal" id="confirmDeleteModal" role="alertdialog" aria-modal="true" aria-labelledby="confirmDeleteTitle" aria-describedby="confirmDeleteDesc">
    <div class="modal-content modal-confirm">
      <div class="confirm-icon" aria-hidden="true">
        <i class="fas fa-trash-alt"></i>
      </div>
      <h2 id="confirmDeleteTitle">Delete this ticket?</h2>
      <p id="confirmDeleteDesc" class="confirm-desc">
        Are you sure you want to delete <strong id="confirmTicketLabel"></strong>? This action cannot be undone.
      </p>
      <div class="confirm-actions">
        <button type="button" class="btn btn-secondary" onclick="closeConfirmDeleteModal()">Cancel</button>
        <button type="button" class="btn btn-danger" onclick="confirmDeleteTicket()">
          <i class="fas fa-trash-alt" aria-hidden="true"></i>
          <span>Delete Ticket</span>
        </button>
      </div>
    </div>
  </div>

  <!-- Toast -->
  <div class="toast-container" id="toastContainer" aria-live="polite" aria-atomic="true"></div>

  <script src="main.js?v=<?= filemtime('main.js') ?>"></script>
</body>
</html>
