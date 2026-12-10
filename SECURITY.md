# Security policy

## Supported versions

RasOi is currently a single public release. Security fixes are best-effort and may be released only when the maintainers can reproduce and verify them.

## Reporting a vulnerability

Please do not open a public issue for a suspected vulnerability. Use GitHub's private vulnerability reporting for `bhuwanb23/RasOi` when available. If that channel is unavailable, contact the repository owner through the private contact option on the GitHub profile and include:

- a concise description and impact;
- affected version, platform, and configuration;
- reproducible steps or a minimal proof of concept;
- any suggested mitigation.

Do not include real household data, API keys, tokens, or personal information in a report.

## Important limitations

- The optional Gemini key is a client-side extra and can be extracted from a shipped bundle. Never use a privileged or long-lived production key in the app.
- The default path is local-first, but a user may explicitly enable optional network-backed features.
- Food-safety decisions must not be based solely on RasOi's estimates. When in doubt, discard.

