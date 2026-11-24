import type { ClaudeLocation } from './claude'

/** Where the path in use came from, shown next to it when the "Claude path" button is open. */
export function claudeSourceText(claude: ClaudeLocation): string {
  return claude.chosen ? 'set by you' : 'found by the app'
}

/** The first line of the larger box the app window shows when Claude is not found. */
export function claudeNotFoundText(claude: ClaudeLocation): string {
  return claude.path ? `Claude was not found at ${claude.path}.` : 'Claude was not found.'
}
