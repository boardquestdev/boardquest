# Code Execution & Command Execution Rules

This document establishes the mandatory rules and constraints for running commands, scripts, builds, and tools within this repository (`capstone`). All agents, developers, and automated tools must strictly adhere to these rules.

---

## 1. Package Manager & Workspace Standards

- **Strictly Use `pnpm`**: The workspace is standardized on `pnpm@11.20.0`. Never use `npm`, `npx`, or `yarn`. For running packages without installing, use `pnpm dlx` or `pnpm exec`.
- **Targeted Workspace Commands**:
  - Always use workspace filtering for package-specific tasks:
    - Admin UI: `pnpm --filter=./apps/admin <script>`
    - API Backend: `pnpm --filter=./apps/api <script>`
    - Review Center: `pnpm --filter=./apps/review-center <script>`
    - Game: `pnpm --filter=./apps/game <script>`
    - UI Package: `pnpm --filter=./packages/ui <script>`
  - For monorepo-wide operations, use Turborepo root scripts (`pnpm build`, `pnpm test`, `pnpm lint`, `pnpm typecheck`).
- **Dependency Management & No New Dependencies**:
  - **Zero New Dependencies**: Do NOT introduce, add, or install new external dependencies or libraries (`pnpm add`, `pnpm install`, etc.) unless the user explicitly requests and approves it. Always utilize existing dependencies already installed in `package.json` / workspace packages, project utilities, or native runtime APIs.
  - Never install packages globally (`-g`).
  - On Windows sandboxed environments, package installation commands (`pnpm install`, `pnpm add`, `pnpm remove`, `pnpm dlx`, etc.) may require unsandboxed/network permissions, while test/build/run commands (`pnpm test`, `pnpm build`, `pnpm exec`, `turbo`) should execute within the standard sandbox.
  - **Windows EPERM Retry**: If a Node/pnpm command fails on Windows with `EPERM: operation not permitted, mkdir ...`, this is a transient Windows filesystem lock. Retry up to twice before diagnosing as a permanent failure.

---

## 2. Shell Environment & Syntax (Windows / PowerShell)

- **PowerShell Compatibility**:
  - The shell environment is Windows PowerShell. Do NOT use Bash-specific utilities or syntax:
    - Do NOT use `export KEY=VALUE`; use `$env:KEY="VALUE"` or project-level configuration files.
    - Do NOT use `grep`, `awk`, `sed`, `cat`, `touch`, or `rm -rf`. Use PowerShell equivalents (`Select-String`, `Get-Content`, `New-Item`, `Remove-Item -Recurse -Force`) or cross-platform Node/git commands.
    - Avoid chained subshell evaluations (`$(...)`) and nested backticks in automated command invocations.
    - Chain independent commands cleanly using `;` or sequential invocations.
- **Strict Non-Interactive Flagging**:
  - Every command must be non-interactive and must not block waiting for user confirmation or prompts:
    - Pass `-y` / `--yes` to commands like `pnpm dlx shadcn@latest add ... -y`.
    - Avoid interactive pagers (e.g. `git log` must use `--no-pager` or `-n <count>`).

---

## 3. Destructive Command Restrictions & Safety Guards

The following operations are **STRICTLY FORBIDDEN** unless the user has explicitly requested them in the current turn:

1. **Destructive Git Commands**:
   - `git reset --hard`
   - `git clean -fd` / `git clean -fdx`
   - `git checkout -- .` / `git restore .` (across untracked or working files)
   - `git push --force` or `git push --force-with-lease`
2. **Destructive Database Commands**:
   - `pnpm prisma:reset` / `prisma migrate reset`
   - `prisma db push --force-reset`
   - Any manual SQL scripts or commands dropping databases, schemas, or tables.
3. **Indiscriminate Deletions**:
   - Running recursive deletions (`rmdir /s /q`, `Remove-Item -Recurse -Force`, `rm -rf`) on core directories (`apps`, `packages`, `.git`, root config files).
   - Deleting or overwriting `.env`, `.env.local`, or secret credential files without user consent.
4. **Pre-Command Sanity Check**:
   - Before applying broad changes or executing git operations, run `git status` to ensure working directory changes are preserved and accounted for.

---

## 4. Database & Prisma Operations (`apps/api`)

- **Schema Changes & Client Generation**:
  - Whenever `apps/api/prisma/schema.prisma` is modified, **immediately regenerate** the client:
    ```powershell
    pnpm prisma:generate
    ```
- **Safe Migrations**:
  - In development, use `pnpm prisma:migrate:dev` or `pnpm --filter=./apps/api exec prisma migrate dev --create-only`.
  - Always review generated SQL migration files before applying them.
- **Database Seeding**:
  - Only run `pnpm prisma:db:seed` when initial data is explicitly required or after a clean migration setup.

---

## 5. Background Processes, Dev Servers & Ports

- **Do Not Block on Long-Running Processes**:
  - Never execute long-running services (`turbo dev`, `pnpm dev`, `pnpm dev:api`, `pnpm dev:admin`, `vite`) as blocking synchronous commands.
  - If a server needs to run, configure it as a background/daemon task, or provide the user with the exact command to run in their terminal.
- **Port Awareness & Conflicts**:
  - Respect existing port bindings:
    - `apps/api`: typically port 3000 or 5000
    - `apps/admin`: typically port 5173
    - `apps/review-center`: typically port 5174
  - Do not terminate existing user processes on these ports without verification.
- **Windows Sandbox Networking**:
  - A server started inside a Windows sandbox is isolated to that specific command invocation and cannot be accessed from subsequent turns or external browser tabs. To serve for manual inspection, launch with appropriate network permissions or run outside the sandbox.

---

## 6. Verification, Testing & Error Remediation

- **Targeted Quality Gates**:
  - After making code modifications, run the relevant verification script for the affected package:
    - Type checking: `pnpm --filter=<package-name> typecheck`
    - Linting: `pnpm --filter=<package-name> lint`
    - Testing: `pnpm --filter=<package-name> test`
- **Batching & Efficiency**:
  - Batch independent checks and commands into a single round where possible.
  - Avoid redundant executions: do not re-run passing tests or checks if no files in that workspace were altered.
- **Systematic Error Fixing**:
  - When an execution fails, read the complete stack trace and compiler output.
  - Fix all reported compilation/type errors in code before re-triggering execution. Never repeatedly invoke failing commands without code adjustments.

---

## 7. Preserve Existing Functionality (Regression Prevention)

- **Do Not Break Existing Features**: Never break, alter, or degrade existing functionality, UI components, API contracts, routes, or database schemas while making changes, refactoring, or fixing bugs.
- **Maintain Backward Compatibility**: Ensure modifications are strictly backward-compatible unless breaking changes were explicitly requested by the user.
- **Regression Verification**: Always verify that existing tests, workflows, and type checks continue to pass without unintended side effects on unmodified parts of the system.
