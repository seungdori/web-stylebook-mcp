<div align="center">

# web-stylebook-mcp

**Design judgment for coding agents. It improves the UI you already have and shows the evidence.**

[![npm version](https://img.shields.io/npm/v/web-stylebook-mcp?logo=npm&color=cb3837)](https://www.npmjs.com/package/web-stylebook-mcp)
[![downloads](https://img.shields.io/npm/dm/web-stylebook-mcp?color=cb3837)](https://www.npmjs.com/package/web-stylebook-mcp)
[![license](https://img.shields.io/npm/l/web-stylebook-mcp?color=3b82f6)](./LICENSE)
[![node](https://img.shields.io/node/v/web-stylebook-mcp?logo=nodedotjs&color=339933)](https://nodejs.org)
[![MCP](https://img.shields.io/badge/MCP-server-6E56CF)](https://modelcontextprotocol.io)

**English** · [한국어](./README.ko.md) · [日本語](./README.ja.md)

</div>

![Left: a dashboard in a common generated style, with the outage below the fold. Right: the same page after the skill, with the outage at the top.](https://raw.githubusercontent.com/seungdori/web-stylebook-mcp/master/docs/demo/before-after.png)

<sub>Left: a fixture dashboard written in a common generated style. Right: the same page after one
pass of the `web-stylebook-design` skill, run by Claude Opus 5.5 with no human edits. Fictional
data. [How it was made and what it does not show →](./docs/demo/README.md)</sub>

- **It knows design.** It bundles 48 styles with six moods each, 31 researched foundations with 45
  attributed sources, 37 interface principles, 29 UX principles and 520 real-world references. Each
  rule says when it applies, when it does not, and how to check the result.
- **It makes the agent finish the job.** The agent captures the page, plans, edits the real source,
  captures again and compares. The run counts as `complete` only with matched captures, kept links
  and test hooks, and behavior and accessibility checks. Otherwise it is `needs-work`, with a list
  of what is missing.
- **It stays local.** No API key, no model calls, no network, and it never reads your files. The
  same input always gives the same output.

## Styles and moods

![The homepage of one pottery studio in five styles.](https://raw.githubusercontent.com/seungdori/web-stylebook-mcp/master/docs/demo/styles.jpg)

<sub>One pottery studio in five styles, built once each by Claude Opus 5.5 from a short Korean brief that
named a style but no mood. Fictional data; phone and street numbers are replaced.</sub>

A style is a look, not a page to copy; the layout comes from your product. Each of the 48 styles has
six moods: `midnight-noir` can be a hotel bar, a darkroom or a harbor at night. Name a style, and a
mood if you like:

> Use web-stylebook to build a pottery studio homepage in the `fusion-noir-metal` style, forge mood.

If you name neither, the agent picks from three directions that `start_ui_design` suggests. See an
example of every style at [webstylebook.com](https://webstylebook.com).

## Install

Node 20 or later is required.

### Cursor

Click the button:

[![Add web-stylebook to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/install-mcp?name=web-stylebook&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIndlYi1zdHlsZWJvb2stbWNwQGxhdGVzdCJdfQ==)

If Cursor does not open, paste the deeplink into your browser:

```text
cursor://anysphere.cursor-deeplink/mcp/install?name=web-stylebook&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIndlYi1zdHlsZWJvb2stbWNwQGxhdGVzdCJdfQ==
```

Or add the server to `.cursor/mcp.json` in your project (`~/.cursor/mcp.json` for every project):

```json
{
  "mcpServers": {
    "web-stylebook": {
      "command": "npx",
      "args": ["-y", "web-stylebook-mcp@latest"]
    }
  }
}
```

### Claude Code

The plugin installs the skill and the MCP server together (Claude Code 2.1.275 or later):

```text
/plugin install web-stylebook --marketplace seungdori/web-stylebook-mcp
```

For the MCP server only, run:

```bash
claude mcp add web-stylebook -- npx -y web-stylebook-mcp@latest
```

This turns the server on for you in the current project. For every project, add `--scope user`
after `add`. To share it with your team, add `--scope project`, which
writes `.mcp.json` in the project root:

```json
{
  "mcpServers": {
    "web-stylebook": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "web-stylebook-mcp@latest"]
    }
  }
}
```

Claude Code asks each person once to approve the servers in `.mcp.json`. `claude mcp list` shows
whether the server connects.

### Codex

```bash
codex mcp add web-stylebook -- npx -y web-stylebook-mcp@latest
```

Or add these lines to `~/.codex/config.toml` yourself:

```toml
[mcp_servers.web-stylebook]
command = "npx"
args = ["-y", "web-stylebook-mcp@latest"]
```

### VS Code

For GitHub Copilot in VS Code, click the button:

[![Install web-stylebook in VS Code](https://img.shields.io/badge/VS_Code-Install_web--stylebook-0098FF?logo=visualstudiocode&logoColor=white)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522web-stylebook%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522web-stylebook-mcp%2540latest%2522%255D%257D)

VS Code opens the server's page, where you review the command before you install it.

Or add the server to `.mcp.json` at the workspace root, the same file Claude Code reads. For every
workspace, add it to `~/.copilot/mcp-config.json`:

```json
{
  "mcpServers": {
    "web-stylebook": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "web-stylebook-mcp@latest"]
    }
  }
}
```

In a trusted workspace, VS Code starts servers from `.mcp.json` without another prompt. **MCP: List
Servers** in the Command Palette shows the server. The older `.vscode/mcp.json` format is deprecated.

### Skill and other clients

Any agent with skills (Claude Code, Codex, Cursor and others) can install the skill. `npx skills`
needs Node 22.20 or later:

```bash
npx skills add seungdori/web-stylebook-mcp
```

Windsurf and Claude Desktop settings are in the [reference](./docs/reference.md#install).

## Use

Ask for a change to a screen you already have:

> Improve the dashboard so on-call sees what is broken first.

The agent captures the page, calls `get_design_improvement_plan`, measures the page with
`audit_rendered_ux` and walks the main task to find what blocks it. It fixes the worst first, checks
what the edit kept with `compare_page_revisions`, and finishes with
`validate_design_improvement_result`. You get before/after screenshots, each change with its reason,
and what was not verified.

For a new page, describe the product instead, for example *"a landing page for a payments API"*.
The agent calls `start_ui_design` for the look, moods, fonts, photo plan and copy brief, and
`compose_design_tokens` if it needs a theme. After building, it looks at the page at a phone and a
desktop width, fixes what looks wrong, and runs `audit_copy` once.

If you ask for a review only, the agent audits and reports without editing anything.

## Without MCP

The skill works without the MCP server. It runs the same tools from the shell and gets the same
results:

```bash
npx -y web-stylebook-mcp tools
```

```bash
npx -y web-stylebook-mcp call get_design_improvement_plan --input plan-args.json
```

## Tools

| For | Tools |
|---|---|
| Improving an existing UI | `get_design_improvement_plan`, `audit_rendered_ux`, `compare_page_revisions`, `validate_design_improvement_result` |
| Reviewing | `get_design_audit_plan`, `audit_page_structure`, `audit_copy`, `audit_rendered_craft`, `audit_rendered_checks`, `validate_design_audit_result` |
| Choosing a direction | `start_ui_design`, `recommend_design_direction`, `compare_design_directions`, `search_design_references`, `get_design_reference` |
| Principles and states | `get_design_principle_plan`, `get_ux_principle_plan`, `get_ui_state_plan` |
| Building | `compose_design_tokens` (also DESIGN.md), `build_style_specimen` |

## More

- [Reference](./docs/reference.md): tool examples, contracts, CLI and compatibility
- [Demo](./docs/demo/README.md): the before/after above, with every evidence file
- [With/without showcase](./showcase/): ten paired builds, blind comparisons and recorded results
- [Changelog](./CHANGELOG.md) · [Security](./SECURITY.md) · [Releasing](./RELEASING.md)

## License

[MIT](./LICENSE). It covers the code and the bundled catalog snapshot. The webstylebook.com website
itself is CC BY-NC; attribution details are in the [reference](./docs/reference.md#license).
