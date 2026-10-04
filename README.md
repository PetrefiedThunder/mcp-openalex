# mcp-openalex

Search 250M+ academic works, authors, institutions, and concepts via OpenAlex.

> **Free API** — No API key required.

## Tools

| Tool | Description |
|------|-------------|
| `search_works` | Search academic papers/works across 250M+ records in OpenAlex. |
| `get_work` | Get detailed metadata for a specific work by OpenAlex ID or DOI. |
| `search_authors` | Search for academic authors. |
| `search_institutions` | Search for academic/research institutions. |
| `search_topics` | Search for research topics/concepts in OpenAlex. |

## Installation

```bash
git clone https://github.com/PetrefiedThunder/mcp-openalex.git
cd mcp-openalex
npm install
npm run build
```

## Usage with Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "openalex": {
      "command": "node",
      "args": ["/path/to/mcp-openalex/dist/index.js"]
    }
  }
}
```

## Usage with npx

```bash
npx mcp-openalex
```

## License

MIT

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `CONTACT_EMAIL` | `amw-dogfood@agentmail.to` | Contact address sent to the upstream API. OpenAlex uses the `mailto` parameter / User-Agent contact to place requests in its "polite" pool. Set it to an address you monitor. |
