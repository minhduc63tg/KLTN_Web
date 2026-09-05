# Feature modules

Each delivery phase owns its API functions, query keys, schemas, types, hooks, and domain components inside a dedicated folder here. Pages compose those modules; visual components must not call the NestJS API directly.

W1 intentionally contains no domain feature implementation. Authentication starts in W2.
