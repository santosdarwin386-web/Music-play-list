export interface Track {
  id: number;
  title: string;       // ← Pangalan ng kanta
  artist: string;      // ← Pangalan ng artist
  album: string;       // ← Pangalan ng album
  cover: string;       // ← URL ng album cover image
  color: string;       // ← Kulay ng track (accent color, hex code)
  audioUrl: string;    // ← URL ng MP3/audio file
}

/*
  ============================================================
  🎵 PAANO MAG-LAGAY NG SARILING MUSIC:
  ============================================================

  Mag-add ng track sa array below:

  {
    id: 1,                    // ← Unique number (1, 2, 3, etc.)
    title: "Pangalan ng Kanta",
    artist: "Artist Name",
    album: "Album Name",
    cover: "https://...",     // ← Album art image URL
    color: "#8B5CF6",         // ← Hex color (violet, pink, blue, etc.)
    audioUrl: "/music/song.mp3",  // ← MP3 file URL
  },

  OPTION 1: Gumamit ng free music URLs
  -------------------------------------
  audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"

  OPTION 2: Lagay sa 'public' folder
  -----------------------------------
  1. Create folder: public/music/
  2. Copy MP3 files doon
  3. audioUrl: "/music/yourfile.mp3"

  EXAMPLE:
  --------
  export const tracks: Track[] = [
    {
      id: 1,
      title: "My Song",
      artist: "My Artist",
      album: "My Album",
      cover: "https://images.pexels.com/photos/123456/pexels-photo.jpeg",
      color: "#FF6B35",
      audioUrl: "/music/mysong.mp3",
    },
  ============================================================
*/

// ⬇️ LAGAY DITO ANG MGA TRACKS MO:
export const tracks: Track[] = [
  // Walang laman - mag-add ka ng sarili mong tracks dito!
  // Uncomment ang example below at palitan ng sarili mong data:
  
  // {
  //   id: 1,
  //   title: "Sample Song",
  //   artist: "Artist Name",
  //   album: "Album Name",
  //   cover: "https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=500",
  //   color: "#8B5CF6",
  //   audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  // },
];

// Helper function para i-format ang time
export function formatTime(seconds: number): string {
  if (!seconds || !isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
