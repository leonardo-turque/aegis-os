// Fases do plano de desenvolvimento. Fonte: docs/10-plano-de-desenvolvimento.md e docs/11-fases-detalhadas.md.
// Prazos são estimativas de planejamento; meses contam a partir do início do trabalho financiado.
export interface Phase {
  id: string;
  name: string;
  kind: 'Study' | 'Research' | 'Development' | 'Testing' | 'Security' | 'Adoption' | 'Release';
  months: string;
  gate: string;
  text: string;
}

export const PHASES: Phase[] = [
  { id: 'F0', name: 'Study', kind: 'Study', months: '0–2', gate: 'State of the art per pillar, threat model v1 and developer research published; requirements ranked.', text: 'Learn what exists before building. Interviews and a public survey with developers rank the pains the system must solve.' },
  { id: 'F1', name: 'Research and throwaway prototypes', kind: 'Research', months: '1–4', gate: 'Founding decisions accepted in public records, every spike measured and reproducible, a plan B for each high-risk decision.', text: 'Turn the biggest unknowns into data: build system, kernel, measured boot with post-quantum signatures, capability model, isolation cost, cryptography parameters.' },
  { id: 'F2', name: 'Foundation (C0)', kind: 'Development', months: '3–7', gate: 'Image rebuilt bit for bit by two independent people; boot, sealing and signed hybrid updates tested in CI for 30 straight days.', text: 'Our own immutable image, measured boot, sealed disk, A/B updates, and hybrid post-quantum signatures from the first image.' },
  { id: 'F3', name: 'Authority and state (C1, C2)', kind: 'Development', months: '5–12', gate: 'Malicious-dependency suite passes with no known escape; public rollback demo reproducible; the team works inside the system.', text: 'The capability broker, the project capsule, dependency quarantine, the secret broker, and transactions with rollback. Daily use by the team begins.' },
  { id: 'F4', name: 'Closed alpha (C3, C4, C5)', kind: 'Testing', months: '12–18', gate: 'Provenance checked by third parties, causal queries answer seeded failures, hostile-agent suite passes, 50 testers for 8 weeks.', text: 'Provenance and attestations, the causal record and “why did this break”, and AI agents as principals. 50 closed testers on declared hardware.' },
  { id: 'F5', name: 'Developer experience (C6)', kind: 'Development', months: '15–22', gate: 'Zero security configuration needed to start, measured with at least 15 developers outside the team.', text: 'AEGIS Center, CLI, editor integration, team onboarding, and the developer features that make the system feel like home.' },
  { id: 'F6', name: 'Audit, hardening and proof', kind: 'Security', months: '16–24', gate: 'Independent audit and cryptography review published in full; critical and high findings fixed and retested.', text: 'External security and cryptography review, wider formal verification, red-team exercise, long-running fuzzing. Never the thing we cut.' },
  { id: 'F7', name: 'Public beta', kind: 'Testing', months: '18–24', gate: 'Install, update and escape metrics met for 8 straight weeks; bug bounty open.', text: 'Public ISO for a declared hardware matrix, update channels, bug bounty, community support.' },
  { id: 'F8', name: 'Application: real-team pilots', kind: 'Adoption', months: '24–30', gate: 'Pilots finished and results published, including what did not work.', text: 'Open-source maintainers, agent-heavy product teams, security-sensitive teams and consultancies use it for real work. Not covered by the US$500,000 goal.' },
  { id: 'F9', name: 'Release 1.0 and sustainment', kind: 'Release', months: '30–36', gate: 'Every 1.0 criterion measured, audit resolved, sustainment funded. If any fails, 1.0 does not ship.', text: 'Frozen formats, a published support policy, a formal look at a smaller trusted base, and a plan to keep the distribution alive.' },
];
