// Camadas da arquitetura. Fonte: docs/03-arquitetura.md.
export const LAYERS = [
  { id: 'C6', name: 'Developer experience', text: 'Cloister Center, CLI, editor integration, per-project local services with TLS, shared deduplicated cache, fleet management for teams.' },
  { id: 'C5', name: 'AI agents as principals', text: 'An agent has explicit capabilities, a budget and a forked copy of the project. It hands you a diff to review, not a finished fact.' },
  { id: 'C4', name: 'Causality', text: 'An append-only, hash-chained record of what ran, what it touched and where it connected. Ask why something broke. Replay a single process exactly.' },
  { id: 'C3', name: 'Provenance', text: 'Reproducible builds and attestations for every artifact. The system image only runs what has a valid attestation.' },
  { id: 'C2', name: 'Transactional state', text: 'Install, run an agent, migrate a database: each is a transaction on the project, with a diff, an atomic commit and a rollback.' },
  { id: 'C1', name: 'Authority', text: 'No ambient authority. A managed process gets only the folder, secret, network destination or device someone explicitly granted.' },
  { id: 'C0', name: 'Foundation', text: 'Immutable image, measured boot, sealed disk, cryptographic identity for people, machines, projects, builds and agents. Hybrid post-quantum cryptography.' },
] as const;

export const PILLARS = [
  { n: '01', title: 'No ambient authority', text: 'Nothing a program does is allowed by default. Every power is granted explicitly, narrowly, and can be revoked.' },
  { n: '02', title: 'A transactional machine', text: 'Changes to a project are transactions. See the diff of everything that changed, then commit or roll back atomically.' },
  { n: '03', title: 'Causality and time travel', text: 'The system records what happened and answers “why did this break”. Failures are reproducible, not anecdotes.' },
  { n: '04', title: 'Provenance or it does not run', text: 'What runs has a verifiable origin: reproducible build, signature and chain of custody.' },
  { n: '05', title: 'AI agents with limits', text: 'An agent is a principal with capabilities, a budget and an audit trail, working on a copy of your project.' },
] as const;
