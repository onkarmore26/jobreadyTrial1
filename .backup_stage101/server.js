const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const OMNI_API_URL = 'https://sevasathi.online:3000/v1/chat/completions';
const OMNI_API_KEY = 'sk-e520a1a725e3914a-8ba3f3-737d25a7';
const OMNI_MODEL = 'vocalo-smart';

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.mp4': 'audio/mp4',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.webm': 'audio/webm',
  '.ico': 'image/x-icon'
};

// Fallback intelligent answers for offline / timeout resilience
function getSmartFallbackAnswer(query) {
  const q = (query || '').toLowerCase();
  if (q.includes('phase 1') || q.includes('clarity') || q.includes('mindset')) {
    return `<p><strong>Phase 1 (25 Days)</strong> focuses on career clarity and daily habits:</p><ul><li><strong>1-on-1 Psychometric Audit:</strong> Unpack your innate strengths and communication style.</li><li><strong>Habit Loop Architecture:</strong> Build unshakeable daily execution routines.</li><li><strong>90-Day Personalized Blueprint:</strong> Step-by-step roadmap before writing code or taking tutorials.</li></ul><p class="mb-0 text-muted"><i class="fas fa-check-circle text-accent me-1"></i> Outcome: Zero self-doubt, total direction, and high-energy accountability.</p>`;
  }
  if (q.includes('phase 2') || q.includes('ai tool') || q.includes('prompt') || q.includes('tool')) {
    return `<p><strong>Phase 2 (60 Days)</strong> is practical, AI-driven hands-on mastery:</p><ul><li><strong>Modern AI Workflows:</strong> Practical prompt architecture, Cursor, Copilot, and automation tools.</li><li><strong>Production Architecture:</strong> Building scalable client apps and ops infrastructure.</li><li><strong>3 Verified Deliverables:</strong> Production-grade proof-of-work for employers.</li></ul><p class="mb-0 text-muted"><i class="fas fa-check-circle text-accent me-1"></i> Outcome: Industry execution speed with AI multiplication.</p>`;
  }
  if (q.includes('gig') || q.includes('paid') || q.includes('stipend') || q.includes('phase 3')) {
    return `<p><strong>Phase 3 (Months 3–12)</strong> turns training into paid revenue:</p><ul><li><strong>Live Corporate Pods:</strong> Assigned to verified company briefs with partner startups.</li><li><strong>Paid Freelance Pipeline:</strong> High-ticket contract closing (₹15k–₹50k/mo avg).</li><li><strong>Verified Referrals:</strong> Direct introductions to founders and hiring managers.</li></ul><p class="mb-0 text-muted"><i class="fas fa-check-circle text-accent me-1"></i> Outcome: Real stipends and verifiable experience.</p>`;
  }
  return `<p><strong>JobReady</strong> transforms ambitious students and professionals into high-earning, AI-fluent leaders through our 3-phase framework:</p><ul><li><strong>Phase 1 (25 Days):</strong> Psychometric career clarity &amp; daily habit loops.</li><li><strong>Phase 2 (60 Days):</strong> Hands-on AI tool workflows &amp; 3 portfolio deliverables.</li><li><strong>Phase 3 (Months 3–12):</strong> Live corporate pods, paid freelance gigs, and direct founder introductions.</li></ul><p class="mb-0 text-muted">Book a 100% Free 30-Min Diagnostic call to map your exact personalized pathway.</p>`;
}

// Call Vocalo Smart LLM API for JobReady Knowledge Hub
async function callJobReadyAi(userQuery) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  const systemPrompt = `You are the official AI Career Advisor for JobReady (jobready.in).
JobReady is a 3-phase career movement:
- Phase 1 (25 Days): 1-on-1 Psychometric Profile Audit, habit loop engineering, and personalized 90-day career blueprint.
- Phase 2 (60 Days): Practical AI tools & workflows (Cursor, Copilot, prompt engineering, automation, no-code/full-stack) & building 3 verified portfolio projects.
- Phase 3 (Months 3–12): Live corporate pods with partner companies, paid freelance gigs (₹15k–₹50k/mo avg), verified recommendations, and direct founder intros.
- Open to all backgrounds: Non-technical (Commerce, Arts, Management) and Technical. Zero prior coding needed.
- 1-on-1 Mentorship: Weekly private reviews with VP mentors and 24/7 Discord tribe.
- Evaluation: 100% Free 30-Min Diagnostic Career Evaluation.

Guidelines:
- Answer the visitor's question warmly, clearly, and concisely in 70-130 words.
- Use clean HTML formatting: <p> for paragraphs, <strong> for emphasis, and <ul><li> for lists.
- Directly address their question with specific JobReady solutions.
- Conclude with an encouraging line inviting them to book a free strategy session.`;

  try {
    const response = await fetch(OMNI_API_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OMNI_API_KEY}`
      },
      body: JSON.stringify({
        model: OMNI_MODEL,
        stream: false,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userQuery }
        ],
        temperature: 0.7,
        max_tokens: 350
      })
    });

    clearTimeout(timeout);

    const data = await response.json();
    if (data.choices?.[0]?.message?.content) {
      let content = data.choices[0].message.content.trim();
      // If content isn't wrapped in HTML, format paragraphs and line breaks cleanly
      if (!content.startsWith('<p>') && !content.startsWith('<ul>')) {
        content = content
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>')
          .replace(/\n\n/g, '</p><p>')
          .replace(/\n/g, '<br>');
        content = `<p>${content}</p>`;
      }
      return content;
    }

    return getSmartFallbackAnswer(userQuery);
  } catch (err) {
    clearTimeout(timeout);
    console.log('[AI Chat API Fallback triggered]:', err.message);
    return getSmartFallbackAnswer(userQuery);
  }
}

// Fallback intelligent ATS analysis
function getSmartFallbackAts(resumeText, targetRole) {
  const role = targetRole || 'Tech & AI Roles';
  const words = (resumeText || '').split(/\s+/).length;
  const score = Math.min(82, Math.max(48, Math.round(words * 0.35 + 40)));
  return {
    score: score,
    grade: score >= 75 ? 'B+' : score >= 60 ? 'C+' : 'D',
    summary: `Your profile shows foundational capability for ${role}, but lacks quantifiable 2026 impact metrics, production AI workflows, and live client deliverables.`,
    matchedKeywords: ['Communication', 'Project Execution', 'Problem Solving', 'Team Collaboration'],
    missingKeywords: ['AI Workflows (Cursor/Copilot)', 'Quantified ROI / Latency Metrics', 'Production Cloud Deployments', 'Live Client Pod Deliverables'],
    improvements: [
      'Rewrite standard bullet points using the Google XYZ impact formula (Accomplished [X] as measured by [Y], by doing [Z]).',
      'Integrate modern AI workflow toolchains (Cursor, Copilot, prompt architecture) to demonstrate 2026 market fluency.',
      'Replace academic toy projects with verified production deliverables built with real client requirements.'
    ],
    enhancedBullets: [
      {
        before: "Responsible for building web components and backend features.",
        after: "Engineered scalable responsive frontend components and optimized RESTful API routes, improving page load speed by 28% for 1,200+ monthly users."
      },
      {
        before: "Assisted team members in project development and bug fixing.",
        after: "Collaborated in an agile sprint pod of 4, automating testing pipelines and resolving 25+ critical pull request blockers ahead of release deadline."
      }
    ]
  };
}

// Call Vocalo Smart LLM API for ATS Resume Scanner
async function callJobReadyAtsScanner(resumeText, targetRole) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 16000);

  const role = targetRole || 'Software & AI Developer';
  const systemPrompt = `You are a Senior Silicon Valley Tech Recruiter and AI ATS Resume Parser.
Analyze the user's resume for the target role: "${role}".
Evaluate against 2026 hiring benchmarks (AI fluency, measurable impact, ATS keyword density, concise bullets).

You MUST respond with a VALID JSON OBJECT ONLY (no markdown backticks, no text before or after).
The JSON object must follow this exact schema:
{
  "score": <number between 15 and 95>,
  "grade": "<A+ | A | B+ | B | C | D | F>",
  "summary": "<2-3 sentence executive assessment>",
  "matchedKeywords": ["<keyword1>", "<keyword2>", "<keyword3>", "<keyword4>"],
  "missingKeywords": ["<missing1>", "<missing2>", "<missing3>", "<missing4>", "<missing5>"],
  "improvements": ["<actionable recommendation 1>", "<actionable recommendation 2>", "<actionable recommendation 3>"],
  "enhancedBullets": [
    {
      "before": "<a weak phrase extracted from or based on user's resume>",
      "after": "<a rewritten high-impact ATS bullet point with metrics and strong action verbs>"
    },
    {
      "before": "<another weak phrase>",
      "after": "<another rewritten high-impact bullet point>"
    }
  ]
}`;

  try {
    const response = await fetch(OMNI_API_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OMNI_API_KEY}`
      },
      body: JSON.stringify({
        model: OMNI_MODEL,
        stream: false,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Target Role: ${role}\n\nResume Content:\n${resumeText}` }
        ],
        temperature: 0.4,
        max_tokens: 700
      })
    });

    clearTimeout(timeout);

    const data = await response.json();
    if (data.choices?.[0]?.message?.content) {
      let raw = data.choices[0].message.content.trim();
      // Remove markdown code fence if present
      raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
      try {
        const parsedJson = JSON.parse(raw);
        if (typeof parsedJson.score === 'number') {
          return parsedJson;
        }
      } catch (jsonErr) {
        console.log('[ATS JSON parse attempt fallback]:', jsonErr.message);
      }
    }

    return getSmartFallbackAts(resumeText, targetRole);
  } catch (err) {
    clearTimeout(timeout);
    console.log('[AI ATS Scanner Fallback triggered]:', err.message);
    return getSmartFallbackAts(resumeText, targetRole);
  }
}

// Fallback intelligent roasts for offline / timeout resilience
function getSmartFallbackRoast(bio) {
  const lower = (bio || '').toLowerCase();
  if (lower.includes('student') || lower.includes('college') || lower.includes('mern') || lower.includes('html')) {
    return `💀 **The Roast:** Learning MERN/HTML in 2026 expecting 20 LPA? Even browser dev tools have more intelligence than standard tutorial projects! Building another To-Do list isn't getting you hired.\n\n💡 **Reality Check:** Tech hiring in 2026 demands AI agents, production cloud deployments, and verified client deliverables.\n\n🚀 **The Fix:** Book a JobReady counseling session to build production-grade AI applications that recruiters fight over.`;
  }
  if (lower.includes('apply') || lower.includes('resume') || lower.includes('reject') || lower.includes('job')) {
    return `💀 **The Roast:** Spraying 200 identical resumes into ATS black holes and wondering why recruiters ghost you? You're treating job hunting like a lottery ticket instead of high-value consulting!\n\n💡 **Reality Check:** Top companies don't look at PDFs; they look at live URLs, open-source commits, and verified portfolio impact.\n\n🚀 **The Fix:** Connect 1-on-1 with a JobReady senior mentor to revamp your profile from generic applicant to in-demand specialist.`;
  }
  if (lower.includes('freelance') || lower.includes('fiverr') || lower.includes('upwork') || lower.includes('client')) {
    return `💀 **The Roast:** Competing with 50,000 bots on freelance bidding sites for $10 gigs is the fastest route to burnout. You're pricing yourself like commodities!\n\n💡 **Reality Check:** High-ticket retainers come from proprietary AI workflow automation and direct founder outreach.\n\n🚀 **The Fix:** Get the JobReady client pipeline playbook in your free strategy session.`;
  }
  return `💀 **The Roast:** That career roadmap has more bugs than a first-year Python script! You're working twice as hard on skills that AI automated six months ago.\n\n💡 **Reality Check:** The market only rewards engineers who leverage AI workflows and build end-to-end full-stack systems.\n\n🚀 **The Fix:** Schedule your free 1-on-1 JobReady session to get an unfair advantage.`;
}

// Call Omni API for Career Roaster
async function callOmniRoaster(userBio) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  const prompt = `You are the JobReady AI Career Roaster — a hilarious, witty, brutally honest tech mentor.
Roast the user's career plan/resume/goal in 2 punchy, hilarious sentences (use 💀 The Roast:).
Then give 1 sharp, modern 2026 tech reality check (use 💡 Reality Check:).
Then finish with 1 motivating line encouraging them to get guided mentorship with JobReady (use 🚀 The Fix:).
Keep total response under 100 words. Format with emojis.`;

  try {
    const response = await fetch(OMNI_API_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OMNI_API_KEY}`
      },
      body: JSON.stringify({
        model: OMNI_MODEL,
        stream: false,
        messages: [
          { role: 'system', content: prompt },
          { role: 'user', content: userBio }
        ],
        temperature: 0.85,
        max_tokens: 300
      })
    });

    clearTimeout(timeout);

    const data = await response.json();
    if (data.choices?.[0]?.message?.content) {
      return data.choices[0].message.content.trim();
    }

    return getSmartFallbackRoast(userBio);
  } catch (err) {
    clearTimeout(timeout);
    console.log('[AI Roaster Fallback triggered]:', err.message);
    return getSmartFallbackRoast(userBio);
  }
}

const server = http.createServer(async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API Endpoint: /api/ats-check (Live AI ATS Resume Scanner)
  if (req.url === '/api/ats-check' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
      try {
        const parsed = JSON.parse(body || '{}');
        const resumeText = (parsed.resumeText || parsed.resume || parsed.text || '').trim();
        const targetRole = (parsed.targetRole || parsed.role || 'Software & AI Developer').trim();

        if (!resumeText || resumeText.length < 15) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: 'Please paste at least 1-2 sentences of your resume or project experience.' }));
          return;
        }

        const report = await callJobReadyAtsScanner(resumeText, targetRole);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=UTF-8' });
        res.end(JSON.stringify({ success: true, report }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'Server error analyzing ATS resume.' }));
      }
    });
    return;
  }

  // API Endpoint: /api/chat (Live LLM AI Knowledge Hub)
  if (req.url === '/api/chat' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
      try {
        const parsed = JSON.parse(body || '{}');
        const query = (parsed.query || parsed.prompt || parsed.message || '').trim();

        if (!query) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: 'Please provide a question.' }));
          return;
        }

        const answer = await callJobReadyAi(query);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=UTF-8' });
        res.end(JSON.stringify({ success: true, answer, query }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'Server error processing AI chat.' }));
      }
    });
    return;
  }

  // API Endpoint: /api/roast
  if (req.url === '/api/roast' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
      try {
        const parsed = JSON.parse(body || '{}');
        const userBio = (parsed.userBio || parsed.bio || '').trim();

        if (!userBio) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: 'Please enter your career summary, resume headline, or goal.' }));
          return;
        }

        const roast = await callOmniRoaster(userBio);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=UTF-8' });
        res.end(JSON.stringify({ success: true, roast }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'Server error processing roast.' }));
      }
    });
    return;
  }

  // Static File Serving
  let reqUrl = req.url.split('?')[0];
  let safePath = path.normalize(decodeURIComponent(reqUrl)).replace(/^(\.\.[\/\\])+/, '');
  if (safePath === '/' || safePath === '\\' || safePath === '.') {
    safePath = 'index.html';
  }
  let filePath = path.join(__dirname, safePath);

  fs.stat(filePath, (err, stats) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=UTF-8' });
      res.end('404 Not Found');
      return;
    }

    if (stats.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
      try {
        stats = fs.statSync(filePath);
      } catch (_) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=UTF-8' });
        res.end('404 Not Found');
        return;
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const totalSize = stats.size;

    // Handle HTTP Range requests for smooth audio & video streaming
    const range = req.headers.range;
    if (range && (ext === '.mp3' || ext === '.mp4' || ext === '.m4a' || ext === '.wav' || ext === '.webm' || ext === '.ogg')) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;
      const chunkSize = (end - start) + 1;
      const fileStream = fs.createReadStream(filePath, { start, end });

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${totalSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
        'Cache-Control': 'no-cache'
      });
      fileStream.pipe(res);
      return;
    }

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=UTF-8' });
        res.end('500 Internal Server Error');
        return;
      }
      res.writeHead(200, {
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
        'Content-Length': Buffer.byteLength(content),
        'Cache-Control': 'no-cache'
      });
      res.end(content);
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`JobReady Live Server & AI Roaster API running at http://localhost:${PORT}/`);
});
