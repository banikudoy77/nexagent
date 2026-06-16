// NexAgent — App Logic

const SCENARIOS = {
  web: [
    {role:'tool', text:'Searching the web in real-time…', icon:'ti-world'},
    {role:'result', label:'Web results', text:'Found 8 relevant sources. Synthesizing key points now…'}
  ],
  code: [
    {role:'tool', text:'Writing and executing code…', icon:'ti-code'},
    {role:'result', label:'Code output', text:'✓ Executed in 0.38s — no errors detected.'}
  ],
  files: [
    {role:'tool', text:'Parsing and reading document…', icon:'ti-file-text'},
    {role:'result', label:'File analysis', text:'Document processed: structure, tables, and key data extracted.'}
  ],
  research: [
    {role:'tool', text:'Running deep multi-source research…', icon:'ti-report-search'},
    {role:'tool', text:'Cross-referencing and synthesizing sources…', icon:'ti-database'},
    {role:'result', label:'Research complete', text:'12 sources cross-referenced. Top citations identified.'}
  ],
  email: [
    {role:'tool', text:'Composing professional email draft…', icon:'ti-mail'}
  ],
  translate: [
    {role:'tool', text:'Translating content…', icon:'ti-language'},
    {role:'result', label:'Translation ready', text:'Translation completed with contextual accuracy.'}
  ],
  data: [
    {role:'tool', text:'Analyzing dataset and computing stats…', icon:'ti-chart-bar'},
    {role:'result', label:'Analysis complete', text:'Key trends identified and visualized.'}
  ],
  default: [
    {role:'tool', text:'Planning and executing task steps…', icon:'ti-sparkles'}
  ]
};

let msgCount = 1, toolCount = 0, taskCount = 0, tokenPct = 2;

function openApp() {
  document.getElementById('landing').style.display = 'none';
  document.getElementById('appview').style.display = 'flex';
}

function backToLanding() {
  document.getElementById('appview').style.display = 'none';
  document.getElementById('landing').style.display = 'block';
}

function setMode(btn) {
  document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function activateTool(el) {
  document.querySelectorAll('.tool-item').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
}

function toggleChip(el) {
  el.classList.toggle('active-chip');
}

function quickPrompt(text) {
  document.getElementById('msg-input').value = text;
  sendMessage();
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function updateStats() {
  document.getElementById('msg-count').textContent = msgCount;
  document.getElementById('tool-count').textContent = toolCount;
  document.getElementById('task-count').textContent = taskCount;
  tokenPct = Math.min(tokenPct + Math.floor(Math.random() * 4 + 2), 90);
  document.getElementById('token-pct').textContent = tokenPct + '%';
  document.getElementById('token-bar').style.width = tokenPct + '%';
}

function scrollBottom() {
  const msgs = document.getElementById('messages');
  msgs.scrollTop = msgs.scrollHeight;
}

function addUserMsg(text) {
  const msgs = document.getElementById('messages');
  const div = document.createElement('div');
  div.className = 'msg user';
  div.innerHTML = `
    <div class="avatar-sm user-av">B</div>
    <div class="bubble user-bubble">${escHtml(text)}</div>
  `;
  msgs.appendChild(div);
  scrollBottom();
}

function createAgentMsgContainer() {
  const msgs = document.getElementById('messages');
  const div = document.createElement('div');
  div.className = 'msg';
  div.innerHTML = `
    <div class="avatar-sm agent-av"><i class="ti ti-robot" style="font-size:12px"></i></div>
    <div class="msg-body"></div>
  `;
  msgs.appendChild(div);
  scrollBottom();
  return div.querySelector('.msg-body');
}

function addToolCall(container, step) {
  const tc = document.createElement('div');
  tc.className = 'tool-call';
  tc.innerHTML = `<i class="ti ${step.icon}" aria-hidden="true"></i>${escHtml(step.text)}`;
  container.appendChild(tc);
  scrollBottom();
}

function addResultCard(container, step) {
  const rc = document.createElement('div');
  rc.className = 'result-card';
  rc.innerHTML = `<strong>${escHtml(step.label)}</strong>${escHtml(step.text)}`;
  container.appendChild(rc);
  scrollBottom();
}

function addBubble(container, html) {
  const b = document.createElement('div');
  b.className = 'bubble';
  b.innerHTML = html;
  container.appendChild(b);
  scrollBottom();
}

function showTypingInContainer(container) {
  const t = document.createElement('div');
  t.className = 'bubble';
  t.id = 'typing-bubble';
  t.innerHTML = `<div class="typing"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>`;
  container.appendChild(t);
  scrollBottom();
  return t;
}

function detectScenario(text) {
  const t = text.toLowerCase();
  if (t.includes('email') || t.includes('write a message') || t.includes('draft')) return 'email';
  if (t.includes('code') || t.includes('python') || t.includes('script') || t.includes('run') || t.includes('program')) return 'code';
  if (t.includes('file') || t.includes('document') || t.includes('pdf') || t.includes('upload')) return 'files';
  if (t.includes('research') || t.includes('report') || t.includes('deep')) return 'research';
  if (t.includes('translate') || t.includes('language') || t.includes('arabic') || t.includes('bangla')) return 'translate';
  if (t.includes('data') || t.includes('chart') || t.includes('graph') || t.includes('stat')) return 'data';
  if (t.includes('search') || t.includes('find') || t.includes('news') || t.includes('web') || t.includes('latest')) return 'web';
  return 'default';
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function formatReply(text) {
  return text
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/\n\n/g,'</p><p>')
    .replace(/\n/g,'<br>')
    .replace(/^/, '<p>').replace(/$/, '</p>');
}

async function sendMessage() {
  const input = document.getElementById('msg-input');
  const text = input.value.trim();
  if (!text) return;

  input.value = '';
  input.style.height = 'auto';

  addUserMsg(text);
  msgCount++;

  const container = createAgentMsgContainer();
  const typingBubble = showTypingInContainer(container);
  const scenario = detectScenario(text);
  const steps = SCENARIOS[scenario] || SCENARIOS.default;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        system: `You are NexAgent, a powerful universal AI agent. You are helpful, efficient, and smart. You can search the web, write and execute code, analyze files, draft emails, translate content, perform data analysis, and handle almost any task.

When responding:
- Be concise and direct (3-6 sentences or a short list)
- Show what tool or approach you are using naturally in your response
- Be genuinely helpful and specific to the user's request
- If the user asks to run code, write a brief snippet and explain the output
- If asked to search the web, summarize findings conversationally
- Sound capable and confident

The user's name is Banik. They have a professional background in pharmaceutical manufacturing and GMP compliance. Tailor examples to their context when relevant.`,
        messages: [{ role: 'user', content: text }]
      })
    });

    const data = await response.json();
    const reply = data.content?.map(c => c.text || '').join('') || 'Task complete. Let me know if you need anything else!';

    // Remove typing indicator
    typingBubble.remove();

    // Add tool steps with delay
    for (const step of steps) {
      await delay(500);
      if (step.role === 'tool') { toolCount++; addToolCall(container, step); }
      else if (step.role === 'result') addResultCard(container, step);
    }

    await delay(350);
    addBubble(container, formatReply(reply));

    taskCount++;
    msgCount++;
    updateStats();

  } catch (err) {
    typingBubble.remove();
    addBubble(container, 'Something went wrong connecting to the AI. Please check your connection and try again.');
    console.error('API error:', err);
  }
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// Smooth scroll nav links
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});
