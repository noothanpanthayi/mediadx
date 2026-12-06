"use client";
import React, { useEffect, useRef, useState } from "react";
import styles from "./tv.module.css";
import Footer from "../components/footer/Footer";

interface Channel {
  id: number;
  category: string;
  station: string;
  title: string | null;
  location: string | null;
  url: string;
  courtesy: string | null;
  priority: number | null;
  // created_at: string; // or Date if you convert in your API
  // updated_at: string; // or Date
}

// interface ChannelState {
//   showMenu: boolean;
//   audioLoading: boolean;
//   showVinyl: boolean;
//   selectedMenu: string;
//   playerOn: boolean;
//   selectedStation: Channel;
//   created_at:Timestamp;
//   updated_at:Timestamp;
// }

interface ChannelState {
   showMenu: boolean,
    audioLoading: boolean,
    selectedMenu: string,
    playerOn: boolean,
    showVinyl: boolean,
    selectedChannel: Pick<Channel, "id" | "url">,
    hasUserSelectedChannel: boolean,
}

const FAVORITE_CHANNELS_STORAGE_KEY = "mediadx-favorite-tv-channel-ids";
const TV_CATEGORY_STORAGE_KEY = "mediadx-last-tv-category";
const TV_CATEGORIES = new Set([
  "Travel",
  "Music",
  "English",
  "Hindi",
  "Malayalam",
  "Tamil",
  "Devotional",
  "Favorites",
]);

function isChannelIdList(value: unknown): value is number[] {
    return (
      Array.isArray(value) &&
      value.every((id: unknown) => Number.isSafeInteger(id))
    );
}

function isTvCategory(value: string): boolean {
    return TV_CATEGORIES.has(value);
}

function Television({ channels }: { channels: Channel[] }) {
  const [volumeRange, setVolumeRange] = useState(10);
    const [favoriteChannelIds, setFavoriteChannelIds] = useState<Set<number>>(
      () => new Set(),
    );
    const [favoritesLoaded, setFavoritesLoaded] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Sleep timer state - track minutes directly
  const [sleepMinutes, setSleepMinutes] = useState<number>(0);
  const [isSleepActive, setIsSleepActive] = useState<boolean>(false);
  const [switchOnTime, setSwitchOnTime] = useState<number | null>(null);
  const hasStartedCounting = useRef(false);
  const prevSleepMinutes = useRef<number>(0);

  // Display variable - shows on screen
  const showMinute = sleepMinutes;
  const defaultChannel = channels.find(
    (channel) => channel.station.trim().toLowerCase().includes("sky news"),
  );

  const [state, setState] = useState<ChannelState>({
    showMenu: false,
    audioLoading: false,
    selectedMenu: "English",
    playerOn: false,
    showVinyl: false,
    hasUserSelectedChannel: false,
    selectedChannel: {
      id: defaultChannel?.id ?? 0,
      url: defaultChannel?.url ?? "53SxFKpbKDE?si=dQlU4_mDb0ovEjgv",
    },
  });
  const [tvCategoryLoaded, setTvCategoryLoaded] = useState(false);
  const tvCategoryRestoredRef = useRef(false);

  useEffect(() => {
    if (tvCategoryRestoredRef.current) return;
    tvCategoryRestoredRef.current = true;

    try {
      const savedCategory = window.localStorage.getItem(TV_CATEGORY_STORAGE_KEY);
      if (savedCategory !== null) {
        if (isTvCategory(savedCategory)) {
          setState((currentState) => ({
            ...currentState,
            selectedMenu: savedCategory,
          }));
        } else {
          console.error("Saved TV category is invalid.");
        }
      }
    } catch (error) {
      console.error("Failed to load the last TV category from local storage.", error);
    } finally {
      setTvCategoryLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!tvCategoryLoaded) return;

    try {
      window.localStorage.setItem(
        TV_CATEGORY_STORAGE_KEY,
        state.selectedMenu,
      );
    } catch (error) {
      console.error("Failed to save the last TV category to local storage.", error);
    }
  }, [state.selectedMenu, tvCategoryLoaded]);

  useEffect(() => {
    try {
      const savedFavorites = window.localStorage.getItem(
        FAVORITE_CHANNELS_STORAGE_KEY,
      );
      if (savedFavorites !== null) {
        const parsedFavorites: unknown = JSON.parse(savedFavorites);
        if (isChannelIdList(parsedFavorites)) {
          setFavoriteChannelIds(new Set(parsedFavorites));
        } else {
          console.error("Saved TV favorites have an invalid format.");
        }
      }
    } catch (error) {
      console.error("Failed to load TV favorites from local storage.", error);
    } finally {
      setFavoritesLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!favoritesLoaded) return;

    try {
      window.localStorage.setItem(
        FAVORITE_CHANNELS_STORAGE_KEY,
        JSON.stringify([...favoriteChannelIds]),
      );
    } catch (error) {
      console.error("Failed to save TV favorites to local storage.", error);
    }
  }, [favoriteChannelIds, favoritesLoaded]);

  function displayMenu() {
    updateState({
      showMenu: !state.showMenu,
    });
  }

  function updateState(props: Partial<ChannelState>) {
    setState((prevState) => {
      return {
        ...prevState,
        ...props,
      };
    });
  }

  useEffect(() => {
    setVolumeRange(volumeRange);
    if (audioRef.current) {
      audioRef.current.volume = volumeRange / 100;
    }
  }, []);

  function updateSelectedMenu(category: string) {
    setState((prevState) => {
      return {
        ...prevState,
        showMenu: false,
        selectedMenu: category,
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
  }

  function doPlay(channel: Channel) {
     console.log("IDS ####### ",channel.id, state.selectedChannel.id)
    setState((prevState) => {
      return {
        ...prevState,
        selectedChannel: {
          id:channel.id,
          url: channel.url,
        },
        hasUserSelectedChannel: true,
      };
    });
  }

  function toggleFavorite(channelId: number) {
    if (!Number.isSafeInteger(channelId) || channelId <= 0) return;

    setFavoriteChannelIds((currentFavorites) => {
      const nextFavorites = new Set(currentFavorites);
      if (nextFavorites.has(channelId)) {
        nextFavorites.delete(channelId);
      } else {
        nextFavorites.add(channelId);
      }
      return nextFavorites;
    });
  }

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
    const audio = audioRef?.current;
    if (!audio) return;

    if (audio.paused) {
      audio.play();
      setState((prevState) => {
        return {
          ...prevState,
          playerOn: true,
        };
      });
    } else {
      audio.pause();
      setState((prevState) => {
        return {
          ...prevState,
          playerOn: false,
        };
      });
    }
  }

  function stopRadio() {
    const audio = audioRef?.current;
    if (!audio) return;
    audio.pause();
    setState((prevState) => {
      return {
        ...prevState,
        playerOn: false,
      };
    });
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

  const handleMediaSwitch = () => {
    window.location.href = "/";
  }

  const imageMap: Record<string, string> = {
    Krishna: "/krishna.gif",
    "Radio Ayyappa": "/ayyappa.png",
    Ganesha: "/ganesha.png",
    Sai: "/sainew1.png",
    Hanuman: "/hanuman.png",
  };
  const currentChannel = channels.find(
    (channel) => channel.id === state.selectedChannel.id,
  );
  const currentChannelIsFavorite = favoriteChannelIds.has(
    state.selectedChannel.id,
  );
  const visibleChannels =
    state.selectedMenu === "Favorites"
      ? channels.filter((channel) => favoriteChannelIds.has(channel.id))
      : channels.filter(
          (channel) =>
            channel.category === state.selectedMenu.toLowerCase(),
        );

  return (
    <>
      <audio ref={audioRef} />
      <div className={radio}>
        <div className={headerSection}>
          <div className={titlePanel}>
            <div>MediaDX</div>
            <div onClick={handleMediaSwitch} className={mediaSwitch} title="Listen to Radio">📻</div>
            <div>HD Television</div>
          </div>

          <ul className={lcd}>
            <iframe 
              style={{ width: "100%", height: "100%" }}
              src={`https://www.youtube.com/embed/${state.selectedChannel.url}&autoplay=${state.hasUserSelectedChannel ? 1 : 0}&mute=0`}
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            ></iframe>
          </ul>

          <div className={favoriteRow}>
            <div className={favoritePanel}>
              <button
                type="button"
                className={favoriteButton}
                aria-label={
                  currentChannelIsFavorite
                    ? `Remove ${currentChannel?.station ?? "channel"} from favorites`
                    : `Add ${currentChannel?.station ?? "channel"} to favorites`
                }
                aria-pressed={currentChannelIsFavorite}
                disabled={!currentChannel}
                onClick={() => {
                  if (currentChannel) toggleFavorite(currentChannel.id);
                }}
              >
                {currentChannelIsFavorite ? "❤️" : "🩶"}
              </button>
            </div>
          </div>

          <div onClick={displayMenu} className={selectedMenuItem}>
            <div></div>
            <div> {state.selectedMenu}</div>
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
              {state.selectedMenu !== "Favorites" && (
                <div
                  onClick={() => updateSelectedMenu("Favorites")}
                  className={menuItem}
                >
                  ❤️ Favorites
                </div>
              )}
              {state.selectedMenu !== "Travel" && (
                <div
                  onClick={() => updateSelectedMenu("Travel")}
                  className={`${menuItem} ${c1}`}
                >
                  Travel
                </div>
              )}
              {state.selectedMenu !== "Music" && (
                <div
                  onClick={() => updateSelectedMenu("Music")}
                  className={`${menuItem} ${c2}`}
                >
                  Music
                </div>
              )}
              {state.selectedMenu !== "English" && (
                <div
                  onClick={() => updateSelectedMenu("English")}
                  className={`${menuItem} ${c3}`}
                >
                  English
                </div>
              )}
              {state.selectedMenu !== "Hindi" && (
                <div
                  onClick={() => updateSelectedMenu("Hindi")}
                  className={`${menuItem} ${c4}`}
                >
                  Hindi
                </div>
              )}
              {state.selectedMenu !== "Malayalam" && (
                <div
                  onClick={() => updateSelectedMenu("Malayalam")}
                  className={`${menuItem} ${c5}`}
                >
                  Malayalam
                </div>
              )}
              {state.selectedMenu !== "Tamil" && (
                <div
                  onClick={() => updateSelectedMenu("Tamil")}
                  className={`${menuItem} ${c6}`}
                >
                  Tamil
                </div>
              )}
              {state.selectedMenu !== "Devotional" && (
                <div
                  onClick={() => updateSelectedMenu("Devotional")}
                  className={`${menuItem} ${c7}`}
                >
                  Devotional
                </div>
              )}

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
              {visibleChannels.length === 0 && state.selectedMenu === "Favorites" ? (
                <div className={emptyFavorites}>No favorite TV channels yet.</div>
              ) : (
                visibleChannels.map((channel) => {
                  return (
                    <React.Fragment key={channel.id}>
                      <div
                        onClick={() => doPlay(channel)}
                        className={
                          channel.id === state.selectedChannel?.id
                            ? selectedRadioTile
                            : radioTile
                        }
                      >
                        {channel.station}
                      </div>
                    </React.Fragment>
                  );
                })
              )}
            </div>
          )}
        </div>
        <div className={footerSection}>
          <Footer/>
        </div>
      </div>
    </>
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
  mediaSwitch,
  headerSection,
  scrollable,
  favoriteRow,
  favoritePanel,
  favoriteButton,
  emptyFavorites,
  author,
  c1,
  c2,
  c3,
  c4,
  c5,
  c6,
  c7,
  radioconsole,
  sleepMinute,
  switchContainer,
  switchInput,
  switchSlider,
} = styles;
export default Television;
