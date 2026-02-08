/**
 * Serper plugin for OpenClaw/MoltBot.
 * Provides web search via Serper.dev API (Google Search), analogous to Brave web_search.
 */

import { Serper } from 'serper';

export interface PluginConfig {
  apiKey?: string | null;
  maxResults?: number;
}

export interface PluginApi {
  registerTool: (tool: {
    name: string;
    description: string;
    parameters: object;
    execute: (id: string, params: unknown) => Promise<{ content: Array<{ type: string; text: string }> }>;
  }, opts?: { optional?: boolean }) => void;
  config?: { plugins?: { entries?: Record<string, { config?: PluginConfig }> } };
}

function getConfig(api: PluginApi, configParam?: PluginConfig): PluginConfig {
  if (configParam && Object.keys(configParam).length > 0) return configParam;
  const cfg = api.config?.plugins?.entries?.['serper']?.config;
  return (cfg as PluginConfig) ?? {};
}

function getApiKey(config: PluginConfig): string | null {
  if (config.apiKey) return config.apiKey;
  return process.env.SERPER_API_KEY ?? null;
}

export default function register(api: PluginApi, configParam?: PluginConfig) {
  const config = getConfig(api, configParam);
  const apiKey = getApiKey(config);

  api.registerTool(
    {
      name: 'serper_search',
      description:
        'Search the web via Serper.dev (Google Search API). Use when user asks to search, find, or look up something online. Returns title, URL, and snippet for each result. Analogous to Brave web_search.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Search query',
          },
          count: {
            type: 'number',
            description: 'Number of results (1-10)',
            default: 5,
          },
        },
        required: ['query'],
      },
      async execute(_id: string, params: unknown) {
        const p = params as { query: string; count?: number };
        const key = apiKey;
        if (!key) {
          return {
            content: [
              {
                type: 'text',
                text: 'Serper API key not configured. Set SERPER_API_KEY env var or plugins.entries.serper.config.apiKey. Get key at https://serper.dev',
              },
            ],
          };
        }

        const count = Math.min(10, Math.max(1, p.count ?? 5));
        const serper = new Serper({
          apiKey: key,
          cache: true,
        });

        try {
          const result = await serper.search({ q: p.query, num: count });
          const organic = (result as { organic?: Array<{ title?: string; link?: string; snippet?: string }> }).organic ?? [];
          const items = organic.slice(0, count).map((r, i) => ({
            position: i + 1,
            title: r.title ?? '',
            url: r.link ?? '',
            snippet: r.snippet ?? '',
          }));

          const lines = items.map(
            (r) => `${r.position}. ${r.title}\n   ${r.url}\n   ${r.snippet}`
          );
          const text = lines.length > 0 ? lines.join('\n\n') : 'No results found.';
          return {
            content: [{ type: 'text', text }],
          };
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          return {
            content: [{ type: 'text', text: `Serper search failed: ${msg}` }],
          };
        }
      },
    },
    { optional: true }
  );
}
