"use client";
import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import {
  DndContext,
  KeyboardCode,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import styles from "./radio.module.css";
import Image from "next/image";
// import { Timestamp } from "next/dist/server/lib/cache-handlers/types";
import Footer from "./components/footer/Footer";

interface Station {
  id: number;
  category: string;
  medianame: string;
  stream: string;
  website: string;
  frequency: string;
  location: string;
  type: string;
  hits: string;
  approved: string;
  priority: number;
  courtesy: string;
  courtesylink: string;
  medianameshort: string;
}

interface RadioState {
  showMenu: boolean;
  audioLoading: boolean;
  showVinyl: boolean;
  selectedMenu: string;
  playerOn: boolean;
  selectedStation: Station;
}

const FAVORITES_STORAGE_KEY = "mediadx-favorite-station-ids";
const FAVORITE_ORDER_STORAGE_KEY = "mediadx-favorite-station-order";
const RADIO_VIEW_STORAGE_KEY = "mediadx-last-radio-view";

interface SavedRadioView {
  selectedMenu: string;
  showFavoritesOnly: boolean;
  selectedStationId: number;
}

function isStationIdList(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.every((id: unknown) => Number.isSafeInteger(id))
  );
}

function getOrderedFavoriteStations(
  stations: Station[],
  favoriteStationIds: Set<number>,
  favoriteStationOrder: number[],
): Station[] {
  const stationsById = new Map(stations.map((station) => [station.id, station]));
  const orderedFavorites = favoriteStationOrder.flatMap((id) => {
    const station = stationsById.get(id);
    return station && favoriteStationIds.has(id) ? [station] : [];
  });
  const orderedIds = new Set(orderedFavorites.map((station) => station.id));

  return [
    ...orderedFavorites,
    ...stations.filter(
      (station) =>
        favoriteStationIds.has(station.id) && !orderedIds.has(station.id),
    ),
  ];
}

function getAlphabeticalStations(stations: Station[]): Station[] {
  const collator = new Intl.Collator(undefined, {
    sensitivity: "base",
    numeric: true,
  });
  const getSortName = (station: Station) => {
    const withoutFrequency = station.medianame
      .replace(/^\s*\d+(?:\.\d+)?\s+/i, "")
      .trim();

    return withoutFrequency
      .replace(/^(?:air|radio)\s+/i, "")
      .trim();
  };

  return [...stations].sort((a, b) => {
    const nameComparison = collator.compare(
      getSortName(a),
      getSortName(b),
    );
    return nameComparison || collator.compare(a.medianame, b.medianame);
  });
}

function isSavedRadioView(value: unknown): value is SavedRadioView {
  return (
    typeof value === "object" &&
    value !== null &&
    "selectedMenu" in value &&
    typeof value.selectedMenu === "string" &&
    "showFavoritesOnly" in value &&
    typeof value.showFavoritesOnly === "boolean" &&
    "selectedStationId" in value &&
    typeof value.selectedStationId === "number" &&
    Number.isSafeInteger(value.selectedStationId)
  );
}

function Radio({ stations }: { stations: Station[] }) {
  const [volumeRange, setVolumeRange] = useState(10);
  const [playbackError, setPlaybackError] = useState("");
  const [favoriteStationIds, setFavoriteStationIds] = useState<Set<number>>(
    () => new Set(),
  );
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);
  const [favoriteStationOrder, setFavoriteStationOrder] = useState<number[]>(
    () => [],
  );
  const [favoriteOrderLoaded, setFavoriteOrderLoaded] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [radioViewLoaded, setRadioViewLoaded] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const radioViewRestoredRef = useRef(false);
  const suppressFavoriteClickRef = useRef(false);
  const autoSkipRef = useRef({
    category: "",
    attemptedStationIds: new Set<number>(),
  });
  const dragSensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: {
        start: [KeyboardCode.Space],
        cancel: [KeyboardCode.Esc],
        end: [KeyboardCode.Space],
      },
    }),
  );

  // Sleep timer state - track minutes directly
  const [sleepMinutes, setSleepMinutes] = useState<number>(0);
  const [isSleepActive, setIsSleepActive] = useState<boolean>(false);
  const [switchOnTime, setSwitchOnTime] = useState<number | null>(null);
  const hasStartedCounting = useRef(false);
  const prevSleepMinutes = useRef<number>(0);

  // Display variable - shows on screen
  const showMinute = sleepMinutes;

  useEffect(() => {
    try {
      const savedFavorites = window.localStorage.getItem(
        FAVORITES_STORAGE_KEY,
      );
      if (savedFavorites !== null) {
        const parsedFavorites: unknown = JSON.parse(savedFavorites);
        if (isStationIdList(parsedFavorites)) {
          setFavoriteStationIds(new Set(parsedFavorites));
        } else {
          console.error("Saved radio favorites have an invalid format.");
        }
      }
    } catch (error) {
      console.error("Failed to load radio favorites from local storage.", error);
    } finally {
      setFavoritesLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!favoritesLoaded) return;

    try {
      window.localStorage.setItem(
        FAVORITES_STORAGE_KEY,
        JSON.stringify([...favoriteStationIds]),
      );
    } catch (error) {
      console.error("Failed to save radio favorites to local storage.", error);
    }
  }, [favoriteStationIds, favoritesLoaded]);

  useEffect(() => {
    try {
      const savedOrder = window.localStorage.getItem(
        FAVORITE_ORDER_STORAGE_KEY,
      );
      if (savedOrder !== null) {
        const parsedOrder: unknown = JSON.parse(savedOrder);
        if (isStationIdList(parsedOrder)) {
          setFavoriteStationOrder([...new Set(parsedOrder)]);
        } else {
          console.error("Saved radio favorite order has an invalid format.");
        }
      }
    } catch (error) {
      console.error(
        "Failed to load radio favorite order from local storage.",
        error,
      );
    } finally {
      setFavoriteOrderLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!favoritesLoaded || !favoriteOrderLoaded) return;

    try {
      const orderedIds = getOrderedFavoriteStations(
        stations,
        favoriteStationIds,
        favoriteStationOrder,
      ).map((station) => station.id);
      window.localStorage.setItem(
        FAVORITE_ORDER_STORAGE_KEY,
        JSON.stringify(orderedIds),
      );
    } catch (error) {
      console.error(
        "Failed to save radio favorite order to local storage.",
        error,
      );
    }
  }, [
    favoriteOrderLoaded,
    favoriteStationIds,
    favoriteStationOrder,
    favoritesLoaded,
    stations,
  ]);

  const [state, setState] = useState<RadioState>({
    showMenu: false,
    audioLoading: false,
    selectedMenu: "Hindi",
    playerOn: false,
    showVinyl: false,
    selectedStation: {
      id: 0,
      category: "",
      medianame: "",
      stream: "",
      website: "",
      frequency: "",
      location: "",
      type: "",
      hits: "",
      approved: "",
      priority: 0,
      courtesy: "",
      courtesylink: "",
      medianameshort: "",
    },
  });

  useEffect(() => {
    if (radioViewRestoredRef.current) return;
    radioViewRestoredRef.current = true;

    try {
      const savedView = window.localStorage.getItem(RADIO_VIEW_STORAGE_KEY);
      if (savedView !== null) {
        const parsedView: unknown = JSON.parse(savedView);
        if (isSavedRadioView(parsedView)) {
          const savedStation = stations.find(
            (station) => station.id === parsedView.selectedStationId,
          );
          setState((currentState) => ({
            ...currentState,
            selectedMenu: parsedView.selectedMenu,
            selectedStation: savedStation ?? currentState.selectedStation,
          }));
          setShowFavoritesOnly(parsedView.showFavoritesOnly);
        } else {
          console.error("Saved radio view has an invalid format.");
        }
      }
    } catch (error) {
      console.error("Failed to load the last radio view from local storage.", error);
    } finally {
      setRadioViewLoaded(true);
    }
  }, [stations]);

  useEffect(() => {
    if (!radioViewLoaded) return;

    try {
      window.localStorage.setItem(
        RADIO_VIEW_STORAGE_KEY,
        JSON.stringify({
          selectedMenu: state.selectedMenu,
          showFavoritesOnly,
          selectedStationId: state.selectedStation.id,
        } satisfies SavedRadioView),
      );
    } catch (error) {
      console.error("Failed to save the last radio view to local storage.", error);
    }
  }, [
    radioViewLoaded,
    showFavoritesOnly,
    state.selectedMenu,
    state.selectedStation.id,
  ]);

  function displayMenu() {
    updateState({
      showMenu: !state.showMenu,
    });
  }

  function updateState(props: Partial<RadioState>) {
    setState((prevState) => {
      return {
        ...prevState,
        ...props,
      };
    });
  }

  function toggleFavorite(stationId: number) {
    if (!Number.isSafeInteger(stationId) || stationId <= 0) return;

    const isFavorite = favoriteStationIds.has(stationId);
    const currentOrder = getOrderedFavoriteStations(
      stations,
      favoriteStationIds,
      favoriteStationOrder,
    ).map((station) => station.id);
    setFavoriteStationIds((currentFavorites) => {
      const nextFavorites = new Set(currentFavorites);
      if (nextFavorites.has(stationId)) {
        nextFavorites.delete(stationId);
      } else {
        nextFavorites.add(stationId);
      }
      return nextFavorites;
    });
    setFavoriteStationOrder(
      isFavorite
        ? currentOrder.filter((id) => id !== stationId)
        : [...currentOrder, stationId],
    );
  }

  function handleFavoriteDragEnd({ active, over }: DragEndEvent) {
    window.setTimeout(() => {
      suppressFavoriteClickRef.current = false;
    }, 0);

    if (!over || active.id === over.id) return;

    const oldIndex = visibleStations.findIndex(
      (station) => station.id === active.id,
    );
    const newIndex = visibleStations.findIndex(
      (station) => station.id === over.id,
    );
    if (oldIndex < 0 || newIndex < 0) return;

    setFavoriteStationOrder(
      arrayMove(
        visibleStations.map((station) => station.id),
        oldIndex,
        newIndex,
      ),
    );
  }

  function handleFavoriteDragStart() {
    suppressFavoriteClickRef.current = true;
  }

  function playFavoriteStation(station: Station) {
    if (suppressFavoriteClickRef.current) {
      suppressFavoriteClickRef.current = false;
      return;
    }

    doPlay(station);
  }

  function toggleFavoritesView() {
    setShowFavoritesOnly((showingFavorites) => !showingFavorites);
    updateState({ showMenu: false });
  }

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volumeRange / 100;
    }
    if (videoRef.current) {
      videoRef.current.volume = volumeRange / 100;
    }

    const video = videoRef.current;
    const handleVideoError = () => {
      if (!video) return;
      const message = video.error ? `Video playback error code=${video.error.code}` : "Video playback error";
      console.error(message, video.error);
      setPlaybackError(message);
    };
    video?.addEventListener("error", handleVideoError);

    return () => {
      video?.removeEventListener("error", handleVideoError);
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, []);

  function isVideoStream(stream: string) {
    return /\.m3u8(\?|$)/i.test(stream?.toLowerCase() ?? "");
  }

  function isSafariBrowser() {
    if (typeof navigator === "undefined") return false;
    const ua = navigator.userAgent;
    return /Safari/.test(ua) && !/Chrome|CriOS|Chromium|Edg|Firefox|FxiOS/.test(ua);
  }

  function updateSelectedMenu(category: string) {
    const selectingFavorites = category === "Favorites";
    setShowFavoritesOnly(selectingFavorites);
    setState((prevState) => {
      return {
        ...prevState,
        showMenu: false,
        selectedMenu: selectingFavorites ? prevState.selectedMenu : category,
      };
    });
  }

  // audio.oncanplaythrough = () => {
  //   updateState({
  //     audioLoading: false,
  //     playerOn: true,
  //   });
  // };

  function setVolume(e: React.ChangeEvent<HTMLInputElement>) {
    const newVolume = parseInt(e.target.value);
    if (newVolume === 100) window.navigator.vibrate(500);
    setVolumeRange(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume / 100;
    }
    if (videoRef.current) {
      videoRef.current.volume = newVolume / 100;
    }
  }

  function doPlay(station: Station, isAutomaticSkip = false) {
    if (!isAutomaticSkip) {
      autoSkipRef.current.category = station.category;
      autoSkipRef.current.attemptedStationIds.clear();
    }

    const audio = audioRef.current;
    const video = videoRef.current;
    const isVideo = isVideoStream(station.stream);
    document.title = `${station.medianame}-${station.location || ""}`;

    if (isVideo) {
      if (!video) return;
      audio?.pause();
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      updateState({
        audioLoading: true,
        selectedStation: station,
      });

      const canPlayNative =
        video.canPlayType("application/vnd.apple.mpegurl") !== "" ||
        video.canPlayType("application/x-mpegURL") !== "";

      console.log(
        "HLS playback start",
        { stream: station.stream, canPlayNative, hlsSupported: Hls.isSupported() }
      );

      const startVideo = () => {
        video.onplaying = () => {
          autoSkipRef.current.attemptedStationIds.clear();
          updateState({
            audioLoading: false,
            playerOn: true,
            showVinyl:
              station.type.toLowerCase().includes("music") ||
              station.category.toLowerCase().includes("music") ||
              station.type.toLowerCase().includes("artists") ||
              station.category.toLowerCase().includes("devotional"),
          });
          setPlaybackError("");
        };
        video
          .play()
          .catch((err) => {
            if (err?.name === "AbortError") return;
            console.log("Error playing video stream", err);
            setPlaybackError(`Video play failed: ${err?.message ?? err}`);
          });
      };

      const isSafari = isSafariBrowser();
      const useHlsJs = Hls.isSupported() && (!canPlayNative || !isSafari);
      console.log("HLS playback mode", { canPlayNative, isSafari, useHlsJs });

      if (useHlsJs) {
        const hls = new Hls({
          xhrSetup: (xhr, url) => {
            xhr.withCredentials = false;
          },
        });
        hlsRef.current = hls;
        hls.attachMedia(video);
        hls.on(Hls.Events.MEDIA_ATTACHED, () => {
          hls.loadSource(station.stream);
        });
        hls.on(Hls.Events.MANIFEST_PARSED, startVideo);
        hls.on(Hls.Events.ERROR, (event, data) => {
          const message = `HLS error type=${data.type} details=${data.details} fatal=${data.fatal}`;
          console.error("HLS error", message, event, data);
          const isIgnoredManifestError =
            data.fatal &&
            data.type === Hls.ErrorTypes.NETWORK_ERROR &&
            data.details === Hls.ErrorDetails.MANIFEST_LOAD_ERROR;

          if (!data.fatal || isIgnoredManifestError) {
            if (isIgnoredManifestError) {
              console.warn("Ignored fatal HLS manifest load error", message);
            }
            return;
          }

          setPlaybackError(message);
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.error("HLS network error, trying recover...");
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.error("HLS media error, trying recover...");
              hls.recoverMediaError();
              break;
            default:
              hls.destroy();
              break;
          }
        });
      } else {
        video.src = station.stream;
        video.load();
        startVideo();
      }
    } else {
      if (!audio) return;
      const shouldPlay =
        audio.paused || (audio.src && audio.src !== station.stream);
      video?.pause();
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }

      if (shouldPlay) {
        updateState({
          audioLoading: true,
          selectedStation: station,
        });
        audio.src = station.stream;
        audio.onplaying = () => {
          autoSkipRef.current.attemptedStationIds.clear();
          updateState({
            audioLoading: false,
            playerOn: true,
            showVinyl:
              station.type.toLowerCase().includes("music") ||
              station.category.toLowerCase().includes("music") ||
              station.type.toLowerCase().includes("artists") ||
              station.category.toLowerCase().includes("devotional"),
          });
        };
        audio.play().catch((err) => {
          if (err?.name === "AbortError") return;
          console.log("Error ", err);
          setPlaybackError(`Audio play failed: ${err?.message ?? err}`);
        });
      } else {
        audio.pause();
        setState((prevState) => {
          return {
            ...prevState,
            playerOn: false,
            audioLoading: false,
          };
        });
      }
    }
  }

  useEffect(() => {
    if (!state.audioLoading) return;

    const loadingStation = state.selectedStation;
    const loadingTimeoutMs =
      /SMART-TV|SMARTTV|Tizen|Web0S|WebOS|NetCast|HbbTV|Android TV|GoogleTV|BRAVIA/i.test(
        navigator.userAgent,
      )
        ? 20000
        : 8000;
    const timeout = window.setTimeout(() => {
      const audio = audioRef.current;
      const video = videoRef.current;

      audio?.pause();
      video?.pause();
      if (audio) {
        audio.onplaying = null;
        audio.removeAttribute("src");
        audio.load();
      }
      if (video) {
        video.onplaying = null;
      }
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      if (video) {
        video.removeAttribute("src");
        video.load();
      }

      const autoSkip = autoSkipRef.current;
      const navigationKey = showFavoritesOnly
        ? "favorites"
        : state.selectedMenu.toLowerCase() === "all streams"
          ? "all streams"
          : loadingStation.category;
      if (autoSkip.category !== navigationKey) {
        autoSkip.category = navigationKey;
        autoSkip.attemptedStationIds.clear();
      }
      autoSkip.attemptedStationIds.add(loadingStation.id);

      const navigationStations = showFavoritesOnly
        ? getOrderedFavoriteStations(
            stations,
            favoriteStationIds,
            favoriteStationOrder,
          )
        : state.selectedMenu.toLowerCase() === "all streams"
          ? getAlphabeticalStations(stations)
          : stations.filter(
              (station) => station.category === loadingStation.category,
            );
      const currentIndex = navigationStations.findIndex(
        (station) => station.id === loadingStation.id,
      );
      let nextStation: Station | undefined;

      if (currentIndex >= 0) {
        for (let offset = 1; offset < navigationStations.length; offset += 1) {
          const candidate =
            navigationStations[
              (currentIndex + offset) % navigationStations.length
            ];
          if (!autoSkip.attemptedStationIds.has(candidate.id)) {
            nextStation = candidate;
            break;
          }
        }
      }

      if (nextStation) {
        console.warn(
          `Stopped loading ${loadingStation.medianame} after ${loadingTimeoutMs / 1000} seconds; trying ${nextStation.medianame}`,
        );
        doPlayRef.current(nextStation, true);
        return;
      }

      console.warn(
        `Stopped loading after trying every station in ${loadingStation.category}`,
      );
      setState((prevState) => ({
        ...prevState,
        audioLoading: false,
        playerOn: false,
      }));
    }, loadingTimeoutMs);

    return () => window.clearTimeout(timeout);
  }, [
    favoriteStationIds,
    favoriteStationOrder,
    showFavoritesOnly,
    state.audioLoading,
    state.selectedMenu,
    state.selectedStation,
    stations,
  ]);

  const doPlayRef = useRef(doPlay);

  useEffect(() => {
    doPlayRef.current = doPlay;
  });

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.mediaSession) return;

    const mediaSession = navigator.mediaSession;
    const navigationStations = showFavoritesOnly
      ? getOrderedFavoriteStations(
          stations,
          favoriteStationIds,
          favoriteStationOrder,
        )
      : state.selectedMenu.toLowerCase() === "all streams"
        ? getAlphabeticalStations(stations)
        : stations.filter(
            (station) => station.category === state.selectedMenu.toLowerCase(),
          );
    const currentIndex = navigationStations.findIndex(
      (station) => station.id === state.selectedStation.id,
    );

    if (!navigationStations.length || !state.selectedStation.id) {
      mediaSession.metadata = null;
      mediaSession.playbackState = "none";
      return;
    }

    const changeStation = (direction: -1 | 1) => {
      const nextIndex =
        currentIndex < 0
          ? direction === 1
            ? 0
            : navigationStations.length - 1
          : (currentIndex + direction + navigationStations.length) %
            navigationStations.length;
      const nextStation = navigationStations[nextIndex];

      if (nextStation.id !== state.selectedStation.id) {
        doPlayRef.current(nextStation);
      }
    };

    const previousTrack = () => changeStation(-1);
    const nextTrack = () => changeStation(1);
    mediaSession.setActionHandler("previoustrack", previousTrack);
    mediaSession.setActionHandler("nexttrack", nextTrack);
    mediaSession.setActionHandler("seekbackward", previousTrack);
    mediaSession.setActionHandler("seekforward", nextTrack);

    if (typeof MediaMetadata !== "undefined") {
      mediaSession.metadata = new MediaMetadata({
        title: state.selectedStation.medianame,
        artist: state.selectedStation.location,
        album: state.selectedStation.category,
      });
    }
    mediaSession.playbackState = state.playerOn ? "playing" : "paused";

    return () => {
      mediaSession.setActionHandler("previoustrack", null);
      mediaSession.setActionHandler("nexttrack", null);
      mediaSession.setActionHandler("seekbackward", null);
      mediaSession.setActionHandler("seekforward", null);
    };
  }, [
    favoriteStationIds,
    favoriteStationOrder,
    showFavoritesOnly,
    state.playerOn,
    state.selectedMenu,
    state.selectedStation,
    stations,
  ]);

  function CountDown({ speed }: { speed: number }) {
    const [max, setMax] = useState(speed);

    useEffect(() => {
      const handler = setInterval(() => {
        setMax((prev) => {
          if (prev <= 0) {
            clearInterval(handler);

            setMax(0);

            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(handler); // cleanup on unmount
    }, []);

    return max;
  }

  function muteRadio() {
    const isVideo = isVideoStream(state.selectedStation.stream);
    const media = isVideo ? videoRef.current : audioRef.current;
    if (!media) return;

    if (media.paused) {
      media.play();
      setState((prevState) => ({
        ...prevState,
        playerOn: true,
      }));
    } else {
      media.pause();
      setState((prevState) => ({
        ...prevState,
        playerOn: false,
      }));
    }
  }

  function stopRadio() {
    const isVideo = isVideoStream(state.selectedStation.stream);
    const media = isVideo ? videoRef.current : audioRef.current;
    if (!media) return;
    media.pause();
    setState((prevState) => ({
      ...prevState,
      playerOn: false,
    }));
  }

  function showDateTime() {
    const raw = new Date().toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    return raw.replace(/,/g, "").replace("AM", "am").replace("PM", "pm");
  }

  // Handle timer button click - increase by 15 minutes
  function handleTimerClick() {
    setSleepMinutes((prev) => prev + 15);
  }

  function handleMediaSwitch() {
    window.location.href = "/tv";
  }

  // Handle sleep switch toggle
  function handleSwitchToggle(e: React.ChangeEvent<HTMLInputElement>) {
    const checked = e.target.checked;
    if (checked) {
      // Switch turned ON
      prevSleepMinutes.current = sleepMinutes;
      hasStartedCounting.current = false;
      setSwitchOnTime(Date.now());
      setIsSleepActive(true);
    } else {
      // Switch turned OFF - reset timer to 00
      setSleepMinutes(0);
      prevSleepMinutes.current = 0;
      hasStartedCounting.current = false;
      setSwitchOnTime(null);
      setIsSleepActive(false);
    }
  }

  // Countdown effect - decrements timer every minute
  useEffect(() => {
    if (isSleepActive && sleepMinutes > 0 && switchOnTime !== null) {
      const interval = setInterval(() => {
        hasStartedCounting.current = true;
        setSleepMinutes((prev) => (prev > 0 ? prev - 1 : 0));
      }, 60000); // 60000 ms = 1 minute

      return () => clearInterval(interval);
    }
  }, [isSleepActive, switchOnTime]);

  // Simple monitor - when display transitions to 0, stop the radio
  useEffect(() => {
    if (isSleepActive && showMinute === 0 && prevSleepMinutes.current > 0) {
      stopRadio();
      setIsSleepActive(false);
      setSwitchOnTime(null);
      hasStartedCounting.current = false;
    }
    prevSleepMinutes.current = showMinute;
  }, [showMinute, isSleepActive]);

  const imageMap: Record<string, string> = {
    Krishna: "/krishna.gif",
    "Radio Ayyappa": "/ayyappa.png",
    Ganesha: "/ganesha.png",
    Sai: "/sainew1.png",
    Hanuman: "/hanuman.png",
  };
  const currentStationIsFavorite = favoriteStationIds.has(
    state.selectedStation.id,
  );
  const courtesyLink =
    typeof state.selectedStation?.courtesylink === "string"
      ? state.selectedStation.courtesylink.trim()
      : "";
  const visibleStations = showFavoritesOnly
    ? getOrderedFavoriteStations(
        stations,
        favoriteStationIds,
        favoriteStationOrder,
      )
    : state.selectedMenu.toLowerCase() === "all streams"
      ? getAlphabeticalStations(stations)
      : stations.filter(
          (station) => station.category === state.selectedMenu.toLowerCase(),
        );

  return (
    <>
      <audio ref={audioRef} style={{ display: "none" }} />
      <video
        ref={videoRef}
        playsInline
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          opacity: 0,
          pointerEvents: "none",
        }}
      />
      <div className={radio}>
        <div className={headerSection}>
          <div className={titlePanel}>
            <div>MediaDX</div>
            <div
              title="Watch TV"
              onClick={handleMediaSwitch}
              className={mediaSwitch}
            >
              📺
            </div>
            {/* <button
              type="button"
              title={
                showFavoritesOnly
                  ? "Show all radio stations"
                  : "Show favorite radio stations"
              }
              aria-label={
                showFavoritesOnly
                  ? "Show all radio stations"
                  : "Show favorite radio stations"
              }
              aria-pressed={showFavoritesOnly}
              onClick={toggleFavoritesView}
              className={favoriteNavButton}
            >
              ❤️
            </button> */}
            <div>HD Radio</div>
          </div>

          <ul onClick={muteRadio} className={lcd}>
            {/* <li className={station}> */}

            <li
              className={
                state.playerOn && !state.audioLoading ? animatedTitle : station
              }
            >
              {state.selectedStation.medianame || "Internet Radio"}
            </li>

            {/* {state.selectedStation.frequency ? ( */}
            <li className={freqPanel}>
              {
                // state.selectedStation.frequency ? (
                <div className={flex}>
                  <div>
                    {!state.audioLoading &&
                      state.playerOn &&
                      imageMap[state.selectedStation.medianame] && (
                        <div style={{ position: "relative" }}>
                          <Image
                            style={{
                              background: "none",
                              position: "absolute",
                              top: "-10px",
                              left: "-90px",
                            }}
                            src={imageMap[state.selectedStation.medianame]}
                            alt={"image"}
                            width={100}
                            height={100}
                            // className={musicGraph}
                            priority={true}
                          />
                        </div>
                      )}
                  </div>
                  {state.selectedStation.frequency ? (
                    <>
                      <div className={frequency}>
                        <div>&nbsp;</div>
                        <div>
                          {state.selectedStation.frequency.split(" ")[0]}
                        </div>
                      </div>
                      <div className={freqMode}>
                        {state.selectedStation.frequency.split(" ")[1]}
                      </div>

                      <div className={band}>
                        {state.selectedStation.frequency.split(" ")[2]}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className={streaming}>Streaming Audio</div>
                    </>
                  )}
                  {/* <div>{loadingPlaying()}</div> */}
                  {!state.audioLoading && state.playerOn ? (
                    <div style={{ position: "relative" }}>
                      <Image
                        src={"/musicgraph.gif"}
                        alt={"image"}
                        width={0}
                        height={0}
                        className={musicGraph}
                        priority={true}
                      />
                      {state.showVinyl && (
                        <Image
                          style={{
                            position: "absolute",
                            top: "5px",
                            left: "15px",
                          }}
                          src={"/lprecord.gif"}
                          alt={"image"}
                          width={100}
                          height={100}
                          // className={musicGraph}
                          priority={true}
                        />
                      )}
                    </div>
                  ) : (
                    !state.audioLoading && (
                      <div style={{ color: "red", fontSize: "23px" }}>
                        &#128263;
                      </div>
                    )
                  )}
                  {state.audioLoading && <div className={ldsHourglass}></div>}
                  {state.audioLoading && (
                    <div className={countDownColor}>
                      {/* <div className={circle}>
                      <CountDown speed={state.selectedStation.priority} />
                    </div> */}
                    </div>
                  )}
                </div>
              }
            </li>

            <li className={place}>
              {state.selectedStation?.location || "Listen Live Radio"}&nbsp;
            </li>
            <li className={tagline}>
              {state.selectedStation?.type || "From Anywhere, Any Time"}&nbsp;
            </li>
            <li>
              <div className={courtesy}>
                {courtesyLink ? (
                  <div>
                    Courtesy&nbsp;
                    <a
                      onClick={(e) => e?.stopPropagation()}
                      target="_blank"
                      href={courtesyLink}
                    >
                      {state.selectedStation?.courtesy}
                    </a>
                  </div>
                ) : (
                  <div aria-hidden="true" />
                )}
                <div className={dateTime}>
                  {showDateTime()}
                  <button
                    type="button"
                    className={favoriteButton}
                    aria-label={
                      currentStationIsFavorite
                        ? `Remove ${state.selectedStation.medianame} from favorites`
                        : `Add ${state.selectedStation.medianame} to favorites`
                    }
                    aria-pressed={currentStationIsFavorite}
                    disabled={!state.selectedStation.id}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleFavorite(state.selectedStation.id);
                    }}
                  >
                    {currentStationIsFavorite ? "❤️" : "🩶"}
                  </button>
                </div>
              </div>
            </li>
          </ul>
          <div className={topControls}>
            <div className={volumeSection}>
              <div id="volumePanel">
                <div>
                  <input
                    onChange={(e) => setVolume(e)}
                    type="range"
                    min="1"
                    max="100"
                    step="1"
                    value={volumeRange}
                    className={slider}
                  />
                </div>
              </div>
            </div>
            <div className={sleepSection}>
              <div
                id="volumePanel"
                className={switchContainer}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                }}
              >
                <button
                  onClick={handleTimerClick}
                  className={sleepMinute}
                  style={{
                    cursor: "pointer",
                    color: isSleepActive ? "red" : "#fff",
                  }}
                >
                  {String(showMinute).padStart(2, "0")}
                </button>
                <label className={styles.switch}>
                  <input
                    type="checkbox"
                    className={switchInput}
                    checked={isSleepActive}
                    onChange={handleSwitchToggle}
                    disabled={showMinute === 0}
                  />
                  <span className={switchSlider}></span>
                </label>
              </div>
            </div>
          </div>
          {/* {playbackError && (
            <div
              style={{
                color: "#ff6666",
                background: "rgba(255, 0, 0, 0.08)",
                padding: "8px 12px",
                borderRadius: "8px",
                marginTop: "12px",
                fontSize: "0.9rem",
                lineHeight: 1.4,
              }}
            >
              <strong>Playback issue:</strong> {playbackError}
            </div>
          )} */}

          {/* <div
          id="volumePanel"
          style={{
            margin: "3px 0px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div className={radioLabel}>Volume</div>
          <div>
            <input
              onChange={(e) => {
                setVolume(e);
              }}
              type="range"
              min="1"
              max="100"
              step="1"
              value={volumeRange}
              className={slider}
            />
          </div>
        </div> */}

          <div onClick={displayMenu} className={selectedMenuItem}>
            <div></div>
            <div>
              {showFavoritesOnly ? (
                <>
                  ❤️{" "}Favorites
                </>
              ) : (
                state.selectedMenu
              )}
            </div>
            {state.showMenu ? (
              <div className={arrow}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path d="M2 11l6-6 6 6H2z" />
                </svg>
              </div>
            ) : (
              <div className={arrow}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path d="M2 5l6 6 6-6H2z" />
                </svg>
              </div>
            )}
          </div>
        
          {state.showMenu && (
            <div className={menu}>
              {!showFavoritesOnly && (
                <div
                  onClick={() => updateSelectedMenu("Favorites")}
                  className={`${menuItem} ${favoriteMenuItem}`}
                >
                  <span className={favoriteMenuIcon}>❤️</span>{" "}Favorites
                </div>
              )}
              {(showFavoritesOnly || state.selectedMenu !== "Artists") && (
                <div
                  onClick={() => updateSelectedMenu("Artists")}
                  className={`${menuItem} ${c1}`}
                >
                  Artists
                </div>
              )}
              {(showFavoritesOnly || state.selectedMenu !== "Music") && (
                <div
                  onClick={() => updateSelectedMenu("Music")}
                  className={`${menuItem} ${c2}`}
                >
                  Music
                </div>
              )}
              {(showFavoritesOnly || state.selectedMenu !== "International") && (
                <div
                  onClick={() => updateSelectedMenu("International")}
                  className={`${menuItem} ${c3}`}
                >
                  International
                </div>
              )}
              {(showFavoritesOnly || state.selectedMenu !== "Hindi") && (
                <div
                  onClick={() => updateSelectedMenu("Hindi")}
                  className={`${menuItem} ${c4}`}
                >
                  Hindi
                </div>
              )}
              {(showFavoritesOnly || state.selectedMenu !== "Malayalam") && (
                <div
                  onClick={() => updateSelectedMenu("Malayalam")}
                  className={`${menuItem} ${c5}`}
                >
                  Malayalam
                </div>
              )}
              {(showFavoritesOnly || state.selectedMenu !== "Tamil") && (
                <div
                  onClick={() => updateSelectedMenu("Tamil")}
                  className={`${menuItem} ${c6}`}
                >
                  Tamil
                </div>
              )}
              {(showFavoritesOnly || state.selectedMenu !== "Devotional") && (
                <div
                  onClick={() => updateSelectedMenu("Devotional")}
                  className={`${menuItem} ${c7}`}
                >
                  Devotional
                </div>
              )}
              {(showFavoritesOnly || state.selectedMenu !== "All Streams") && (
                <div
                  onClick={() => updateSelectedMenu("All Streams")}
                  className={`${menuItem} ${c8}`}
                >
                  All Streams
                </div>
              )}
              {/* <div
                  onClick={() => displayMenu()}
                  className={`${menuItem} ${closeMenu1}`}
                >
                  X
                </div> */}

              {/* <div className={menuItem}>&nbsp;</div>
            <div className={menuItem}>&nbsp;</div>
            <div className={menuItem}>&nbsp;</div>
            <div className={menuItem}>&nbsp;</div> */}
            </div>
          )}
        </div>
        <div className={scrollable}>
          {!state.showMenu && (
            <div className={grid}>
              {showFavoritesOnly && visibleStations.length > 0 ? (
                <DndContext
                  sensors={dragSensors}
                  collisionDetection={closestCenter}
                  onDragStart={handleFavoriteDragStart}
                  onDragEnd={handleFavoriteDragEnd}
                  onDragCancel={() => {
                    window.setTimeout(() => {
                      suppressFavoriteClickRef.current = false;
                    }, 0);
                  }}
                >
                  <SortableContext
                    items={visibleStations.map((station) => station.id)}
                    strategy={rectSortingStrategy}
                  >
                    {visibleStations.map((station) => (
                      <SortableFavoriteTile
                        key={station.id}
                        station={station}
                        isSelected={station.id === state.selectedStation?.id}
                        onPlay={playFavoriteStation}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              ) : (
                visibleStations.map((station) => (
                  <React.Fragment key={station.id}>
                    <div
                      onClick={() => doPlay(station)}
                      className={
                        station.id === state.selectedStation?.id
                          ? selectedRadioTile
                          : radioTile
                      }
                    >
                      {station.medianameshort}
                    </div>
                  </React.Fragment>
                ))
              )}
              {showFavoritesOnly && visibleStations.length === 0 && (
                <div className={emptyFavorites}>
                  No favorite radio stations yet.
                </div>
              )}
            </div>
          )}
        </div>
        <div className={footerSection}>
          <Footer />

          {/* <div className={footer}>
            <div>MediaDX</div>
            <div className={author}>Developed by Noothan Krishnan</div>
          </div> */}
        </div>
      </div>
    </>
  );
}

function SortableFavoriteTile({
  station,
  isSelected,
  onPlay,
}: {
  station: Station;
  isSelected: boolean;
  onPlay: (station: Station) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: station.id });
  const style: React.CSSProperties = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    transition,
    zIndex: isDragging ? 1 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => onPlay(station)}
      onKeyUp={(event) => {
        if (event.key === "Enter") onPlay(station);
      }}
      {...attributes}
      {...listeners}
      className={`${isSelected ? selectedRadioTile : radioTile} ${styles.favoriteDragTile} ${isDragging ? styles.favoriteDragTileDragging : ""}`}
    >
      {station.medianameshort}
    </div>
  );
}

const {
  frequency,
  streaming,
  lcd,
  radio,
  station,
  freqPanel,
  place,
  tagline,
  grid,
  radioTile,
  menuItem,
  favoriteMenuItem,
  favoriteMenuIcon,
  selectedMenuItem,
  menu,
  selectedRadioTile,
  ldsHourglass,
  courtesy,
  dateTime,
  animatedTitle,
  musicGraph,
  titlePanel,
  flex,
  sleepNo,
  flexRow,
  freqMode,
  band,
  loading,
  countDownColor,
  circle,
  slider,
  radioLabel,
  arrow,
  footer,
  footerSection,
  volumeSection,
  sleepSection,
  headerSection,
  scrollable,
  author,
  c1,
  c2,
  c3,
  c4,
  c5,
  c6,
  c7,
  c8,
  radioconsole,
  mediaSwitch,
  favoriteNavButton,
  favoriteButton,
  emptyFavorites,
  topControls,
  sleepMinute,
  switchContainer,
  switchInput,
  switchSlider,
  closeMenu1,
} = styles;
export default Radio;
