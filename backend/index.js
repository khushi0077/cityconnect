const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

// --- IN-MEMORY STORAGE (for demo purposes) ---
// Replace this with a database when you have proper config
let professionals = [
  { id: "1", name: "Dr. Sarah Johnson", skills: ["healthcare", "emergency medicine", "telemedicine"] },
  { id: "2", name: "Mike Chen", skills: ["plumbing", "electrical", "home repair"] },
  { id: "3", name: "Lisa Rodriguez", skills: ["education", "tutoring", "child care"] }
];
let citizens = [
  { id: "1", name: "John Smith", needs: ["healthcare", "home repair"] },
  { id: "2", name: "Maria Garcia", needs: ["education", "tutoring"] },
  { id: "3", name: "David Wilson", needs: ["plumbing", "electrical"] }
];
let payments = [
  { id: "1", from: "John Smith", to: "Dr. Sarah Johnson", amount: 150, status: "completed", txHash: "0x123abc", timestamp: Date.now() - 86400000 },
  { id: "2", from: "Maria Garcia", to: "Lisa Rodriguez", amount: 75, status: "pending", txHash: "", timestamp: Date.now() - 3600000 }
];
let sensors = [
  { id: "1", type: "air_quality", value: 85, location: "Downtown", status: "active", timestamp: Date.now() },
  { id: "2", type: "traffic", value: 65, location: "Main Street", status: "active", timestamp: Date.now() },
  { id: "3", type: "noise", value: 45, location: "Residential Area", status: "active", timestamp: Date.now() }
];
let verifications = [
  { id: "1", professionalId: "1", name: "Dr. Sarah Johnson", documents: ["medical_license.pdf"], status: "verified", timestamp: Date.now() - 172800000 },
  { id: "2", professionalId: "2", name: "Mike Chen", documents: ["contractor_license.pdf"], status: "pending", timestamp: Date.now() - 86400000 }
];
let issues = [
  // sample
  {
    id: "100",
    title: "Broken Streetlight",
    description: "Streetlight on Main St has been flickering",
    category: "infrastructure",
    priority: "medium",
    location: "40.712776, -74.005974",
    address: "Main Street & 1st Ave",
    photos: [],
    status: "in-progress",
    createdAt: Date.now() - 86400000
  }
];
let polls = [
  {
    id: "poll-1",
    question: "Which neighborhood feature should be prioritized?",
    options: [
      { id: "o1", text: "Road Repairs", votes: 12 },
      { id: "o2", text: "Park Upgrades", votes: 19 },
      { id: "o3", text: "Public Wi-Fi", votes: 7 }
    ],
    closesAt: Date.now() + 7 * 24 * 3600 * 1000
  }
];
let leaderboard = [
  { id: 'u1', user: 'John Smith', points: 1200, badges: ['Reporter', 'Voter'] },
  { id: 'u2', user: 'Maria Garcia', points: 980, badges: ['Contributor'] },
  { id: 'u3', user: 'David Wilson', points: 875, badges: ['Reporter'] }
];
let broadcasts = [
  // Active broadcast example
  // { id: 'b1', message: 'Heavy rainfall alert: Avoid Riverside Rd', severity: 'high', active: true, createdAt: Date.now(), expiresAt: Date.now() + 2*3600*1000 }
];
let transport = {
  routes: [
    {
      id: "r1",
      name: "Bus 12",
      nextArrivals: ["09:05", "09:20", "09:35"],
      occupancy: 68,
      suggestedAction: "Add short-turn service at Central Park due to demand spike"
    },
    {
      id: "r2",
      name: "Metro Red Line",
      nextArrivals: ["09:02", "09:07", "09:12"],
      occupancy: 92,
      suggestedAction: "Deploy additional train; crowding detected at Downtown"
    }
  ],
  smartTicketing: {
    enabled: true,
    paymentMethods: ["card", "wallet", "qr"],
    fareSuggestions: [{ route: "Bus 12", offPeakDiscount: 0.15 }]
  }
};
let idCounter = 1000;

function generateId(prefix = "") {
  return prefix + (idCounter++).toString();
}
// --- END IN-MEMORY STORAGE ---

const expressApp = express();
const PORT = 4000;

expressApp.use(cors());
expressApp.use(bodyParser.json({ limit: '2mb' }));

// Helper functions for in-memory storage
async function getProfessionals() {
  return professionals;
}

async function getCitizens() {
  return citizens;
}

// --- AI matching ---
expressApp.post('/api/match', async (req, res) => {
  const { userType, interests = [] } = req.body || {};
  let matches = [];
  try {
    if (userType === 'citizen') {
      const pros = await getProfessionals();
      matches = pros.filter(prof => prof.skills && prof.skills.some(skill => interests.includes(skill)));
    } else if (userType === 'professional') {
      const cits = await getCitizens();
      matches = cits.filter(cit => cit.needs && cit.needs.some(need => interests.includes(need)));
    }
    res.json({ matches });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

// --- Predictive analytics (simple demo) ---
expressApp.get('/api/analytics', async (req, res) => {
  try {
    const pros = await getProfessionals();
    const cits = await getCitizens();
    const skillCounts = {};
    pros.forEach(prof => (prof.skills || []).forEach(skill => { skillCounts[skill] = (skillCounts[skill] || 0) + 1; }));
    const needCounts = {};
    cits.forEach(cit => (cit.needs || []).forEach(need => { needCounts[need] = (needCounts[need] || 0) + 1; }));

    res.json({ skillCounts, needCounts });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// --- Issues (geo-tagged) ---
expressApp.get('/api/issues', async (req, res) => {
  try {
    res.json(issues);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch issues' });
  }
});

expressApp.post('/api/issues', async (req, res) => {
  try {
    const { title, description, category, priority, location, address, photos } = req.body || {};
    if (!title || !description || !category || !priority) {
      return res.status(400).json({ error: 'title, description, category, and priority are required' });
    }
    const id = generateId('issue-');
    const issue = {
      id,
      title,
      description,
      category,
      priority,
      location: location || '',
      address: address || '',
      photos: Array.isArray(photos) ? photos : [],
      status: 'pending',
      createdAt: Date.now()
    };
    issues.unshift(issue);
    res.status(201).json(issue);
  } catch (e) {
    res.status(500).json({ error: 'Failed to create issue' });
  }
});

// --- Issue auto-suggestion (image/location heuristics) ---
expressApp.post('/api/issue-suggest', async (req, res) => {
  try {
    const { photos = [], location = '', address = '', description = '' } = req.body || {};
    const text = `${address} ${description}`.toLowerCase();
    let suggestions = [];

    function addSuggestion(category, reason, confidence) {
      suggestions.push({ category, reason, confidence });
    }

    if (/pothole|road|asphalt|traffic|bus|metro|train/.test(text) || /bus|metro|train|station|stop/i.test(address)) {
      addSuggestion('transportation', 'Keywords related to road/traffic/transport detected', 0.85);
    }
    if (/streetlight|light|lamp|electric|wiring|signal/.test(text)) {
      addSuggestion('infrastructure', 'Lighting/electrical keywords detected', 0.82);
    }
    if (/water|leak|sewage|pipe|drain/.test(text)) {
      addSuggestion('utilities', 'Water/sewage/pipe keywords detected', 0.8);
    }
    if (/garbage|trash|waste|pollution|smog|air|noise/.test(text)) {
      addSuggestion('environment', 'Environment/waste/pollution keywords detected', 0.78);
    }
    if (/accident|crime|fire|danger|unsafe|violence/.test(text)) {
      addSuggestion('safety', 'Public safety emergency keywords detected', 0.88);
    }

    // Heuristic based on image filename/URL hints
    const photoHints = Array.isArray(photos) ? photos.join(' ').toLowerCase() : '';
    if (photoHints.includes('pothole') || photoHints.includes('road')) {
      addSuggestion('transportation', 'Image hint suggests road condition', 0.7);
    }
    if (photoHints.includes('garbage') || photoHints.includes('trash')) {
      addSuggestion('environment', 'Image hint suggests waste management', 0.7);
    }

    if (suggestions.length === 0) {
      addSuggestion('other', 'No strong signals detected; defaulting to other', 0.4);
    }

    // Deduplicate by category keeping highest confidence
    const bestByCategory = Object.values(
      suggestions.reduce((acc, s) => {
        if (!acc[s.category] || acc[s.category].confidence < s.confidence) acc[s.category] = s;
        return acc;
      }, {})
    ).sort((a, b) => b.confidence - a.confidence);

    res.json({ suggestions: bestByCategory.slice(0, 3) });
  } catch (e) {
    res.status(500).json({ error: 'Failed to suggest category' });
  }
});

// --- Blockchain Payments Endpoints ---
expressApp.get('/api/payments', async (req, res) => {
  try {
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

expressApp.post('/api/payments', async (req, res) => {
  try {
    const { from, to, amount, status, txHash } = req.body;
    if (!from || !to || !amount) {
      return res.status(400).json({ error: 'from, to, and amount are required' });
    }
    const id = generateId('pay-');
    const payment = { id, from, to, amount, status: status || 'pending', txHash: txHash || '', timestamp: Date.now() };
    payments.push(payment);
    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add payment' });
  }
});

// --- Sensors & CCTV Endpoints ---
expressApp.get('/api/sensors', async (req, res) => {
  try {
    res.json(sensors);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sensors' });
  }
});

expressApp.post('/api/sensors', async (req, res) => {
  try {
    const { type, value, location, status } = req.body;
    if (!type || value === undefined) {
      return res.status(400).json({ error: 'type and value are required' });
    }
    const id = generateId('sensor-');
    const sensor = { id, type, value, location: location || '', status: status || 'active', timestamp: Date.now() };
    sensors.push(sensor);
    res.status(201).json(sensor);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add sensor' });
  }
});

// --- Professional Verification Endpoints ---
expressApp.get('/api/verifications', async (req, res) => {
  try {
    res.json(verifications);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch verifications' });
  }
});

expressApp.post('/api/verifications', async (req, res) => {
  try {
    const { professionalId, name, documents } = req.body;
    if (!professionalId || !name) {
      return res.status(400).json({ error: 'professionalId and name are required' });
    }
    const id = generateId('ver-');
    const verification = { id, professionalId, name, documents: documents || [], status: 'pending', timestamp: Date.now() };
    verifications.push(verification);
    res.status(201).json(verification);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add verification' });
  }
});

expressApp.patch('/api/verifications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'status is required' });
    }
    const verification = verifications.find(v => v.id === id);
    if (!verification) {
      return res.status(404).json({ error: 'Verification not found' });
    }
    verification.status = status;
    res.json({ id, status });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update verification' });
  }
});

// --- Transport optimization & smart ticketing (demo) ---
expressApp.get('/api/transport', async (req, res) => {
  try {
    // Simulate dynamic adjustments based on sensor traffic data
    const traffic = sensors.find(s => s.type === 'traffic');
    if (traffic && traffic.value > 80) {
      transport.routes = transport.routes.map(r => (
        r.name.includes('Bus') ? { ...r, suggestedAction: 'Add express service due to heavy traffic' } : r
      ));
    }
    res.json(transport);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch transport data' });
  }
});

// --- Engagement: Polls ---
expressApp.get('/api/polls', async (req, res) => {
  try {
    res.json(polls);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch polls' });
  }
});

expressApp.post('/api/polls/:pollId/vote', async (req, res) => {
  try {
    const { pollId } = req.params;
    const { optionId } = req.body || {};
    const poll = polls.find(p => p.id === pollId);
    if (!poll) return res.status(404).json({ error: 'Poll not found' });
    const opt = poll.options.find(o => o.id === optionId);
    if (!opt) return res.status(400).json({ error: 'Invalid option' });
    opt.votes += 1;
    res.json({ ok: true, poll });
  } catch (e) {
    res.status(500).json({ error: 'Failed to vote' });
  }
});

// --- Gamification Leaderboard ---
expressApp.get('/api/gamification/leaderboard', async (req, res) => {
  try {
    const sorted = [...leaderboard].sort((a, b) => b.points - a.points);
    res.json(sorted);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// --- Emergency broadcasts ---
expressApp.get('/api/emergency-broadcasts/active', async (req, res) => {
  try {
    const now = Date.now();
    const active = broadcasts.find(b => b.active && (!b.expiresAt || b.expiresAt > now));
    res.json(active || null);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch broadcast' });
  }
});

expressApp.post('/api/emergency-broadcasts', async (req, res) => {
  try {
    const { message, severity = 'info', ttlMinutes = 120 } = req.body || {};
    if (!message) return res.status(400).json({ error: 'message is required' });
    // deactivate previous active
    broadcasts = broadcasts.map(b => ({ ...b, active: false }));
    const id = generateId('b-');
    const createdAt = Date.now();
    const expiresAt = createdAt + ttlMinutes * 60 * 1000;
    const broadcast = { id, message, severity, active: true, createdAt, expiresAt };
    broadcasts.unshift(broadcast);
    res.status(201).json(broadcast);
  } catch (e) {
    res.status(500).json({ error: 'Failed to create broadcast' });
  }
});

// --- Civic Sentiment Analysis (demo) ---
expressApp.get('/api/sentiment', async (req, res) => {
  try {
    // Simple mock sentiment over recent issues titles/descriptions
    const texts = issues.slice(0, 20).map(i => `${i.title} ${i.description}`.toLowerCase());
    const positives = ['improve', 'fix', 'resolved', 'clean', 'upgrade'];
    const negatives = ['broken', 'pothole', 'delay', 'overcrowd', 'leak'];
    let pos = 0, neg = 0;
    texts.forEach(t => {
      positives.forEach(p => { if (t.includes(p)) pos++; });
      negatives.forEach(n => { if (t.includes(n)) neg++; });
    });
    const total = pos + neg || 1;
    const score = Math.round(((pos - neg) / total) * 100) / 100;
    res.json({ score, pos, neg, total, topTopics: ['roads', 'lighting', 'waste', 'traffic'] });
  } catch (e) {
    res.status(500).json({ error: 'Failed to compute sentiment' });
  }
});

// --- Basic AI Assistant (demo) ---
expressApp.post('/api/assistant', async (req, res) => {
  try {
    const { message = '', language = 'en' } = req.body || {};
    const replies = {
      en: {
        help: 'I can help you report issues, check transport schedules, or vote in polls. Try: "Report streetlight issue" or "Next buses near me".',
        unknown: 'Thanks for your message. I have noted it and will route it to the right service.'
      },
      hi: {
        help: 'मैं आपकी मदद कर सकता हूँ—शिकायत दर्ज करें, परिवहन शेड्यूल देखें या मतदान करें। कोशिश करें: "स्ट्रीटलाइट शिकायत दर्ज करें" या "मेरे पास अगली बस"।',
        unknown: 'धन्यवाद। हमने आपका संदेश दर्ज कर लिया है और संबंधित सेवा को भेज रहे हैं।'
      },
      es: {
        help: 'Puedo ayudarte a reportar problemas, revisar horarios de transporte o votar en encuestas. Intenta: "Reportar luz de calle" o "Próximos buses cerca".',
        unknown: 'Gracias por tu mensaje. Lo he registrado y lo enviaré al servicio adecuado.'
      }
    };
    const pack = replies[language] || replies.en;
    const lower = String(message).toLowerCase();
    let response;
    if (lower.includes('help') || lower.includes('ayuda') || lower.includes('madad') || lower.includes('सहायता')) {
      response = pack.help;
    } else if (lower.includes('bus') || lower.includes('metro') || lower.includes('train')) {
      response = 'Fetching transport data... You can also view schedules on the Authority Dashboard > Transport.';
    } else if (lower.includes('report')) {
      response = 'To report an issue, go to Report Issue and include a photo + location for faster resolution.';
    } else {
      response = pack.unknown;
    }
    res.json({ reply: response });
  } catch (e) {
    res.status(500).json({ error: 'Assistant failed' });
  }
});

// --- Directory: basic CRUD additions for pros/citizens (from previous) ---
expressApp.post('/api/professionals', async (req, res) => {
  try {
    const { name, skills } = req.body;
    if (!name || !skills) {
      return res.status(400).json({ error: 'Name and skills are required' });
    }
    const id = generateId('pro-');
    const professional = { id, name, skills };
    professionals.push(professional);
    res.status(201).json(professional);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add professional' });
  }
});

expressApp.post('/api/citizens', async (req, res) => {
  try {
    const { name, needs } = req.body;
    if (!name || !needs) {
      return res.status(400).json({ error: 'Name and needs are required' });
    }
    const id = generateId('cit-');
    const citizen = { id, name, needs };
    citizens.push(citizen);
    res.status(201).json(citizen);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add citizen' });
  }
});

expressApp.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
