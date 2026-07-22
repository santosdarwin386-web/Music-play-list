import { useState, useRef, useCallback, useEffect } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  Volume1,
  Music,
  Heart,
  X,
  ListMusic,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════
// 🎵 DITO MO ILAGAY ANG MGA KANTA MO
// ══════════════════════════════════════════
interface Track {
  id: number;
  title: string;
  artist: string;
  album: string;
  cover: string;      // URL ng album art
  color: string;      // Hex color (hal. "#8B5CF6")
  audioUrl: string;   // URL or path ng MP3 file
  lyrics: string[];   // Array ng lyrics per line
}

const TRACKS: Track[] = [
  {
    id: 1,
    title: "They Don't Know About Us",
    artist: "One Direction",
    album: "Take Me Home",
    cover: "https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=500",
    color: "#8B5CF6",
    audioUrl: "dist/music/One Direction - They Don't Know About Us (Audio).mp3",
    lyrics: [
        "People say we shouldn't be together",
        "We're too young to know about forever",
        "But I say, They don't know",
        "What they're talk-, talk-, talking about (talk-, talk-, talking about)",
        "'Cause this love is only gettin' stronger",
        "So, I don't wanna wait any longer",
        "I just wanna tell the world that you're mine, girl, oh",
        "",
        "They don't know about the things we do",
        "They don't know about the I-love-yous",
        "But I bet you if they only knew (they don't know)",
        "They would just be jealous of us",
        "They don't know about the up-all-nights",
        "They don't know I've waited all my life",
        "Just to find a l've waited all my life",
        "Just to find a love that feels this right (they don't know)",
        "Baby, they don't know about, they don't know about us",
        "",
        "One touch, and I was a believer",
        "Every kiss, it gets a little sweeter",
        "It's getting better",
        "Keeps getting better all the time, girl",
        "",
        "They don't know about the things we do",
        "They don't know about the I-love-yous",
        "But I bet you if they only knew (they don't know)",
        "They would just be jealous of us",
        "They don't know about the up-all-nights",
        "They don't know I've waited all my life",
        "Just to find a love that feels this right (they don't know)",
        "Baby, they don't know about, they don't know about us",
        "",
        "They don't know how special you are",
        "They don't know what you've done to my heart",
        "They can say anything they want",
        "'Cause they don't know about us",
        "They don't know what we do best",
        "That's between me and you, our little secret",
        "But I wanna tell 'em",
        "I wanna tell the world that you're mine, girl",
        "",
        "They don't know about the things we do",
        "They don't know about the I-love-yous (I love you)",
        "But I bet you if they only knew (if they only knew)",
        "They would just be jealous of us (they would just be jealous of us)",
        "They don't know about the up-all-nights",
        "They don't know I've waited all my life",
        "Just to find a love that feels this right (feels so right)",
        "Baby, they don't know about, they don't know about",
        "",
        "They don't know about the things we do (they don't know about us)",
        "They don't know about the I-love-yous (they don't know about us)",
        "But I bet you if they only knew (they don't know about us)",
        "They would just be jealous of us",
        "They don't know about the up-all-nights",
        "They don't know I've waited all my life",
        "Just to find a love that feels this right",
        "Baby, they don't know about, they don't know about us",
        "They don't know about us",      
    ],
  },
];

/*
  ═════════════════════════════════════════════════════════════════
  📖 PAANO MAG-ADD NG KANTA:
  ═════════════════════════════════════════════════════════════════

  1. COPY ang isang track block (from { to })
  2. PALITAN ang lahat ng details:
     - id: Unique number
     - title: Pangalan ng kanta
     - artist: Pangalan ng artist
     - album: Pangalan ng album
     - cover: URL ng album art (from Pexels, Unsplash, etc.)
     - color: Hex color para sa theme
     - audioUrl: URL ng MP3 file

  3. Para sa AUDIO FILE:
     - Lagay ang MP3 files sa public/music/ folder
     - Hal: public/music/song1.mp3
     - Sa code: audioUrl: "/music/song1.mp3"

  4. Para sa LYRICS:
     - Bawat line ay isang string sa array
     - Empty string ("") = blank line/spacing
     - Pwedeng lagay ang [Chorus], [Verse], etc.

  Example:
  {
    id: 3,
    title: "Aking Kanta",
    artist: "Ako",
    album: "Aking Album",
    cover: "https://images.pexels.com/photos/167540/pexels-photo-167540.jpeg",
    color: "#06B6D4",
    audioUrl: "D:\\Browser Downloads\\Music-Player\\public\\music\\Aking Kanta.mp3",
    lyrics: [
      "Una kong linya",
      "Pangalawang linya",
      "",
      "Chorus:",
      "Kumakanta ako ngayon",
      "Sa musika ay sumasayaw",
    ],
  },
  ═════════════════════════════════════════════════════════════════
*/

// ═══════════════════════════════════════════════════════════════════
// 🎵 MUSIC PLAYER CODE (Wag na baguhin)
// ═══════════════════════════════════════════════════════════════════

type RepeatMode = "off" | "all" | "one";
const LYRICS_START_TIME = 15;
const LYRICS_SECOND_TIME = 10;
const LYRICS_THIRD_TIME = 12;
function formatTime(seconds: number): string {
  if (!seconds || !isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [showLyrics, setShowLyrics] = useState(true);
  const [likedTracks, setLikedTracks] = useState<Set<number>>(new Set());

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const connectedAudioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const firstStanzaEndIndex = currentTrack?.lyrics.findIndex((line) => line === "") ?? -1;
  const firstStanzaLastIndex = firstStanzaEndIndex === -1 ? currentTrack.lyrics.length : firstStanzaEndIndex;
  const firstLyricIndex = currentTrack?.lyrics.findIndex((line) => line === "People say we shouldn't be together") ?? 0;
  const isPreRoll = currentTime < LYRICS_START_TIME;
  const lyricDuration = Math.max(duration - LYRICS_START_TIME, 0);
  const lyricProgress = lyricDuration > 0 ? Math.max(currentTime - LYRICS_START_TIME, 0) / lyricDuration : 0;
  const activeLyricIndex = currentTrack
    ? Math.min(currentTrack.lyrics.length - 1, Math.floor(lyricProgress * currentTrack.lyrics.length))
    : 0;

  // Initialize audio
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = "metadata";
      audioRef.current.volume = 0.7;
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  // Setup Web Audio API for visualizer
  const ensureAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    if (!analyserRef.current) {
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      analyserRef.current.smoothingTimeConstant = 0.8;
    }
    if (audioRef.current && connectedAudioRef.current !== audioRef.current) {
      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.disconnect();
        } catch {}
      }
      sourceNodeRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
      sourceNodeRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);
      connectedAudioRef.current = audioRef.current;
    }
  }, []);

  // Load track
  const loadTrack = useCallback((track: Track) => {
    if (!audioRef.current) return;
    audioRef.current.src = track.audioUrl;
    audioRef.current.load();
  }, []);

  // When track changes
  useEffect(() => {
    if (currentTrack) {
      loadTrack(currentTrack);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrackIndex]);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoadedMetadata = () => setDuration(audio.duration);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onEnded = () => {
      if (repeat === "one") {
        audio.currentTime = 0;
        audio.play();
      } else if (shuffle) {
        let next = Math.floor(Math.random() * TRACKS.length);
        while (next === currentTrackIndex && TRACKS.length > 1) {
          next = Math.floor(Math.random() * TRACKS.length);
        }
        setCurrentTrackIndex(next);
        setTimeout(() => setIsPlaying(true), 100);
      } else if (currentTrackIndex < TRACKS.length - 1) {
        setCurrentTrackIndex((prev) => prev + 1);
        setTimeout(() => setIsPlaying(true), 100);
      } else if (repeat === "all") {
        setCurrentTrackIndex(0);
        setTimeout(() => setIsPlaying(true), 100);
      } else {
        setIsPlaying(false);
      }
    };
    const onCanPlay = () => {
      if (isPlaying) audio.play().catch(() => {});
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    return () => {
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, [currentTrackIndex, isPlaying, repeat, shuffle]);

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;
    ensureAudioContext();
    if (audioContextRef.current?.state === "suspended") {
      audioContextRef.current.resume();
    }
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
  }, [isPlaying, ensureAudioContext]);

  const playTrack = useCallback(
    (index: number) => {
      ensureAudioContext();
      if (audioContextRef.current?.state === "suspended") {
        audioContextRef.current.resume();
      }
      setCurrentTrackIndex(index);
      setIsPlaying(true);
    },
    [ensureAudioContext]
  );

  const nextTrack = useCallback(() => {
    if (shuffle) {
      let next = Math.floor(Math.random() * TRACKS.length);
      while (next === currentTrackIndex && TRACKS.length > 1) {
        next = Math.floor(Math.random() * TRACKS.length);
      }
      playTrack(next);
    } else {
      playTrack((currentTrackIndex + 1) % TRACKS.length);
    }
  }, [currentTrackIndex, shuffle, playTrack]);

  const prevTrack = useCallback(() => {
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    playTrack(currentTrackIndex === 0 ? TRACKS.length - 1 : currentTrackIndex - 1);
  }, [currentTrackIndex, playTrack]);

  const seek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    if (audioRef.current) audioRef.current.volume = v;
    if (v > 0) {
      setIsMuted(false);
      if (audioRef.current) audioRef.current.muted = false;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  }, []);

  const toggleLike = (id: number) => {
    setLikedTracks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const RepeatIcon = repeat === "one" ? Repeat1 : Repeat;

  if (TRACKS.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black text-white flex items-center justify-center">
        <div className="text-center">
          <Music className="w-16 h-16 mx-auto mb-4 text-white/20" />
          <h2 className="text-xl font-bold mb-2">No tracks yet</h2>
          <p className="text-white/40 text-sm">
            Add your music to the <code className="bg-white/10 px-2 py-1 rounded">TRACKS</code> array
            <br />
            sa loob ng <code className="bg-white/10 px-2 py-1 rounded">src/App.tsx</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black text-white flex flex-col relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute inset-0 opacity-20 blur-[120px] transition-colors duration-1000 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 50% 30%, ${currentTrack.color}88 0%, transparent 70%)`,
        }}
      />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 py-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${currentTrack.color}, ${currentTrack.color}88)` }}
          >
            <Music className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold tracking-tight hidden sm:block">Gusto mong Kanta!!</h1>
        </div>
        <button
          onClick={() => setShowPlaylist(!showPlaylist)}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium"
        >
          <ListMusic className="w-4 h-4" />
          <span className="hidden sm:inline">Queue</span>
        </button>
      </header>

      <div className="relative z-10 flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left: Player */}
        <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 py-6 sm:py-10 min-h-0">
          {/* Album Art */}
          <div className="relative mb-6 sm:mb-8 w-full max-w-xs sm:max-w-sm aspect-square flex-shrink-0">
            <div
              className="absolute -inset-4 rounded-3xl opacity-40 blur-2xl transition-all duration-700"
              style={{ backgroundColor: currentTrack.color }}
            />
            <div
              className={`relative w-full h-full rounded-2xl overflow-hidden shadow-2xl transition-transform duration-500 ${
                isPlaying ? "scale-100" : "scale-95"
              }`}
            >
              <img
                src={currentTrack.cover}
                alt={currentTrack.album}
                className={`w-full h-full object-cover transition-transform duration-[3000ms] ${
                  isPlaying ? "scale-110" : "scale-100"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>

            {/* Spinning vinyl */}
            <div
              className={`absolute -right-4 top-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-gray-700 bg-gray-900 ${
                isPlaying ? "animate-spin" : ""
              }`}
              style={{ animationDuration: "3s" }}
            >
              <div className="absolute inset-2 rounded-full border-2 border-gray-700" />
              <div className="absolute inset-4 rounded-full border border-gray-600" />
              <div className="absolute inset-0 m-auto w-3 h-3 rounded-full" style={{ backgroundColor: currentTrack.color }} />
            </div>
          </div>

          {/* Track Info */}
          <div className="text-center mb-6 w-full max-w-sm">
            <div className="flex items-center justify-center gap-3 mb-1">
              <h2 className="text-xl sm:text-2xl font-bold truncate">{currentTrack.title}</h2>
              <button
                onClick={() => toggleLike(currentTrack.id)}
                className="flex-shrink-0 transition-transform hover:scale-110 active:scale-95"
              >
                <Heart
                  className={`w-5 h-5 transition-colors ${
                    likedTracks.has(currentTrack.id)
                      ? "fill-red-500 text-red-500"
                      : "text-white/40 hover:text-white/70"
                  }`}
                />
              </button>
            </div>
            <p className="text-sm text-white/50 truncate">
              {currentTrack.artist} • {currentTrack.album}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="w-full max-w-sm mb-6">
            <div
              className="relative w-full h-1.5 bg-white/10 rounded-full cursor-pointer group/progress"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const percent = (e.clientX - rect.left) / rect.width;
                seek(percent * duration);
              }}
            >
              <div
                className="absolute h-full rounded-full transition-all duration-100"
                style={{
                  width: `${Math.min(progress, 100)}%`,
                  background: `linear-gradient(90deg, ${currentTrack.color}, ${currentTrack.color}CC)`,
                }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-lg opacity-0 group-hover/progress:opacity-100 transition-opacity"
                style={{ left: `calc(${Math.min(progress, 100)}% - 7px)` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-white/40 font-mono">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 sm:gap-6 mb-6 w-full">
            <button
              onClick={() => setShuffle(!shuffle)}
              className={`p-2 rounded-full transition-all hover:bg-white/10 ${
                shuffle ? "text-white" : "text-white/40"
              }`}
              title="Shuffle"
            >
              <Shuffle className="w-5 h-5" />
              {shuffle && (
                <div className="w-1 h-1 rounded-full mx-auto mt-0.5" style={{ backgroundColor: currentTrack.color }} />
              )}
            </button>

            <button
              onClick={prevTrack}
              className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-all active:scale-90"
              title="Previous"
            >
              <SkipBack className="w-6 h-6 fill-current" />
            </button>

            <button
              onClick={togglePlay}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-xl"
              style={{
                background: `linear-gradient(135deg, ${currentTrack.color}, ${currentTrack.color}BB)`,
                boxShadow: `0 8px 32px ${currentTrack.color}44`,
              }}
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 sm:w-7 sm:h-7 fill-white text-white" />
              ) : (
                <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-white text-white ml-0.5" />
              )}
            </button>

            <button
              onClick={nextTrack}
              className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-all active:scale-90"
              title="Next"
            >
              <SkipForward className="w-6 h-6 fill-current" />
            </button>

            <button
              onClick={() => setRepeat(repeat === "off" ? "all" : repeat === "all" ? "one" : "off")}
              className={`p-2 rounded-full transition-all hover:bg-white/10 ${
                repeat !== "off" ? "text-white" : "text-white/40"
              }`}
              title={`Repeat: ${repeat}`}
            >
              <RepeatIcon className="w-5 h-5" />
              {repeat !== "off" && (
                <div className="w-1 h-1 rounded-full mx-auto mt-0.5" style={{ backgroundColor: currentTrack.color }} />
              )}
            </button>
          </div>

          {/* Volume */}
          <div className="flex items-center gap-3 w-full max-w-[200px]">
            <button onClick={toggleMute} className="text-white/50 hover:text-white transition-colors">
              <VolumeIcon className="w-4 h-4" />
            </button>
            <div
              className="relative flex-1 h-1 bg-white/10 rounded-full cursor-pointer group/volume"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                setVolume(percent);
              }}
            >
              <div
                className="absolute h-full rounded-full bg-white/50 transition-all duration-100"
                style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow opacity-0 group-hover/volume:opacity-100 transition-opacity"
                style={{ left: `calc(${(isMuted ? 0 : volume) * 100}% - 6px)` }}
              />
            </div>
          </div>
        </main>

        {/* Right: Lyrics */}
        {showLyrics && (
          <div className="lg:w-[400px] border-t lg:border-t-0 lg:border-l border-white/5 bg-white/[0.01] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 flex-shrink-0">
              <h3 className="font-bold text-sm">Lyrics</h3>
              <button
                onClick={() => setShowLyrics(false)}
                className="p-1 rounded-full hover:bg-white/10 transition-colors lg:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-6 text-sm leading-relaxed">
              {currentTrack.lyrics.map((line, index) => {
                const isFirstStanzaLine = index >= firstLyricIndex && index < firstStanzaLastIndex && line !== "";
                const isHighlighted = isPreRoll ? isFirstStanzaLine : index === activeLyricIndex && line !== "";
                const isWaveActive = isPreRoll
                  ? isFirstStanzaLine && index === firstLyricIndex
                  : isHighlighted;

                return (
                  <p
                    key={index}
                    className={`mb-2 transition-all duration-300 ${
                      line === ""
                        ? "h-4"
                        : isHighlighted
                          ? "text-white font-semibold lyric-active"
                          : line.includes(":")
                            ? "text-white/80 font-semibold mt-4"
                            : "text-white/50"
                    }`}
                    aria-current={isHighlighted ? "true" : undefined}
                  >
                    {isWaveActive
                      ? [...line].map((character, characterIndex) => (
                          <span
                            key={`${index}-${characterIndex}`}
                            className="lyric-wave-char"
                            style={{ animationDelay: `${characterIndex * 45}ms` }}
                          >
                            {character === " " ? "\u00a0" : character}
                          </span>
                        ))
                      : line}
                  </p>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Playlist Sidebar */}
      <div
        className={`fixed inset-y-0 right-0 w-full sm:w-96 bg-gray-950/95 backdrop-blur-xl border-l border-white/5 z-50 transform transition-transform duration-300 ${
          showPlaylist ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <h3 className="font-bold text-lg">Queue</h3>
          <button onClick={() => setShowPlaylist(false)} className="p-2 rounded-full hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto h-[calc(100%-65px)] p-2">
          {TRACKS.map((track, index) => (
            <button
              key={track.id}
              onClick={() => {
                playTrack(index);
                if (!isPlaying) setTimeout(() => togglePlay(), 100);
              }}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all hover:bg-white/5 group/track ${
                index === currentTrackIndex ? "bg-white/5" : ""
              }`}
            >
              <div className="w-8 text-center flex-shrink-0">
                {index === currentTrackIndex && isPlaying ? (
                  <div className="flex items-end justify-center gap-0.5 h-4">
                    <div
                      className="w-0.5 rounded-full animate-bounce"
                      style={{
                        backgroundColor: track.color,
                        height: "60%",
                        animationDelay: "0ms",
                        animationDuration: "600ms",
                      }}
                    />
                    <div
                      className="w-0.5 rounded-full animate-bounce"
                      style={{
                        backgroundColor: track.color,
                        height: "100%",
                        animationDelay: "150ms",
                        animationDuration: "600ms",
                      }}
                    />
                    <div
                      className="w-0.5 rounded-full animate-bounce"
                      style={{
                        backgroundColor: track.color,
                        height: "40%",
                        animationDelay: "300ms",
                        animationDuration: "600ms",
                      }}
                    />
                  </div>
                ) : (
                  <span className="text-xs text-white/30 group-hover/track:hidden">{index + 1}</span>
                )}
                {index !== currentTrackIndex && (
                  <Play className="w-4 h-4 text-white hidden group-hover/track:block mx-auto" />
                )}
              </div>

              <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                <img src={track.cover} alt={track.album} className="w-full h-full object-cover" />
              </div>

              <div className="flex-1 min-w-0 text-left">
                <p
                  className={`text-sm font-medium truncate ${index === currentTrackIndex ? "" : "text-white/80"}`}
                  style={index === currentTrackIndex ? { color: track.color } : {}}
                >
                  {track.title}
                </p>
                <p className="text-xs text-white/40 truncate">{track.artist}</p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLike(track.id);
                }}
                className="opacity-0 group-hover/track:opacity-100 transition-opacity"
              >
                <Heart
                  className={`w-4 h-4 ${
                    likedTracks.has(track.id) ? "fill-red-500 text-red-500 opacity-100" : "text-white/40 hover:text-white/70"
                  }`}
                  style={likedTracks.has(track.id) ? { opacity: 1 } : {}}
                />
              </button>
            </button>
          ))}
        </div>
      </div>

      {showPlaylist && (
        <div className="fixed inset-0 bg-black/50 z-40 sm:block" onClick={() => setShowPlaylist(false)} />
      )}

      {/* Mobile bottom bar */}
      {!showLyrics && (
        <button
          onClick={() => setShowLyrics(true)}
          className="lg:hidden relative z-10 border-t border-white/5 bg-gray-950/90 backdrop-blur-xl px-4 py-3 text-sm text-white/60 hover:text-white transition-colors text-center"
        >
          📜 Show Lyrics
        </button>
      )}
    </div>
  );
}
