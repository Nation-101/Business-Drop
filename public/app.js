// ── Challenge data ────────────────────────────────────────────────────
const CHALLENGES = [
  {
    id: 'c1', icon: '📉', label: 'Low productivity', sev: 'c',
    prob: 'Teams spend excessive time on manual, repetitive tasks with no standardised workflows.',
    impact: 'Revenue leakage, missed deadlines, and employee burnout — all compounding over time.',
    sols: [
      'Audit workflows to identify the top 3 time sinks',
      'Implement automation tools (Zapier, Make, or Power Automate)',
      'Set clear OKRs and weekly accountability check-ins',
    ],
  },
  {
    id: 'c2', icon: '🔓', label: 'Poor security', sev: 'c',
    prob: 'Weak passwords, no MFA, and unsecured endpoints leave the business exposed to breaches.',
    impact: 'A single breach can cost the business its data, reputation, and client trust in hours.',
    sols: [
      'Enable MFA on all company accounts immediately',
      'Run a quarterly security audit using free tools like Qualys',
      'Train staff with phishing simulations twice a year',
    ],
  },
  {
    id: 'c3', icon: '💾', label: 'No cloud backup', sev: 'h',
    prob: 'Critical business data lives only on local devices with no offsite or automated backup strategy.',
    impact: 'One hardware failure, ransomware hit, or flood can permanently erase years of work.',
    sols: [
      'Set up automated daily backups to AWS S3 or Google Drive',
      'Follow the 3-2-1 rule: 3 copies, 2 media types, 1 offsite',
      'Test your restore process every quarter — never assume it works',
    ],
  },
  {
    id: 'c4', icon: '📊', label: 'No data insights', sev: 'h',
    prob: 'Decisions are made on gut feel because there is no dashboard or reporting culture.',
    impact: 'Slow reaction to market shifts, inability to spot churn, and missed growth signals.',
    sols: [
      'Set up a free Google Looker Studio dashboard connected to your CRM',
      'Define 5 core KPIs per department and review weekly',
      'Nominate a data owner per team to keep metrics honest',
    ],
  },
  {
    id: 'c5', icon: '🌐', label: 'Weak online presence', sev: 'm',
    prob: 'The business website is outdated, mobile-unfriendly, or invisible on search engines.',
    impact: 'Potential clients cannot find or trust you — leads go directly to competitors.',
    sols: [
      'Run a free SEO audit on Ubersuggest or Google Search Console',
      'Optimise your Google Business Profile completely',
      'Publish one useful article per month targeting a common customer question',
    ],
  },
  {
    id: 'c6', icon: '🤝', label: 'Poor retention', sev: 'h',
    prob: 'There is no structured follow-up, loyalty programme, or client success process after the sale.',
    impact: 'Churn erodes recurring revenue and forces constant expensive acquisition spend.',
    sols: [
      'Implement a 30/60/90 day post-sale check-in cadence',
      'Create a simple NPS survey and act on low scores within 48 hours',
      'Build a tiered loyalty or referral programme in your CRM',
    ],
  },
  {
    id: 'c7', icon: '🧩', label: 'Siloed teams', sev: 'm',
    prob: 'Departments operate independently with no shared tools, goals, or communication rituals.',
    impact: 'Duplicated work, missed handoffs, and internal friction slowing down execution.',
    sols: [
      'Adopt a shared project management tool (Notion, Asana, or ClickUp)',
      'Run a 15-min cross-team standup twice a week',
      'Map the full customer journey together with clear ownership at each stage',
    ],
  },
  {
    id: 'c8', icon: '💸', label: 'Cash flow gaps', sev: 'c',
    prob: 'Invoicing is delayed, payment terms are too generous, and there is no rolling forecast.',
    impact: 'Profitable businesses fail due to cash flow — you cannot pay salaries with pending invoices.',
    sols: [
      'Switch to 14-day payment terms with automated reminders',
      'Build a 13-week rolling cash flow forecast in a spreadsheet',
      'Offer a 2% discount for payment within 7 days',
    ],
  },
];

const TAGS = {
  c: ['Critical',   'tag-c'],
  h: ['High risk',  'tag-h'],
  m: ['Medium risk','tag-m'],
};

// ── State ─────────────────────────────────────────────────────────────
let userSubmissions = [];
let activeDiverId   = null;

// ── On page load ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  makeStars();
  await loadSubmissions();
  renderDivers();
});

// ── Stars ─────────────────────────────────────────────────────────────
function makeStars() {
  const container = document.getElementById('stars');
  for (let i = 0; i < 55; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() < 0.2 ? 3 : 2;
    s.style.cssText = [
      `left: ${Math.random() * 100}%`,
      `top: ${Math.random() * 85}%`,
      `opacity: ${(0.2 + Math.random() * 0.55).toFixed(2)}`,
      `width: ${size}px`,
      `height: ${size}px`,
    ].join('; ');
    container.appendChild(s);
  }
}

// ── API helpers ───────────────────────────────────────────────────────
async function loadSubmissions() {
  try {
    const res  = await fetch('/api/challenges');
    const json = await res.json();
    if (json.success) userSubmissions = json.data;
  } catch (err) {
    console.warn('Could not load submissions from server:', err);
  }
}

async function postSubmission(title, description) {
  const res = await fetch('/api/challenges', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description }),
  });
  return res.json();
}

async function deleteSubmission(id) {
  const res = await fetch(`/api/challenges/${id}`, { method: 'DELETE' });
  return res.json();
}

// ── Render skydivers ──────────────────────────────────────────────────
function renderDivers() {
  const grid = document.getElementById('dg');
  grid.innerHTML = '';

  CHALLENGES.forEach(c => {
    grid.appendChild(makeDiverBtn('d-' + c.id, c.icon, c.label, () => pickChallenge(c)));
  });

  userSubmissions.forEach(s => {
    const uid = 'user-' + s.id;
    grid.appendChild(makeDiverBtn('d-' + uid, '🆕', s.title, () => pickUserChallenge(s, uid)));
  });
}

function makeDiverBtn(id, icon, label, onClick) {
  const btn = document.createElement('button');
  btn.className = 'diver';
  btn.id = id;
  btn.setAttribute('aria-label', label);
  btn.innerHTML = `
    <span class="d-icon" style="font-size:1.7rem">${icon}</span>
    <span class="d-label">${label}</span>
  `;
  btn.addEventListener('click', onClick);
  return btn;
}

// ── Diver selection ───────────────────────────────────────────────────
function pickChallenge(c) {
  if (activeDiverId === c.id) return;
  activeDiverId = c.id;
  animateDiver('d-' + c.id, () => {
    showPanel(c.icon, c.label, c.sev, c.prob, c.impact, c.sols);
  });
}

function pickUserChallenge(s, uid) {
  animateDiver('d-' + uid, () => {
    showPanel(
      '🆕', s.title, 'm',
      s.description,
      'Impact analysis pending — assess with your team.',
      [
        'Review this challenge in your next leadership meeting',
        'Assign an owner and define a measurable goal',
        'Set a 30-day action plan with weekly check-ins',
      ]
    );
  });
}

function animateDiver(btnId, callback) {
  document.querySelectorAll('.diver').forEach(b => b.classList.remove('active', 'falling'));

  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.classList.add('falling', 'active');
  spawnParachute(btn);

  setTimeout(() => {
    btn.classList.remove('falling');
    callback();
  }, 1100);
}

function spawnParachute(btn) {
  const sky    = document.getElementById('sky');
  const skyR   = sky.getBoundingClientRect();
  const btnR   = btn.getBoundingClientRect();

  const el = document.createElement('span');
  el.className   = 'chute';
  el.textContent = '🪂';
  el.style.left  = (btnR.left - skyR.left + btnR.width  / 2 - 16) + 'px';
  el.style.top   = (btnR.top  - skyR.top  - 8) + 'px';
  sky.appendChild(el);

  setTimeout(() => el.remove(), 2200);
}

// ── Insight panel ─────────────────────────────────────────────────────
function showPanel(icon, title, sev, prob, impact, sols) {
  const [tagLabel, tagClass] = TAGS[sev] || TAGS.m;

  document.getElementById('pIcon').textContent   = icon;
  document.getElementById('pTitle').textContent  = title;
  document.getElementById('pProb').textContent   = prob;
  document.getElementById('pImpact').textContent = impact;

  const tagEl       = document.getElementById('pTag');
  tagEl.textContent = tagLabel;
  tagEl.className   = 'tag ' + tagClass;

  document.getElementById('pSols').innerHTML =
    sols.map(s => `<li>${s}</li>`).join('');

  document.getElementById('panelIdle').style.display = 'none';
  document.getElementById('panel').classList.add('open');
  document.getElementById('panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function closePanel() {
  document.getElementById('panel').classList.remove('open');
  document.getElementById('panelIdle').style.display = '';
  document.querySelectorAll('.diver').forEach(b => b.classList.remove('active'));
  activeDiverId = null;
}

// ── Submit form ───────────────────────────────────────────────────────
async function doSubmit() {
  const titleEl = document.getElementById('finput');
  const descEl  = document.getElementById('fdesc');
  const btn     = document.querySelector('.submit-btn');
  const toast   = document.getElementById('toast');

  const title       = titleEl.value.trim();
  const description = descEl.value.trim();

  if (!title || !description) {
    titleEl.style.borderColor = !title ? 'rgba(248,113,113,0.6)' : '';
    descEl.style.borderColor  = !description ? 'rgba(248,113,113,0.6)' : '';
    return;
  }

  titleEl.style.borderColor = '';
  descEl.style.borderColor  = '';
  btn.disabled               = true;
  btn.textContent            = 'Launching…';

  const json = await postSubmission(title, description);

  btn.disabled    = false;
  btn.textContent = 'Launch into the sky 🪂';

  if (!json.success) {
    alert(json.error || 'Submission failed. Please try again.');
    return;
  }

  titleEl.value = '';
  descEl.value  = '';
  userSubmissions.push(json.data);
  renderDivers();
  renderSubmissions();

  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

// ── Submissions list ──────────────────────────────────────────────────
function renderSubmissions() {
  const list = document.getElementById('subList');

  if (!userSubmissions.length) {
    list.innerHTML = '<div class="empty">No submissions yet.</div>';
    return;
  }

  list.innerHTML = userSubmissions.map(s => `
    <div class="sub-card" id="sub-${s.id}">
      <div>
        <div class="sc-title">🆕 ${escHtml(s.title)}</div>
        <div class="sc-desc">${escHtml(s.description)}</div>
        <div class="sc-meta">Submitted ${formatDate(s.submittedAt)}</div>
      </div>
      <button class="del-btn" onclick="removeSub(${s.id})" aria-label="Remove ${escHtml(s.title)}">
        Remove
      </button>
    </div>
  `).join('');
}

async function removeSub(id) {
  const json = await deleteSubmission(id);
  if (!json.success) return;
  userSubmissions = userSubmissions.filter(s => s.id !== id);
  renderDivers();
  renderSubmissions();
}

// ── Tabs ──────────────────────────────────────────────────────────────
function tab(name, btn) {
  document.querySelectorAll('.tbtn').forEach(b => {
    b.classList.remove('on');
    b.setAttribute('aria-selected', 'false');
  });
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('on'));

  btn.classList.add('on');
  btn.setAttribute('aria-selected', 'true');
  document.getElementById('tp-' + name).classList.add('on');

  if (name === 'view') renderSubmissions();
}

// ── Utilities ─────────────────────────────────────────────────────────
function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(iso) {
  try { return new Date(iso).toLocaleString(); }
  catch { return iso; }
}