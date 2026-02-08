# Serper Plugin for OpenClaw/MoltBot

Web search via [Serper.dev](https://serper.dev) (Google Search API). Alternative to Brave Search when Brave registration is unavailable.

## Features

- Tool `serper_search` - analogous to OpenClaw built-in `web_search` (Brave)
- Returns title, URL, snippet for each result
- 2,500 free queries/month at serper.dev (no credit card)
- Cheaper than Perplexity for simple search

## Installation

```bash
openclaw plugins install git+https://github.com/fellis/moltbot-serper-dev.git
```

Or from local path:

```bash
openclaw plugins install ./Serper-dev
```

## Configuration

1. Get API key at [serper.dev](https://serper.dev) (free tier: 2,500 queries)
2. Set in one of:
   - Env: `SERPER_API_KEY`
   - Config: `plugins.entries.serper.config.apiKey`

Example `openclaw.json`:

```json
{
  "plugins": {
    "entries": {
      "serper": {
        "enabled": true,
        "config": {
          "apiKey": "YOUR_SERPER_API_KEY",
          "maxResults": 10
        }
      }
    }
  }
}
```

## Tool Usage

The agent can call `serper_search` when user asks to search the web:

- "search for X"
- "find information about Y"
- "look up Z online"

Add `serper` to `tools.allow` for agents that should use it:

```json
{
  "agents": {
    "list": [
      {
        "id": "main",
        "tools": {
          "allow": ["serper"]
        }
      }
    ]
  }
}
```

## Comparison

| Provider    | Free tier | Cost (paid) | In OpenClaw   |
|------------|-----------|-------------|---------------|
| Brave      | 2,000/mo  | $3/1K req   | Built-in      |
| Serper.dev | 2,500/mo  | ~$0.30/1K   | This plugin   |
| Perplexity | -         | $5-18/K     | Built-in      |
