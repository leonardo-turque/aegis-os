// Gera um certificado de doador em SVG.
// Uso: node scripts/certificate.mjs --name "Nome" --tier "Early Access" [--id CLOISTER-XXXX] [--date 2027-01-31] [--out out/]
import { writeFileSync, mkdirSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, v, i, a) => (v.startsWith('--') ? [...acc, [v.slice(2), a[i + 1]]] : acc), []),
);
const name = args.name;
const tier = args.tier;
if (!name || !tier) {
  console.error('Uso: node scripts/certificate.mjs --name "Nome" --tier "Donor|Early Access|Ambassador|Founding Ambassador" [--id ID] [--date AAAA-MM-DD] [--out pasta]');
  process.exit(1);
}
const id = args.id ?? `CLOISTER-${randomBytes(5).toString('hex').toUpperCase()}`;
const date = args.date ?? new Date().toISOString().slice(0, 10);
const out = args.out ?? 'out';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

const MARK = 'M441 687C393.4 683.5 345.3 665.6 309.5 638.1C297.6 629 285.7 617.6 269.7 599.7C244.3 571.5 228.7 557 209 543.3C175.2 519.8 138.5 504.3 96.5 495.9C82.1 493 78.6 492 82.5 492C86.2 492 108 486.7 120 482.8C161.5 469.4 194.8 450 222.4 423.1C247 399 257.6 384.3 290 328.5C315 285.4 337 259.3 367.3 236.6C397 214.4 437.3 198.2 484.4 189.6C501.7 186.4 502.5 186.4 504.6 189.5C506.2 192 506.2 192.6 504 201.3C495.4 236.7 477.1 269.7 452.4 294.4C435.4 311.4 423.5 318.9 380.5 340C346 356.9 332.1 364.5 316.5 375.1C282.2 398.5 267 421.5 267 449.9C267.1 478.5 284.2 504.3 316.3 523.9C328.4 531.3 343 538 366 547C401.1 560.6 417.7 569.7 433 583.4C455.3 603.5 469.7 628.7 479 663.4C482.5 676.5 483.1 683.3 481 685.5C479.1 687.3 456.5 688.2 441 687ZM6.1 473.4C3.8 471.7 3.7 471.6 4.3 458.6C5.5 429.5 14.2 403.4 28.9 384.8C39.2 371.8 53.3 361.5 70.8 354.4C81.9 349.9 82.5 349.7 114.3 342C190.9 323.3 237.5 293.1 273.5 239C284 223.3 290.5 211.3 304 183C326.7 135.2 343.4 109.7 368 84.9C390.6 62.1 413.6 47.1 446.5 33.7C466.9 25.4 504.5 13.9 533.8 6.9C554.7 2 554.8 2.1 550.9 21.3C547.9 36.5 542.8 50.7 534.5 67.5C520.2 96.5 503.5 116.8 478.5 135.6C467.2 144.1 455.9 150.5 431.5 162.4C378.7 188.3 349.5 208.3 319.3 239.3C298.1 261.1 282.2 282.9 258 323.5C237.5 357.9 223.1 378 207.1 394.3C165 437.6 109.5 462.6 34.7 471.9C7.8 475.3 8.7 475.2 6.1 473.4Z';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1131" width="1600" height="1131" font-family="Inter, Helvetica, Arial, sans-serif">
  <rect width="1600" height="1131" fill="#F2F2F2"/>
  <rect x="48" y="48" width="1504" height="1035" fill="none" stroke="#202830" stroke-width="2"/>
  <g transform="translate(120 120) scale(0.12)" fill="#202830" fill-rule="evenodd"><path d="${MARK}"/></g>
  <text x="215" y="178" font-size="30" font-weight="650" letter-spacing="6" fill="#202830">Cloister</text>
  <text x="120" y="400" font-size="26" font-weight="600" letter-spacing="4" fill="#63696e">CERTIFICATE OF SUPPORT</text>
  <text x="120" y="500" font-size="30" fill="#202830">This certifies that</text>
  <text x="120" y="620" font-size="84" font-weight="600" letter-spacing="-2" fill="#202830">${esc(name)}</text>
  <text x="120" y="710" font-size="30" fill="#202830">supported the development of Cloister as</text>
  <text x="120" y="790" font-size="48" font-weight="600" fill="#202830">${esc(tier)}</text>
  <line x1="120" y1="900" x2="1480" y2="900" stroke="#b3b5b8" stroke-width="1"/>
  <text x="120" y="960" font-size="22" fill="#555b61">Date</text>
  <text x="120" y="1000" font-size="28" fill="#202830">${esc(date)}</text>
  <text x="520" y="960" font-size="22" fill="#555b61">Verification number</text>
  <text x="520" y="1000" font-size="28" font-family="ui-monospace, Menlo, monospace" fill="#202830">${esc(id)}</text>
  <text x="1480" y="1000" font-size="22" text-anchor="end" fill="#555b61">A Caedral project</text>
</svg>
`;
mkdirSync(out, { recursive: true });
const file = join(out, `${id}.svg`);
writeFileSync(file, svg);
console.log(file);
