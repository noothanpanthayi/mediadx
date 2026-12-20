"use client";

import Hls from "hls.js";
import { CSSProperties, useEffect, useRef, useState } from "react";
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
  const [loading, setLoading] = useState(false);
  const [volume, setVolume] = useState(70);
  const audioRef = useRef<HTMLAudioElement>(null);
  const hlsRef = useRef<Hls | null>(null);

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
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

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
    setLoading(true);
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
      setLoading(false);
      setPlaying(false);
    }
  }

  function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (selectedStation && (!audio.src || audio.src !== selectedStation.stream)) {
      void playStation(selectedStation);
      return;
    }
    if (audio.paused) {
      void audio.play();
    } else {
      audio.pause();
    }
  }

  function navigate(direction: -1 | 1) {
    if (!visibleStations.length) return;
    const currentIndex = selectedStation
      ? visibleStations.findIndex(
          (station) => station.id === selectedStation.id,
        )
      : -1;
    const nextIndex =
      currentIndex < 0
        ? direction === 1
          ? 0
          : visibleStations.length - 1
        : (currentIndex + direction + visibleStations.length) %
          visibleStations.length;
    void playStation(visibleStations[nextIndex]);
  }

  function toggleFavorite(stationId: number) {
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(stationId)) next.delete(stationId);
      else next.add(stationId);
      return next;
    });
  }

  const ringStyle = {
    "--volume-angle": `${volume * 3.6}deg`,
  } as CSSProperties;

  return (
    <main className={styles.watchPage}>
      <section className={styles.watchShell}>
        <audio
          ref={audioRef}
          onPlaying={() => {
            setLoading(false);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
        />

        <div className={styles.watchHeader}>
          <button
            type="button"
            className={styles.roundButton}
            onClick={() => setShowStations((shown) => !shown)}
            aria-label={showStations ? "Show now playing" : "Show stations"}
          >
            {showStations ? "◀" : "≡"}
          </button>
          <span>{showStations ? "Stations" : "MediaDX"}</span>
          <button
            type="button"
            className={styles.favoriteFilter}
            onClick={() => setFavoritesOnly((value) => !value)}
            aria-pressed={favoritesOnly}
            aria-label="Show favorite stations"
          >
            ♥
          </button>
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
                    setShowStations(false);
                    void playStation(station);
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
            <div className={styles.nowPlaying}>
              <strong>{selectedStation?.medianame ?? "Select station"}</strong>
              <small>{loading ? "Loading…" : selectedStation?.location}</small>
            </div>

            <div className={styles.volumeDial} style={ringStyle}>
              <div className={styles.volumeInner}>
                <button
                  type="button"
                  onClick={() => setVolume((value) => Math.max(0, value - 5))}
                  aria-label="Decrease volume"
                >
                  −
                </button>
                <strong>{volume}%</strong>
                <button
                  type="button"
                  onClick={() => setVolume((value) => Math.min(100, value + 5))}
                  aria-label="Increase volume"
                >
                  +
                </button>
              </div>
            </div>

            <div className={styles.controls}>
              <button
                type="button"
                className={styles.sideControl}
                onClick={() => navigate(-1)}
                aria-label="Previous station"
              >
                ◀
              </button>
              <button
                type="button"
                className={styles.playControl}
                onClick={togglePlayback}
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? "Ⅱ" : "▶"}
              </button>
              <button
                type="button"
                className={styles.sideControl}
                onClick={() => navigate(1)}
                aria-label="Next station"
              >
                ▶
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
