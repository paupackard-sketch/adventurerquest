/** Prefix of every localStorage key. Never rename once the game is published, or players lose their saves. */
export const SAVE_PREFIX = 'aqboard.';

/**
 * Silent test mode: true with `?mute` in the URL, or under the Vite dev server.
 * The game has no audio yet; every sound or music added later must check MUTED before playing.
 */
export const MUTED: boolean =
  import.meta.env.DEV || (typeof location !== 'undefined' && new URLSearchParams(location.search).has('mute'));
