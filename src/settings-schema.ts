/**
 * Shared settings for @sigrun/memory-honcho. The declared checked read
 * applies the old parser's defaults and repairs malformed values live;
 * the API key remains in the secrets store (`api-key`) with env fallback.
 */

import { int, obj, opt, str, type Static } from "@earendil-works/pi-schema";

/**
 * Widen a pi-schema schema to the host's structural JSON-Schema contract
 * (`SettingsJsonSchema = Readonly<Record<string, unknown>>`).
 *
 * The annotation is load-bearing for DECLARATION EMIT as well as for the host
 * contract: pi-schema brands its schemas with a private `STATIC` symbol, which
 * `tsc --declaration` cannot name in an exported const (TS4023). Naming the
 * type here gives the emitted .d.ts something it can write.
 */
function asJsonSchema<T extends object>(schema: T): T & Readonly<Record<string, unknown>> {
	return schema as T & Readonly<Record<string, unknown>>;
}

/**
 * The host contract for an exported schema.
 *
 * `tsc --declaration` cannot name pi-schema's private `STATIC` brand on an
 * exported const (TS4023), and annotating the const itself would erase the
 * schema's `Static` type at every use. So the const keeps its inferred type and
 * the emitted .d.ts names THIS alias instead.
 */
export type SettingsJsonSchema = Readonly<Record<string, unknown>>;

function positiveInteger(title: string, defaultValue: number, description: string) {
	return int({
		title,
		minimum: 1,
		default: defaultValue,
		description,
		"x-sigrun-apply": "live",
	});
}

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

export const HONCHO_SETTINGS_SCHEMA = (obj({
	agentPeerId: str({
		title: "Agent peer ID",
		minLength: 1,
		default: "sigrun",
		description: "The Honcho peer that observes conversations and answers as this agent.",
		"x-sigrun-apply": "live",
	}),
	baseUrl: opt(str({
		title: "Honcho base URL",
		minLength: 1,
		description: "Custom Honcho endpoint; absent uses HONCHO_URL or the public Honcho API.",
		"x-sigrun-apply": "live",
		"x-sigrun-env": "HONCHO_URL",
	})),
	workspaceId: str({
		title: "Workspace ID",
		minLength: 1,
		default: "sigrun",
		description: "The Honcho workspace containing this agent's sessions and peers.",
		"x-sigrun-apply": "live",
	}),
	contextTokens: positiveInteger("Context tokens", 1200, "Approximate token budget for the injected memory representation."),
	maxMessageLength: positiveInteger("Maximum message length", 8000, "Maximum characters captured from each user or assistant message."),
	searchLimit: positiveInteger("Search limit", 8, "Maximum conclusions returned by the Honcho search tool."),
	toolPreviewLength: positiveInteger("Tool preview length", 500, "Maximum characters shown for each conclusion in tool previews."),
	representationTtlMs: positiveInteger("Representation TTL (ms)", 600_000, "How long a cached representation remains fresh before it may be refreshed."),
	outboxRetentionDays: positiveInteger("Outbox retention (days)", 30, "Days pending capture records remain before the sweeper drops them."),
	deliveredBatchWindow: positiveInteger("Delivered batch window", 200, "Number of delivered batch IDs retained for duplicate delivery suppression."),
	anchorWindow: positiveInteger("Anchor window", 1000, "Number of fork anchors retained per conversation for continuity lookups."),
}, { open: true }));

export type HonchoSettings = Static<typeof HONCHO_SETTINGS_SCHEMA>;
