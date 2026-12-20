// Programa de apoio. Fonte: docs/07-financiamento.md e docs/08-programa-de-apoio.md.
// Ajuste aqui valores, níveis e links. Nada é exibido como arrecadado além do que estiver em `raised`.
// A todos os níveis fixos é somado 5% no checkout (linha "Taxes and payment fees") para impostos e taxas da Stripe.
export const FEE_PERCENT = 5;

export const GOAL_USD = 500_000;

// Atualize manualmente a partir do ledger público.
export const RAISED_USD = 0;

// Links de pagamento do Stripe (Payment Links). Vazio = botão desativado.
// Pix só aparece se a conta Stripe for brasileira e o link permitir; confirme no painel do Stripe.
export const PAYMENT_LINKS = {
  donor: 'https://donate.stripe.com/8x2aEX2Kr4MweZRfd4eIw07',
  early: 'https://donate.stripe.com/7sYdR9fxden67xpc0SeIw08',
  ambassador: 'https://donate.stripe.com/7sYeVd70H92M6tl3umeIw09',
  founding: 'https://donate.stripe.com/6oU7sLfxd0wg6tlc0SeIw0a',
  custom: 'https://donate.stripe.com/dRm8wPet96UE04XaWOeIw06',
} as const;

export interface Tier {
  id: keyof typeof PAYMENT_LINKS;
  name: string;
  minUsd: number;
  minBrl: number;
  perks: string[];
}

export const TIERS: Tier[] = [
  { id: 'donor', name: 'Donor', minUsd: 10, minBrl: 50, perks: ['Digital donor certificate with a verification number'] },
  { id: 'early', name: 'Early Access', minUsd: 50, minBrl: 250, perks: ['Donor certificate', 'Builds and features before the public release'] },
  { id: 'ambassador', name: 'Ambassador', minUsd: 250, minBrl: 1250, perks: ['Donor certificate', 'Early access', 'Your name in the Ambassadors Memorial (optional)'] },
  { id: 'founding', name: 'Founding Ambassador', minUsd: 1000, minBrl: 5000, perks: ['Everything in Ambassador', 'A “Founding” mark in the memorial for support given before Milestone M1 is complete'] },
];

export const BUDGET = [
  { name: 'Engineering', usd: 340_000, text: 'About 68 person-months: kernel and OS, security and cryptography, Rust systems, tooling and UX.' },
  { name: 'Audits and formal verification', usd: 70_000, text: 'Independent security and cryptography audits; review of the formal specification.' },
  { name: 'Infrastructure and hardware', usd: 30_000, text: 'CI, artifact storage, physical test machines, TPMs, reproducible builds.' },
  { name: 'Legal, entity and accounting', usd: 20_000, text: 'The legal structure that receives funds, contracts, trademark, reporting.' },
  { name: 'Community, documentation, design', usd: 15_000, text: 'Technical documentation, site, identity, events.' },
  { name: 'Reserve', usd: 25_000, text: 'Contingency.' },
] as const;
