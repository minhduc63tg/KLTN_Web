# Feature modules

Each delivery phase owns its API functions, query keys, schemas, types, hooks, and domain components inside a dedicated folder here. Pages compose those modules; visual components must not call the NestJS API directly.

W2 adds authentication and user-profile modules. W3 adds owner-scoped partner
management. Contract management starts in W4. Stage 5 integration is split
between `blockchain` for authenticated anchoring/verification and `qr` for
publication plus unauthenticated public verification.
