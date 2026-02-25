# mcp-openalex

MCP server for [OpenAlex](https://openalex.org) — open catalog of 250M+ academic works, authors, institutions, and topics. No API key required.

## Tools

| Tool | Description |
|------|-------------|
| `search_works` | Search papers with filters (year, OA status, type), sorting |
| `get_work` | Get details by OpenAlex ID or DOI |
| `search_authors` | Find researchers with h-index, citation counts |
| `search_institutions` | Search universities and research orgs |
| `search_topics` | Browse research topics and concepts |

## Install

```bash
npm install && npm run build
```

## Usage with Claude Desktop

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

## No API Key Required

Uses the polite pool (with mailto) for higher rate limits.

## License

MIT
