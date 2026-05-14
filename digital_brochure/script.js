/* --- MODAL LOGIC (Preserved) --- */
function openModal(id) {
    const modal = document.getElementById('modalOverlay');
    const modalContent = modal.querySelector('.modal-content');
    const modalBody = document.getElementById('modalBody');
    const template = document.getElementById(`tpl-${id}`);
    
    if (template && modal && modalBody) {
        modalContent.className = 'modal-content'; 
        if(id === 'score') modalContent.classList.add('modal-score-theme');
        if(id === 'quote') initChatWizard();

        modalBody.innerHTML = '';
        modalBody.appendChild(template.content.cloneNode(true));
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; 
        
        if(window.lucide) lucide.createIcons();
        if(id === 'score') calculateWeightedScore();
    }
}

function closeModal() {
    const modal = document.getElementById('modalOverlay');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}
document.getElementById('modalOverlay').addEventListener('click', (e) => { if (e.target.id === 'modalOverlay') closeModal(); });

/* --- OBSERVER & RIPPLE (Preserved) --- */
document.addEventListener('DOMContentLoaded', () => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('active'); });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
});

/* --- FINANCIAL SCORE LOGIC (Preserved) --- */
function toggleParam(el) { el.classList.toggle('checked'); calculateWeightedScore(); }
function calculateWeightedScore() {
    let totalScore = 0;
    document.querySelectorAll('.param-checkbox').forEach(p => { 
        if(p.classList.contains('checked')) totalScore += parseInt(p.dataset.weight||0); 
    });
    if(totalScore > 100) totalScore = 100;
    const scoreValEl = document.getElementById('scoreBigValue');
    if(scoreValEl) scoreValEl.innerText = totalScore + '%';
    const chartEl = document.querySelector('.score-chart-container');
    if(chartEl) {
        chartEl.style.setProperty('--score-pct', totalScore + '%');
        let color = totalScore > 75 ? '#00E676' : (totalScore > 40 ? '#FFC107' : '#FF5252');
        chartEl.style.background = `conic-gradient(${color} ${totalScore}%, rgba(255,255,255,0.1) 0%)`;
    }
    const statusEl = document.getElementById('scoreStatusText');
    if(statusEl) statusEl.innerText = totalScore < 40 ? "High Risk! 🚨" : (totalScore < 80 ? "Good Start 👍" : "Financial Fortress 🏰");
}

/* --- LIFE STAGE LOGIC (NEW) --- */
function filterServices(stage, el) {
    document.querySelectorAll('.stage-pill').forEach(b => b.classList.remove('active'));
    el.classList.add('active');
    
    const mapping = {
        'all': 'all',
        'single': ['wealth', 'travel', 'vehicle', 'term'],
        'married': ['term', 'health', 'home', 'vehicle'],
        'family': ['child', 'term', 'health', 'wealth'],
        'retired': ['retire', 'health', 'wealth']
    };
    
    const targets = mapping[stage];
    document.querySelectorAll('.service-box').forEach(box => {
        if(stage === 'all') {
            box.classList.remove('dimmed');
        } else {
            // Check if box href contains any target keyword
            const href = box.getAttribute('href');
            const match = targets.some(t => href.includes(t));
            if(match) box.classList.remove('dimmed');
            else box.classList.add('dimmed');
        }
    });
}

/* --- TAX SAVER LOGIC (NEW) --- */
function calculateTax() {
    const inv = parseInt(document.getElementById('taxInv').value);
    const taxEl = document.getElementById('taxSaved');
    const dispInv = document.getElementById('dispTaxInv');
    
    dispInv.innerText = '₹ ' + (inv/1000).toFixed(0) + 'k';
    
    // Assume 30% bracket for max impact demo
    const saved = Math.round(inv * 0.312); // 30% + cess
    taxEl.innerText = '₹ ' + saved.toLocaleString('en-IN');
}

/* --- CHAT WIZARD LOGIC (NEW) --- */
let chatState = 0;
let chatData = {};
const steps = [
    { text: "Hi! I'm your Wealth Bot 🤖. Let's get you a quick quote. First, what is your Age?", type: 'options', options: ["18-25", "26-35", "36-50", "50+"], field: 'age' },
    { text: "Got it. What are you looking for?", type: 'options', options: ["Term Life", "Health Insurance", "Investment", "Vehicle Policy"], field: 'product' },
    { text: "Great choice. What's your approximate budget per month?", type: 'options', options: ["₹500-1k", "₹2k-5k", "₹5k-10k", "No Limit"], field: 'budget' },
    { text: "Thanks! Generating your quote request...", type: 'end' }
];

function initChatWizard() {
    chatState = 0;
    chatData = {};
    const win = document.getElementById('chatWindow');
    if(win) win.innerHTML = '';
    setTimeout(() => botSay(steps[0].text, steps[0]), 500);
}

function botSay(msg, step) {
    const win = document.getElementById('chatWindow');
    const bub = document.createElement('div');
    bub.className = 'chat-bubble bubble-bot';
    bub.innerText = msg;
    win.appendChild(bub);
    win.scrollTop = win.scrollHeight;
    
    if(step && step.type === 'options') {
        const optDiv = document.createElement('div');
        optDiv.className = 'chat-options';
        optDiv.id = 'chatOptions';
        step.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'chat-opt-btn';
            btn.innerText = opt;
            btn.onclick = () => userReply(opt, step.field);
            optDiv.appendChild(btn);
        });
        win.appendChild(optDiv);
        win.scrollTop = win.scrollHeight;
    } else if (step && step.type === 'end') {
        setTimeout(finishChat, 1000);
    }
}

function userReply(ans, field) {
    chatData[field] = ans;
    const win = document.getElementById('chatWindow');
    document.getElementById('chatOptions').remove();
    
    const bub = document.createElement('div');
    bub.className = 'chat-bubble bubble-user';
    bub.innerText = ans;
    win.appendChild(bub);
    
    chatState++;
    if(chatState < steps.length) {
        setTimeout(() => botSay(steps[chatState].text, steps[chatState]), 600);
    }
}

function finishChat() {
    const text = `Hello Gagan, I need a quote for *${chatData.product}*. My age is *${chatData.age}* and budget is *${chatData.budget}*. Please guide me.`;
    const url = `https://wa.me/919876543210?text=${encodeURIComponent(text)}`;
    window.location.href = url;
}
