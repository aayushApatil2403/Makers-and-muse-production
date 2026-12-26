# Migration gate

No SQLite file found in this workspace. The previous API, tests and React adapter are preserved under server/legacy. Do not start both APIs. Check the original host for ../.makers-muse.sqlite and any alternate paths before cutover. Stop writes, take a SQLite online backup to encrypted storage outside Git, run integrity_check on the copy and compare counts. Keep the original read-only. Never import browser demo records or session tokens.

Rehearse on isolated data. Resolve duplicate addresses with proof of ownership, invite users to verify email and reset passwords, link phones anew, map legacy IDs to verified Firebase UIDs and reconcile dependent records before switching traffic. Never inherit admin privileges. Roll back by stopping new writes and reconciling the delta before routing back. No migration has run.

Before launch budget for scheduled Firestore backups, separate Auth export with restricted access and S3 versioning. Test restore into isolation, compare balances, UTR uniqueness and inventory before reopening writes. Agree retention and recovery objectives first.
