const express = require('express');
const { db, initDb } = require('./db');
const fs = require('fs');
const path = require('path');
const cookieSession = require('cookie-session');
const bcrypt = require('bcryptjs');

const app = express();
const port = 3000;

// Initialize DB
initDb();

// Seed Admin
const seedUser = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@acmecorp.com');
if (!seedUser) {
    console.log('Seeding admin user...');
    const hash = bcrypt.hashSync('password123', 8);
    db.prepare('INSERT INTO users (email, password_hash, is_paid) VALUES (?, ?, ?)').run('admin@acmecorp.com', hash, 1);
}

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(cookieSession({
    name: 'session',
    keys: ['secret-key-rotate-me'],
    maxAge: 24 * 60 * 60 * 1000
}));
app.use(express.static('public'));

// --- ICONS (SVG Strings) ---
const ICONS = {
    Bot: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>`,
    LayoutDashboard: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>`,
    Users: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    Settings: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
    CreditCard: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>`,
    Mail: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    Globe: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
    AlertCircle: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`,
    Plus: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
    Trash2: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>`,
    Zap: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    CheckCircle: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    ShieldCheck: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>`,
    Radio: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>`,
    Mic: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/><line x1="8" x2="16" y1="22" y2="22"/></svg>`,
    Layout: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="9" x2="9" y1="21" y2="9"/></svg>`,
    BarChart3: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>`,
    FileEdit: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13.5V4a2 2 0 0 1 2-2h8.5L20 7.5V20a2 2 0 0 1-2 2h-5.5"/><polyline points="14 2 14 8 20 8"/><path d="M10.42 12.61a2.1 2.1 0 1 1 2.97 2.97L7.95 21 4 22l.99-3.95 5.43-5.44Z"/></svg>`,
    Code: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    Calendar: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`,
    PenTool: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`,
    FileText: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>`,
    Phone: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`
};

const Icon = (name, classes = 'w-6 h-6') => {
    const svg = ICONS[name] || '';
    return svg.replace('<svg ', `<svg class="${classes}" `);
};


// --- RENDER FUNCTIONS ---

const renderSidebarItem = (id, iconName, label) => `
    <button id="btn-${id}" onclick="showTab('${id}')"
        class="sidebar-item w-full flex items-center space-x-3 px-4 py-3 border-2 border-black mb-2 transition-all font-bold 
        ${id === 'agents' ? 'bg-black text-white shadow-none translate-x-[2px] translate-y-[2px]' : 'bg-white text-black hover:bg-slate-100 shadow-hard hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-hard-sm'}">
        ${Icon(iconName, 'w-5 h-5')}
        <span>${label}</span>
    </button>
`;

const renderDashboardView = () => `
    <div id="view-dashboard" class="view-section hidden space-y-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="bg-purple-200 p-6 border-2 border-black shadow-hard">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="text-black text-sm font-bold uppercase tracking-wider">Seats Used</h3>
                        <p class="text-4xl font-black text-black mt-2">1 / 10</p>
                    </div>
                    <div class="p-3 bg-black text-white border-2 border-black">${Icon('Users')}</div>
                </div>
                <p class="text-sm font-medium text-slate-700 bg-white/50 inline-block px-2 py-0.5 border border-black">Standard Plan Cap</p>
            </div>
             <div class="bg-lime-200 p-6 border-2 border-black shadow-hard">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="text-black text-sm font-bold uppercase tracking-wider">Active Agents</h3>
                        <p class="text-4xl font-black text-black mt-2">1</p>
                    </div>
                    <div class="p-3 bg-black text-white border-2 border-black">${Icon('Bot')}</div>
                </div>
                <p class="text-sm font-medium text-slate-700 bg-white/50 inline-block px-2 py-0.5 border border-black">Available for your team</p>
            </div>
             <div class="bg-cyan-200 p-6 border-2 border-black shadow-hard">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="text-black text-sm font-bold uppercase tracking-wider">Emails Processed</h3>
                        <p class="text-4xl font-black text-black mt-2">1,284</p>
                    </div>
                    <div class="p-3 bg-black text-white border-2 border-black">${Icon('Mail')}</div>
                </div>
                <p class="text-sm font-medium text-slate-700 bg-white/50 inline-block px-2 py-0.5 border border-black">This billing cycle</p>
            </div>
        </div>
        
        <div class="bg-white border-2 border-black shadow-hard-md p-6">
            <h3 class="text-xl font-black text-black mb-6 uppercase border-b-4 border-black inline-block pb-1">Activity Log</h3>
            <div class="space-y-0">
                 <div class="flex items-center justify-between py-4 border-b-2 border-black hover:bg-yellow-50 px-2 transition-colors">
                    <div>
                        <p class="text-black font-bold">Site Builder</p>
                        <p class="text-sm text-slate-600 font-medium">Generated landing page for Project Alpha</p>
                    </div>
                    <span class="text-xs font-bold bg-black text-white px-2 py-1">5m ago</span>
                </div>
                 <div class="flex items-center justify-between py-4 border-b-2 border-black hover:bg-yellow-50 px-2 transition-colors">
                    <div>
                        <p class="text-black font-bold">Triage</p>
                        <p class="text-sm text-slate-600 font-medium">Forwarded invoice to Billing Dept</p>
                    </div>
                    <span class="text-xs font-bold bg-black text-white px-2 py-1">1h ago</span>
                </div>
            </div>
        </div>
    </div>
`;

const renderAgentCard = (agent) => `
    <div class="p-6 border-2 border-black transition-all relative overflow-hidden ${agent.enabled ? 'bg-white shadow-hard-md' : 'bg-slate-100 opacity-90 border-dashed'}">
        ${agent.pro ? `<div class="absolute top-0 right-0 bg-yellow-400 border-l-2 border-b-2 border-black px-3 py-1">
            <div class="flex items-center space-x-1">
                ${Icon('Zap', 'w-3 h-3 text-black fill-current')}
                <span class="text-xs font-black text-black">PRO</span>
            </div>
        </div>` : ''}

        <div class="flex justify-between items-start mb-4">
            <div class="p-3 ${agent.color} border-2 border-black shadow-hard-sm">
                ${Icon(agent.iconName, 'w-6 h-6 text-black')}
            </div>
            ${agent.locked ? `<span class="text-xs font-black text-white bg-black px-2 py-1 border-2 border-black">CORE</span>` :
        `<button onclick="toggleAgent(this, '${agent.id}')" class="w-14 h-8 border-2 border-black rounded-full p-1 transition-colors flex items-center ${agent.enabled ? 'bg-green-400' : 'bg-slate-300'}">
                    <div class="w-5 h-5 border-2 border-black bg-white rounded-full transition-transform ${agent.enabled ? 'translate-x-6' : 'translate-x-0'}"></div>
                </button>`}
        </div>
        <h3 class="text-xl font-black text-black mb-2">${agent.name}</h3>
        <p class="text-slate-800 font-medium text-sm mb-4 leading-relaxed min-h-[40px]">${agent.description}</p>
    </div>
`;

const renderAgentsView = (agents) => `
    <div id="view-agents" class="view-section space-y-8">
        <div class="flex justify-between items-end border-b-4 border-black pb-4">
            <div>
                <h2 class="text-3xl font-black text-black uppercase">Agent Store</h2>
                <p class="text-slate-600 font-medium mt-1">Enable capabilities for your team.</p>
            </div>
             <button onclick="showTab('subscription')" class="text-sm font-bold bg-yellow-300 px-3 py-1 border-2 border-black shadow-hard-sm hover:translate-y-[1px] hover:shadow-hard-xs">
                UPGRADE TO PRO
            </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            ${agents.map(renderAgentCard).join('')}
        </div>
    </div>
`;


// --- ROUTES ---

// Login
app.get('/login', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Login</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <link href="/style.css" rel="stylesheet">
        </head>
        <body class="bg-amber-50 text-black flex items-center justify-center h-screen">
            <form action="/login" method="post" class="bg-white p-8 border-4 border-black shadow-hard-lg w-full max-w-md">
                <h2 class="text-3xl font-black mb-6 text-center uppercase">Sign In</h2>
                <div class="mb-4">
                    <label class="block text-black font-bold mb-2">Email</label>
                    <input type="email" name="email" class="w-full bg-white border-2 border-black p-3 font-medium focus:outline-none focus:shadow-hard" required>
                </div>
                <div class="mb-8">
                    <label class="block text-black font-bold mb-2">Password</label>
                    <input type="password" name="password" class="w-full bg-white border-2 border-black p-3 font-medium focus:outline-none focus:shadow-hard" required>
                </div>
                <button type="submit" class="w-full bg-blue-500 hover:bg-blue-400 text-white p-3 font-black border-2 border-black shadow-hard hover:translate-y-[2px] hover:shadow-hard-sm transition-all">LOGIN</button>
            </form>
        </body>
        </html>
    `);
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (user && bcrypt.compareSync(password, user.password_hash)) {
        req.session.userId = user.id;
        res.redirect('/');
    } else {
        res.send('Invalid credentials. <a href="/login">Try again</a>');
    }
});

app.get('/logout', (req, res) => {
    req.session = null;
    res.redirect('/login');
});

// Dashboard
app.get('/', (req, res) => {
    if (!req.session.userId) return res.redirect('/login');

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.session.userId);
    if (!user) { req.session = null; return res.redirect('/login'); }

    // Mock Agents Data
    const agents = [
        { id: 'triage', name: 'Triage & Router', description: 'The receptionist. Reads email, categorizes it.', iconName: 'Mail', color: 'bg-blue-300', enabled: true, locked: true, pro: false },
        { id: 'streamer', name: 'Live Director', description: 'Handles "Lights, Camera, Action". Starts streams.', iconName: 'Radio', color: 'bg-red-300', enabled: false, pro: true },
        { id: 'web-designer', name: 'Site Builder', description: 'Generates HTML landing pages.', iconName: 'Layout', color: 'bg-pink-300', enabled: false, pro: true },
        { id: 'analyst', name: 'Data Analyst', description: 'Turns messy numbers into summaries.', iconName: 'BarChart3', color: 'bg-indigo-300', enabled: false, pro: true },
    ];

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Email Agent SaaS</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="/style.css" rel="stylesheet">
</head>
<body class="bg-amber-50 text-black min-h-screen">
    <div class="flex h-screen overflow-hidden">
        <!-- Sidebar -->
        <div class="w-72 bg-white border-r-4 border-black flex-shrink-0 hidden md:flex flex-col z-20">
             <div class="p-8 border-b-4 border-black bg-yellow-300">
                <div class="flex items-center space-x-3 mb-1">
                    <div class="w-10 h-10 bg-black border-2 border-white shadow-hard-sm flex items-center justify-center">
                        ${Icon('Bot', 'w-6 h-6 text-white')}
                    </div>
                    <span class="font-black text-2xl tracking-tighter uppercase">AgentMail</span>
                </div>
            </div>
            <nav class="flex-1 px-6 py-6 space-y-2 overflow-y-auto">
                ${renderSidebarItem('dashboard', 'LayoutDashboard', 'Overview')}
                ${renderSidebarItem('team', 'Users', 'Team Roster')}
                ${renderSidebarItem('agents', 'Bot', 'Agent Store')}
                ${renderSidebarItem('subscription', 'CreditCard', 'Membership')}
                ${renderSidebarItem('settings', 'Settings', 'Settings')}
            </nav>
            <div class="p-6 border-t-4 border-black bg-slate-100">
                 <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 border-2 border-black bg-white flex items-center justify-center text-black font-black text-sm shadow-hard-sm">AC</div>
                    <div>
                        <p class="text-sm font-black text-black truncate uppercase">Acme Corp</p>
                        <p class="text-xs text-slate-600 font-bold truncate">admin@acmecorp.com</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Main Content -->
        <div class="flex-1 flex flex-col overflow-hidden relative">
            <header class="h-20 bg-white border-b-4 border-black flex items-center justify-between px-8 z-10">
                <h1 id="page-title" class="text-3xl font-black text-black uppercase tracking-tight italic">OVERVIEW</h1>
                <div class="flex items-center space-x-4">
                     <a href="/logout" class="text-sm font-bold text-red-600 hover:text-red-700 underline decoration-2">LOGOUT</a>
                </div>
            </header>

            <main class="flex-1 overflow-y-auto p-8 md:p-12 scroll-smooth bg-amber-50">
                <div class="max-w-5xl mx-auto pb-20">
                    ${renderDashboardView()}
                    ${renderAgentsView(agents)}
                    
                    <!-- Placeholders for other views -->
                    <div id="view-team" class="view-section hidden"><h2 class="text-3xl font-black">Team Roster (Coming Soon)</h2></div>
                    <div id="view-subscription" class="view-section hidden"><h2 class="text-3xl font-black">Subscription (Coming Soon)</h2></div>
                    <div id="view-settings" class="view-section hidden"><h2 class="text-3xl font-black">Settings (Coming Soon)</h2></div>
                </div>
            </main>
        </div>
    </div>
    <script src="/dash.js"></script>
</body>
</html>
    `;
    res.send(html);
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
