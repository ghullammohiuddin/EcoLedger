# EcoLedger: instructions for AI assistants

Before doing anything else, read @PROJECT_CONTEXT.md. It holds the project summary, the confirmed tech
stack, the architecture rules, the Git conventions and the rules for AI assistants.

Then read the role file for the role your human tells you they have:

- Role A, team lead, platform and security: @ROLE_A_TEAM_LEAD_PLATFORM.md
- Role B, Bakhtawar, emissions core: @ROLE_B_BAKHTAWAR_EMISSIONS.md
- Role C, Hameed, verification and suppliers: @ROLE_C_HAMEED_VERIFICATION.md
- Role D, Amna, public face and reporting: @ROLE_D_AMNA_REPORTING.md

If your human has not said which role they have, ask once before writing any code.

## Hard rules (full details in PROJECT_CONTEXT.md)

- Work only in the folders your role owns. If a change is needed elsewhere, stop and tell your human.
- Follow the Branch example module for structure, naming and error handling.
- Name backend module files exactly like the Branch example: `<module>.routes.ts`, `.controller.ts`, `.service.ts`, `.schema.ts`, `.test.ts`. Never create a second file with a near-identical name.
- Never edit `schema.prisma` or migrations. Tell your human the exact change to request from Role A.
- `organizationId` and the user's role come from the verified token, never from the client.
- Validate every request with Zod. Protect every route with the role check.
- Keep pull requests small: one feature per branch. Never commit secrets or `.env`.
- The screens in `docs/design/` (made in Google Stitch) are a visual guide only. Build with the shared
  Tailwind theme and shadcn/ui components, and never paste exported HTML in unchanged.
- Do not invent real emission factor numbers. Use clearly labelled sample values.
- Explain what you built in plain language, so your human can describe it in the viva.
- Be economical, because usage limits are tight: propose a short plan before coding, work on one small piece at a time, do not re-read files you have already read, and stop and ask your human if a fix fails twice.