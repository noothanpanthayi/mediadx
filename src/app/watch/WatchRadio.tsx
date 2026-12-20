"use client";

import Hls from "hls.js";
import { useEffect, useRef, useState } from "react";
import styles from "./watch.module.css";

interface Station {
  id: number;
  category: string;
  medianame: string;
  stream: string;
  location: string;
  type: string;
}

const FAVORITES_KEY = "mediadx-watch-favorite-station-ids";

export default function WatchRadio({
  stations,
}: {
  stations: Station[];
}) {
  const [selectedStation, setSelectedStation] = useState<Station | null>(
    stations[0] ?? null,
  );
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [showStations, setShowStations] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggeredRef = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        window.localStorage.getItem(FAVORITES_KEY) ?? "[]",
      ) as unknown;
      if (
        Array.isArray(saved) &&
        saved.every((id) => Number.isSafeInteger(id))
      ) {
        setFavorites(new Set(saved as number[]));
      }
    } catch {
      // Ignore invalid local watch preferences.
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
  }, [favorites]);

  useEffect(() => {
    return () => hlsRef.current?.destroy();
  }, []);

  const visibleStations = favoritesOnly
    ? stations.filter((station) => favorites.has(station.id))
    : stations;

  function stopHls() {
    hlsRef.current?.destroy();
    hlsRef.current = null;
  }

  async function playStation(station: Station) {
    const audio = audioRef.current;
    if (!audio) return;

    setSelectedStation(station);
    stopHls();
    audio.pause();

    if (station.stream.includes(".m3u8") && Hls.isSupported()) {
      const hls = new Hls();
      hlsRef.current = hls;
      hls.loadSource(station.stream);
      hls.attachMedia(audio);
    } else {
      audio.src = station.stream;
    }

    try {
      await audio.play();
    } catch {
      setPlaying(false);
    }
  }

  function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (selectedStation && !audio.src) {
      void playStation(selectedStation);
      return;
    }
    if (audio.paused) {
      void audio.play();
    } else {
      audio.pause();
    }
  }

  function handleStationTap(station: Station) {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (station.id !== selectedStation?.id) {
      void playStation(station);
      return;
    }

    togglePlayback();
  }

  function startLongPress(stationId: number) {
    longPressTriggeredRef.current = false;
    longPressTimerRef.current = setTimeout(() => {
      longPressTriggeredRef.current = true;
      toggleFavorite(stationId);
      if ("vibrate" in navigator) navigator.vibrate(30);
    }, 550);
  }

  function cancelLongPress() {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }

  function toggleFavorite(stationId: number) {
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(stationId)) next.delete(stationId);
      else next.add(stationId);
      return next;
    });
  }

  return (
    <main className={styles.watchPage}>
      <section
        className={styles.watchShell}
      >
        <audio
          ref={audioRef}
          onPlaying={() => {
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
        />

        <div className={styles.watchHeader}>
          <span>{showStations ? "Stations" : "MediaDX"}</span>
        </div>

        {showStations ? (
          <div className={styles.stationList}>
            {visibleStations.length === 0 ? (
              <div className={styles.emptyState}>No favorites yet</div>
            ) : (
              visibleStations.map((station) => (
                <div
                  className={`${styles.stationTile} ${
                    station.id === selectedStation?.id ? styles.active : ""
                  }`}
                  key={station.id}
                  onClick={() => {
                    if (station.id !== selectedStation?.id) {
                      setShowStations(false);
                      void playStation(station);
                    } else {
                      togglePlayback();
                    }
                  }}
                >
                  <div className={styles.stationText}>
                    <strong>{station.medianame}</strong>
                    <small>{station.location || station.category}</small>
                  </div>
                  <button
                    type="button"
                    className={`${styles.tileFavorite} ${
                      favorites.has(station.id) ? styles.tileFavorited : ""
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleFavorite(station.id);
                    }}
                    aria-label={
                      favorites.has(station.id)
                        ? `Remove ${station.medianame} from favorites`
                        : `Favorite ${station.medianame}`
                    }
                  >
                    {favorites.has(station.id) ? "♥" : "♡"}
                  </button>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className={styles.player}>
            <div className={styles.playerChannelList}>
              {visibleStations.map((station) => (
                <button
                  type="button"
                  key={station.id}
                  className={`${styles.playerChannelTile} ${
                    station.id === selectedStation?.id ? styles.active : ""
                  } ${station.id === selectedStation?.id && playing ? styles.playing : ""}`}
                  onClick={() => handleStationTap(station)}
                  onPointerDown={() => startLongPress(station.id)}
                  onPointerUp={cancelLongPress}
                  onPointerCancel={cancelLongPress}
                  onPointerLeave={cancelLongPress}
                >
                  <span>{station.medianame}</span>
                  <small>{station.location || station.category}</small>
                  {favorites.has(station.id) && (
                    <b className={styles.favoriteMark} aria-hidden="true">❤️</b>
                  )}
                </button>
              ))}
            </div>
            <footer className={styles.watchFooter}>
              <button
                type="button"
                className={`${styles.favoriteFilterButton} ${
                  favoritesOnly ? styles.favoriteFilterActive : ""
                }`}
                onClick={() => setFavoritesOnly((value) => !value)}
                aria-pressed={favoritesOnly}
                aria-label={
                  favoritesOnly ? "Show all channels" : "Show favorite channels"
                }
              >
                {favoritesOnly ? "❤️" : "🤍"}
              </button>
            </footer>
          </div>
        )}
      </section>
    </main>
  );
}
