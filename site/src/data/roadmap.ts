// Marcos do projeto. Fonte: docs/06-roadmap.md. Prazos são estimativas de planejamento.
export interface Milestone {
  id: string;
  name: string;
  months: string;
  indicative: string;
  summary: string;
  delivers: string[];
}

export const MILESTONES: Milestone[] = [
  {
    id: 'M0',
    name: 'Foundation',
    months: 'Months 0–3',
    indicative: 'Jan–Mar 2027',
    summary: 'Public repository, founding decisions, first image of our own booting in a VM.',
    delivers: [
      'Founding ADRs: own base on the Linux kernel, build system, cryptography parameters',
      'Build-system spike decided: Yocto/OpenEmbedded, Buildroot, or our own tool',
      'First own image booting in UEFI with Secure Boot and a virtual TPM, tested in CI',
      'Initial formal specification of the capability model',
    ],
  },
  {
    id: 'M1',
    name: 'Cornerstone',
    months: 'Months 3–12',
    indicative: 'Apr–Dec 2027',
    summary: 'A bootable ISO and installer with layers C0 to C2 working.',
    delivers: [
      'No ambient authority for managed processes (capabilities)',
      'Per-project snapshots, diff and rollback',
      'Measured boot with a sealed disk; signed A/B updates',
      'Hybrid post-quantum identity and signatures',
      'Public demo: a hostile test dependency cannot read secrets, and an agent’s work is undone with one command',
    ],
  },
  {
    id: 'M2',
    name: 'Alpha',
    months: 'Months 12–18',
    indicative: 'Jan–Jun 2028',
    summary: 'Provenance, causality and AI agents as principals. 50 closed testers.',
    delivers: [
      'Reproducible builds checked by third parties; attestations',
      'Event log and queries; single-process replay',
      'AI agents with capabilities, budgets and forked workspaces',
      'Tests on declared physical hardware; external audit begins',
    ],
  },
  {
    id: 'M3',
    name: 'Public beta',
    months: 'Months 18–24',
    indicative: 'Jul–Dec 2028',
    summary: 'Cloister Center, hardware matrix, published audit, bounty program.',
    delivers: [
      'Cloister Center app and editor integration',
      'Independent security and cryptography audit, published in full',
      'Bug bounty program opens',
      'Complete documentation',
    ],
  },
  {
    id: '1.0',
    name: 'Release 1.0',
    months: 'About months 30–36',
    indicative: '2029',
    summary: 'Conditional on the audit result, six months of daily use by the team, and funding.',
    delivers: [
      'Formal reassessment of a smaller trusted base',
      'Stable release for a declared set of x86-64 machines',
    ],
  },
];
