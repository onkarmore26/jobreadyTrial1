const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const OMNI_API_URL = 'https://sevasathi.online:3000/v1/chat/completions';
const OMNI_API_KEY = 'sk-e520a1a725e3914a-8ba3f3-737d25a7';
const OMNI_MODEL = 'hermes-smart';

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

// Call Omni API with timeout and fallback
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
        messages: [
          { role: 'system', content: prompt },
          { role: 'user', content: userBio }
        ],
        temperature: 0.85,
        max_tokens: 300
      })
    });

    clearTimeout(timeout);

    const rawText = await response.text();
    
    // Try parsing as normal JSON
    try {
      const data = JSON.parse(rawText);
      if (data.choices?.[0]?.message?.content) {
        return data.choices[0].message.content.trim();
      }
    } catch (_) {
      // If SSE chunks returned, extract delta contents
      const matches = rawText.match(/"content":"([^"]+)"/g);
      if (matches && matches.length > 0) {
        const assembled = matches.map(m => m.replace(/"content":"/, '').replace(/"$/, '')).join('');
        if (assembled.length > 20) {
          return assembled.replace(/\\n/g, '\n').replace(/\\"/g, '"');
        }
      }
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
