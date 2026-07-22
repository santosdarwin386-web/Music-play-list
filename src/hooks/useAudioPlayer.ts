import { useState, useRef, useCallback, useEffect } from "react";
import { tracks, Track } from "../data/tracks";

export type RepeatMode = "off" | "all" | "one";

export function useAudioPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [isLoading, setIsLoading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const connectedAudioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack: Track = tracks[currentTrackIndex];

  // Initialize audio element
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

  // Setup Web Audio API analyser for visualizer
  const ensureAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    if (!analyserRef.current) {
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      analyserRef.current.smoothingTimeConstant = 0.8;
    }
    // Connect audio element to analyser (only once)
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

  const getAnalyser = useCallback(() => analyserRef.current, []);

  // Load a track
  const loadTrack = useCallback(
    (track: Track) => {
      if (!audioRef.current) return;
      setIsLoading(true);
      audioRef.current.src = track.audioUrl;
      audioRef.current.load();
    },
    []
  );

  // When track changes, load it
  useEffect(() => {
    loadTrack(currentTrack);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrackIndex]);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoadedMetadata = () => {
      setDuration(audio.duration);
      setIsLoading(false);
    };

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const onEnded = () => {
      if (repeat === "one") {
        audio.currentTime = 0;
        audio.play();
      } else if (shuffle) {
        let next = Math.floor(Math.random() * tracks.length);
        while (next === currentTrackIndex && tracks.length > 1) {
          next = Math.floor(Math.random() * tracks.length);
        }
        setCurrentTrackIndex(next);
        setTimeout(() => setIsPlaying(true), 100);
      } else if (currentTrackIndex < tracks.length - 1) {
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
      setIsLoading(false);
      if (isPlaying) {
        audio.play().catch(() => {});
      }
    };

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      setIsLoading(false);
      console.error("Audio loading error");
    };

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
    };
  }, [currentTrackIndex, isPlaying, repeat, shuffle]);

  // Play / Pause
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
      let next = Math.floor(Math.random() * tracks.length);
      while (next === currentTrackIndex && tracks.length > 1) {
        next = Math.floor(Math.random() * tracks.length);
      }
      playTrack(next);
    } else {
      playTrack((currentTrackIndex + 1) % tracks.length);
    }
  }, [currentTrackIndex, shuffle, playTrack]);

  const prevTrack = useCallback(() => {
    // If more than 3 seconds in, restart current track
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    playTrack(currentTrackIndex === 0 ? tracks.length - 1 : currentTrackIndex - 1);
  }, [currentTrackIndex, playTrack]);

  const seek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    if (audioRef.current) {
      audioRef.current.volume = v;
    }
    if (v > 0) {
      setIsMuted(false);
      if (audioRef.current) audioRef.current.muted = false;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      return next;
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeat((prev) => {
      if (prev === "off") return "all";
      if (prev === "all") return "one";
      return "off";
    });
  }, []);

  return {
    currentTrack,
    currentTrackIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    isLoading,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    playTrack,
    getAnalyser,
  };
}
