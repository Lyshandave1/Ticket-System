<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="description" content="IT Support Ticket Management System">
  <meta name="robots" content="noindex">
  <title>IT Ticket System | Lyshan Dave</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%235474a6'/%3E%3Cstop offset='100%25' stop-color='%23334c72'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='40' height='40' rx='10' fill='url(%23g)'/%3E%3Cpath d='M10 15.5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2.2a2.3 2.3 0 0 0 0 4.6v2.2a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2v-2.2a2.3 2.3 0 0 0 0-4.6v-2.2z' fill='none' stroke='%23f4f7fb' stroke-width='2' stroke-linejoin='round'/%3E%3Cpath d='M16.5 20.2l2.3 2.3 4.8-5' fill='none' stroke='%23cfe0f7' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <link rel="stylesheet" href="style.css?v=<?= filemtime('style.css') ?>">
</head>
<body>
  <header class="header">
    <div class="header-inner">
      <div class="brand">
        <div class="brand-icon" aria-hidden="true">
          <svg viewBox="0 0 40 40" width="40" height="40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#5879ab"/>
                <stop offset="100%" stop-color="#324a6f"/>
              </linearGradient>
              <linearGradient id="logoSheen" x1="0" y1="0" x2="0" y2="20" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.18"/>
                <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <rect width="40" height="40" rx="11" fill="url(#logoGrad)"/>
            <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10.25" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1.5"/>
            <rect width="40" height="20" rx="11" fill="url(#logoSheen)"/>
            <!-- Ticket silhouette -->
            <path d="M9.5 15a2.2 2.2 0 0 1 2.2-2.2h16.6a2.2 2.2 0 0 1 2.2 2.2v2.1a2.6 2.6 0 0 0 0 5.8V25a2.2 2.2 0 0 1-2.2 2.2H11.7A2.2 2.2 0 0 1 9.5 25v-2.1a2.6 2.6 0 0 0 0-5.8V15Z" fill="#ffffff" fill-opacity="0.12" stroke="#f4f7fb" stroke-width="1.85" stroke-linejoin="round"/>
            <!-- Checkmark emblem -->
            <path d="M16.2 20.1l2.5 2.5 5.1-5.2" stroke="#f4f7fb" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div>
          <h1>IT Support Tickets</h1>
          <p class="brand-subtitle">Track, prioritize, and resolve requests</p>
        </div>
      </div>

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
          <span class="stat-icon" aria-hidden="true"><i class="fas fa-folder-open"></i></span>
        </div>
        <p class="number" id="openCount">0</p>
        <span class="stat-hint">Awaiting action</span>
      </button>

      <button type="button" class="stat-card pending" data-stat-filter="in-progress" onclick="applyFilter('in-progress')">
        <div class="stat-top">
          <span class="stat-label">In Progress</span>
          <span class="stat-icon" aria-hidden="true"><i class="fas fa-clock"></i></span>
        </div>
        <p class="number" id="progressCount">0</p>
        <span class="stat-hint">Currently handled</span>
      </button>

      <button type="button" class="stat-card resolved" data-stat-filter="resolved" onclick="applyFilter('resolved')">
        <div class="stat-top">
          <span class="stat-label">Resolved</span>
          <span class="stat-icon" aria-hidden="true"><i class="fas fa-check-circle"></i></span>
        </div>
        <p class="number" id="resolvedCount">0</p>
        <span class="stat-hint">Completed tickets</span>
      </button>

      <button type="button" class="stat-card high" data-stat-filter="high" onclick="applyFilter('high')">
        <div class="stat-top">
          <span class="stat-label">High Priority</span>
          <span class="stat-icon" aria-hidden="true"><i class="fas fa-exclamation-triangle"></i></span>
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

        <div class="select-wrap">
          <select id="sortSelect" onchange="applySort(this.value)" aria-label="Sort tickets">
            <option value="id-desc">Newest First</option>
            <option value="id-asc">Oldest First</option>
            <option value="priority">By Priority</option>
          </select>
          <i class="fas fa-chevron-down" aria-hidden="true"></i>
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
            <button type="button" class="btn btn-secondary" onclick="closeDetailModal()">Close</button>
            <button type="submit" class="btn btn-primary">Save Changes</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- Toast -->
  <div class="toast-container" id="toastContainer" aria-live="polite" aria-atomic="true"></div>

  <script src="main.js?v=<?= filemtime('main.js') ?>"></script>
</body>
</html>
