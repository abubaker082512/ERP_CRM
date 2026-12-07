---
trigger: always_on
---

# Codebase Tracker & Feature Documentation Rule

1. **Read Docs First**: At the start of any feature audit, architecture question, or modification task in `d:\ERP_CRM`, read `docs/CODEBASE_TRACKER.md` (and `docs/BERAXIS_15_INDUSTRIES_FEATURES.md` for subscription/industry capability questions) first instead of performing broad repository-wide searches.
2. **Keep Docs Synchronized**: Whenever you add, rename, or significantly update any route (`app/**`), API endpoint (`app/api/**`), library module (`lib/**`), industry capability, or cluster collection:
   - Update `docs/CODEBASE_TRACKER.md` (tables + Section 7 Update Log).
   - Update `docs/BERAXIS_15_INDUSTRIES_FEATURES.md` if subscription or industry-level features changed.
