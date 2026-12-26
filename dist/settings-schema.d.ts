/**
 * Shared settings for @sigrun/memory-honcho. The declared checked read
 * applies the old parser's defaults and repairs malformed values live;
 * the API key remains in the secrets store (`api-key`) with env fallback.
 */
import { type Static } from "@earendil-works/pi-schema";
/**
 * The host contract for an exported schema.
 *
 * `tsc --declaration` cannot name pi-schema's private `STATIC` brand on an
 * exported const (TS4023), and annotating the const itself would erase the
 * schema's `Static` type at every use. So the const keeps its inferred type and
 * the emitted .d.ts names THIS alias instead.
 */
export type SettingsJsonSchema = Readonly<Record<string, unknown>>;
/**
 * The `x-sigrun-*` keywords are sigrun's own settings contract: the settings
 * form reads them, and pi-schema's `Annotations` type names none of them.
 * Merging them into that interface widens what every builder accepts, so the
 * schema below reads exactly as its JSON does — no cast, and `Static<...>`
 * keeps describing the settings object.
 */
declare module "@earendil-works/pi-schema" {
    interface Annotations<T = unknown> {
        "x-sigrun-apply"?: "live" | "restart";
        "x-sigrun-summary"?: readonly string[];
        "x-sigrun-key"?: string;
        "x-sigrun-env"?: string;
        "x-sigrun-overridable"?: boolean;
        "x-sigrun-model"?: string;
        "x-sigrun-inherit"?: boolean;
    }
}
export declare const HONCHO_SETTINGS_SCHEMA: import("@earendil-works/pi-schema").Schema<{
    agentPeerId: string;
    baseUrl?: string | undefined;
    workspaceId: string;
    contextTokens: number;
    maxMessageLength: number;
    searchLimit: number;
    toolPreviewLength: number;
    representationTtlMs: number;
    outboxRetentionDays: number;
    deliveredBatchWindow: number;
    anchorWindow: number;
}>;
export type HonchoSettings = Static<typeof HONCHO_SETTINGS_SCHEMA>;
