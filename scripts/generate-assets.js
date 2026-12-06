import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const mediaDir = path.resolve(__dirname, '../public/media');

if (!fs.existsSync(mediaDir)) {
  fs.mkdirSync(mediaDir, { recursive: true });
}

const projects = [
  { name: 'imdb-clone-demo', title: 'IMDb Clone', subtitle: '10K+ Movies · Redux · Firebase Auth', accent: '#F59E0B', icon: '🎬' },
  { name: 'fitzone-demo', title: 'FitZone Gym Website', subtitle: '9-Page App · GSAP · 98% Mobile', accent: '#2DD4BF', icon: '⚡' },
  { name: 'animebook-demo', title: 'AnimeBook Explorer', subtitle: '5K+ Titles · Infinite Scroll · 99.5% Uptime', accent: '#8B5CF6', icon: '⛩️' },
  { name: 'trackexpense-demo', title: 'Track My Expense', subtitle: 'MERN Stack · MongoDB Aggregation · Charts', accent: '#F59E0B', icon: '💳' },
  { name: 'vault-demo', title: 'Vault Secure Storage', subtitle: 'Client-Side Hashing · AES-256', accent: '#2DD4BF', icon: '🔒' },
  { name: 'harigurus-demo', title: 'Harigurus Mentoring', subtitle: 'Ed-Tech Mentorship Platform', accent: '#F59E0B', icon: '🎓' },
  { name: 'eazygrad-demo', title: 'EazyGrad Abroad', subtitle: 'University Admissions & Consultation', accent: '#8B5CF6', icon: '✈️' },
  { name: 'webdev-demo', title: 'Web Dev English', subtitle: 'Interactive Coding & English Vocabulary', accent: '#2DD4BF', icon: '📖' },
  { name: 'moneyarjan-demo', title: 'Money Arjan Solutions', subtitle: 'Financial Advisory & Loan Calculators', accent: '#F59E0B', icon: '📈' },
  { name: 'pioneer-demo', title: 'Pioneer Digital', subtitle: 'Creative Marketing & Growth Agency', accent: '#8B5CF6', icon: '🚀' },
  { name: 'upisathi-demo', title: 'UPI Sathi', subtitle: 'Fintech Dispute Resolution PWA', accent: '#2DD4BF', icon: '🛡️' },
];

projects.forEach((p) => {
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%">
  <defs>
    <linearGradient id="bg-${p.name}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0E0E12" />
      <stop offset="60%" stop-color="#141418" />
      <stop offset="100%" stop-color="#1E1E26" />
    </linearGradient>
    <linearGradient id="glow-${p.name}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.25" />
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0.0" />
    </linearGradient>
  </defs>
  
  <rect width="800" height="500" fill="url(#bg-${p.name})" />
  
  <!-- Subtle Grid -->
  <g opacity="0.07" stroke="#FFFFFF" stroke-width="1">
    <line x1="0" y1="100" x2="800" y2="100"/>
    <line x1="0" y1="200" x2="800" y2="200"/>
    <line x1="0" y1="300" x2="800" y2="300"/>
    <line x1="0" y1="400" x2="800" y2="400"/>
    <line x1="200" y1="0" x2="200" y2="500"/>
    <line x1="400" y1="0" x2="400" y2="500"/>
    <line x1="600" y1="0" x2="600" y2="500"/>
  </g>

  <!-- Accent Glow -->
  <circle cx="400" cy="220" r="220" fill="url(#glow-${p.name})" />

  <!-- App Card Preview Mockup -->
  <rect x="60" y="50" width="680" height="400" rx="14" fill="#14141A" stroke="rgba(255,255,255,0.1)" stroke-width="1" />
  
  <!-- Top App Navigation Bar -->
  <rect x="60" y="50" width="680" height="50" rx="14" fill="#1A1A22" />
  <circle cx="95" cy="75" r="5" fill="#EF4444" opacity="0.8"/>
  <circle cx="115" cy="75" r="5" fill="#F59E0B" opacity="0.8"/>
  <circle cx="135" cy="75" r="5" fill="#10B981" opacity="0.8"/>
  
  <rect x="260" y="63" width="280" height="24" rx="6" fill="#0E0E12" stroke="rgba(255,255,255,0.06)" />
  <text x="400" y="79" fill="#71717A" font-family="'JetBrains Mono', monospace" font-size="11" text-anchor="middle">https://${p.name.replace('-demo', '')}.debanshu.dev</text>

  <!-- Central Visual Container -->
  <g transform="translate(400, 230)">
    <circle cx="0" cy="-20" r="44" fill="${p.accent}" fill-opacity="0.12" stroke="${p.accent}" stroke-width="1.5" />
    <text x="0" y="-8" font-size="34" text-anchor="middle">${p.icon}</text>
    
    <text x="0" y="50" fill="#FFFFFF" font-family="'Space Grotesk', sans-serif" font-weight="700" font-size="24" text-anchor="middle">${p.title}</text>
    <text x="0" y="78" fill="#A1A1AA" font-family="'Inter', sans-serif" font-size="13" text-anchor="middle">${p.subtitle}</text>
    
    <!-- Code pill badge -->
    <rect x="-100" y="105" width="200" height="28" rx="14" fill="rgba(255,255,255,0.05)" stroke="${p.accent}" stroke-width="1" />
    <text x="0" y="123" fill="${p.accent}" font-family="'JetBrains Mono', monospace" font-weight="600" font-size="11" text-anchor="middle">● READY_FOR_PREVIEW</text>
  </g>
</svg>`;

  fs.writeFileSync(path.join(mediaDir, `${p.name}.svg`), svgContent);
  fs.writeFileSync(path.join(mediaDir, `${p.name}.jpg`), svgContent); // For browser img tags fallback
});

console.log('✓ All placeholder demo assets created in public/media/');
