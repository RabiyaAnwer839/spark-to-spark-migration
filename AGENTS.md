<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Wonderloop (migrated from Bolt)
- The app is one public page (src/routes/index.tsx -> src/components/WonderloopWorld.tsx) with no sign-in; why: the source app is a shared public playground.
- Pet counts change only through the `pet_creature` database function, never direct UPDATEs; why: visitors must not be able to set arbitrary counts.
- Initial data loads in the route loader via `worldQuery`; why: child sections seed their state from props at mount.
- Palette/fonts live as literal tokens in the `@theme` block of src/styles.css; why: ported from the Bolt tailwind config.
- Mini-game rules live in src/lib/stars-game.ts as pure functions with tests in src/test/; why: the game's scoring and timer stay testable apart from the UI.
