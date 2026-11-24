<!-- BEGIN:reui-agent-rules -->
## ReUI design rules (every UI edit, follow-ups included)

This project uses an existing design system: ReUI on shadcn/ui. Keep its look. Generic frontend advice (vary fonts or themes, gradients, page-load or staggered reveals, "2-3 intentional motions", Framer Motion) does not apply here, and other design skills lose where they disagree.

1. Use installed components first (`components/ui`, `components/reui`): tables `data-grid`, filtering `filters`, boards `kanban`, modals `Dialog` or `AlertDialog`, toasts `sonner`. Never set height, radius, padding, shadow or motion on them; use `size`, `variant`, `spacing`.
2. Color: semantic tokens. State: `<Badge variant="success-light">` from `@/components/reui/badge` at default size, or Alert variants. Raw palette only for categorical identity, with its `dark:` pair.
3. Spacing: `gap-*` on the parent: `gap-1` to `gap-2` in a row, `gap-3` to `gap-4` between groups, `gap-6` to `gap-8` between sections. Type: `text-sm` body, `text-xs` meta, nothing smaller; never resize FrameTitle or CardTitle.
4. Motion: installed parts already animate; never retime them. Yours: hover `transition-colors`; reveal `duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]`; transform and opacity only; never `transition-all`, bounce, or a stagger on table rows or lists of 20+; at most 1 entrance per view; `MotionConfig reducedMotion="user"` plus `motion-reduce:`.
5. Every data region: empty state with an action, `Skeleton` loading, inline error with Retry.
6. Before UI code, write the plan from `.agents/skills/reui/SKILL.md` in your reply. Before you finish, run its self-check on the files you changed and fix every hit (2 rounds at most). Full rules: `.agents/skills/reui/SKILL.md`. If that folder is missing, call the `reui` MCP tool `get_agent_skill`.

Managed by the ReUI installer. Edits between the markers are replaced on the next run.
<!-- END:reui-agent-rules -->

## Code execution rules (all commands, scripts, builds, and tools)

1. **Package manager & workspace filters**: Strictly use `pnpm@11.20.0` (never `npm`, `npx`, or `yarn`). Target specific apps with `pnpm --filter=./apps/<app>` (e.g., `admin`, `api`, `review-center`, `game`) or `pnpm --filter=./packages/<pkg>`. Run monorepo scripts via root scripts (`pnpm test`, `pnpm build`, `pnpm lint`, `pnpm typecheck`).
2. **Shell environment (Windows PowerShell)**: Run commands compatible with PowerShell. Do NOT use Bash-isms (`export`, `cat`, `grep`, `rm -rf`, `&&` chaining if fragile; use `;` or distinct steps). Always include non-interactive flags (e.g., `-y`, `--yes`) to avoid blocking on prompts.
3. **Destructive command restrictions**: NEVER run destructive operations without explicit user confirmation: `git reset --hard`, `git clean -fdx`, `git checkout -- .`, `git push --force`, `prisma migrate reset`, `prisma db push --force-reset`, or recursive deletions on project directories.
4. **Database & Prisma**: Always run `pnpm prisma:generate` immediately after modifying `apps/api/prisma/schema.prisma`. Use `pnpm prisma:migrate:dev` for migrations.
5. **Processes & Dev servers**: Never run dev servers (`turbo dev`, `pnpm dev`, `vite`, `pnpm dev:api`) as blocking synchronous commands. Manage long-running tasks via background/daemon options. Respect occupied ports (3000, 5000, 5173, 5174).
6. **Windows EPERM retry**: If a Node/pnpm command fails with `EPERM: operation not permitted, mkdir ...`, retry up to twice before reporting an error.
7. **Verification & Quality Gates**: After editing code, run targeted checks (`typecheck`, `lint`, or `test`) for the modified workspace in a single turn. Fix all errors before retrying; do not re-run identical failing commands without edits.
8. **Zero new dependencies**: Do NOT introduce, add, or install new external dependencies or packages (`pnpm add`, `pnpm install`, etc.) unless the user explicitly instructs you to do so. Solve problems using existing packages in the monorepo, workspace libraries, and native APIs.
9. **Preserve existing functionality**: Do NOT break existing features, component behaviors, API contracts, or database schemas while making changes or fixes. Protect against regressions and ensure existing workflows, types, and tests remain intact.

