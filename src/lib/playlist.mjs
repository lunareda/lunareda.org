// The video tutorial playlist. scripts/fetch-videos.mjs reads its feed at build time.
export const PLAYLIST_ID = "PLaS7J736ybbw";
export const PLAYLIST = `https://www.youtube.com/playlist?list=${PLAYLIST_ID}`;
export const videoUrl = (id) => `https://www.youtube.com/watch?v=${id}&list=${PLAYLIST_ID}`;
