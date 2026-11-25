# Architecture rules

- Room-conference imports use one shift column in new templates and retain compatibility with legacy two-shift headers so existing spreadsheets remain usable.
- Room-card conference synchronization uses a service-role-only transactional batch RPC; room imports batch total upserts to avoid per-city network round trips and idle timeouts.