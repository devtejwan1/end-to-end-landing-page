import "server-only";
import { z } from "zod";

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
};

const ServerSchema = z.object({
  metaCapiAccessToken: z.preprocess(emptyToUndefined, z.string().min(20).optional()),
  metaGraphVersion: z.string().regex(/^v\d+\.\d+$/).default("v21.0"),
  cspEnforce: z.enum(["true", "false"]).default("false"),
});

export interface ServerConfig {
  metaCapiAccessToken?: string;
  metaGraphVersion: string;
  cspEnforce: boolean;
}

export function parseServerEnv(source: Record<string, string | undefined>): ServerConfig {
  const parsed = ServerSchema.parse({
    metaCapiAccessToken: source.META_CAPI_ACCESS_TOKEN,
    metaGraphVersion: source.META_GRAPH_VERSION,
    cspEnforce: source.CSP_ENFORCE,
  });
  return {
    metaCapiAccessToken: parsed.metaCapiAccessToken,
    metaGraphVersion: parsed.metaGraphVersion,
    cspEnforce: parsed.cspEnforce === "true",
  };
}

export function getServerEnv(): ServerConfig {
  return parseServerEnv(process.env);
}
