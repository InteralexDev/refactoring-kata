# Notes

## Steps
- [X] Characterize existing grant rules with tests.
- [X] Refactor grant calculation while preserving behavior.
- [X] Add and test CONSORTIUM rules (75%, €400k, ≥2 partners, no waiver).
- [X] Modernize Angular where relevant.
- [ ] Run all tests and verify unchanged visible behavior.

## Decisions & AI
- Extracted grant calculation into a pure function to separate business logic from UI, simplify unit testing without TestBed, and improve maintainability.
- TDD (CONSORTIUM): Following the Red-Green-Refactor approach, I committed failing CONSORTIUM tests before implementation to demonstrate TDD, as highlighted in the job offer.
- Subscription management: added takeUntilDestroyed() to automatically clean up subscriptions when the component is destroyed, preventing memory leaks.
- Replaced track $index with track item.id to improve DOM reuse and rendering stability when lists are filtered or updated.
- AI: GitHub Copilot was used to assist with code refactoring and test generation; AI suggestions reviewed.
