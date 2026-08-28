import React, { useState, useRef, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MusicPlayer from './components/MusicPlayer';
import Playlist from './components/Playlist';
import Footer from './components/Footer';
import { playlists, portfolioUrl, githubUrl } from './data/playlists';
import './styles/App.css';


function App() {
  

  const [selectedPlaylistId, setSelectedPlaylistId] = useState(playlists[0].id);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showPlaylists, setShowPlaylists] = useState(false);
  const [volume, setVolume] = useState(0.8);


 const [isLoading, setIsLoading] = useState(true);



  const [installPrompt, setInstallPrompt] = useState(null);


  const audioRef = useRef(new Audio());


  const selectedPlaylist =
    playlists.find(p => p.id === selectedPlaylistId) || playlists[0];

  const songs = selectedPlaylist.songs;

  useEffect(() => {
  const timer = setTimeout(() => {
    setIsLoading(false);
  }, 2500);

  return () => clearTimeout(timer);
}, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {

      event.preventDefault();

      setInstallPrompt(event);

      console.log('PWA install prompt is available');
    };

    window.addEventListener(
      'beforeinstallprompt',
      handleBeforeInstallPrompt
    );

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
    };
  }, []);


  const handleInstall = async () => {

    console.log('Install button clicked');


    if (!installPrompt) {
      alert(
        'Install is not available yet. Please use your browser menu and select "Install App" if available.'
      );

      return;
    }

    
    installPrompt.prompt();

   
    const { outcome } = await installPrompt.userChoice;

    console.log('Install result:', outcome);

   
    setInstallPrompt(null);
  };

  const handleNext = useCallback(() => {

    const idx = songs.findIndex(
      s => s.id === currentSong?.id
    );

    if (idx === -1) return;

    let nextIdx = idx + 1;

    if (shuffle) {

      let randomIdx;

      do {
        randomIdx = Math.floor(
          Math.random() * songs.length
        );
      } while (
        randomIdx === idx &&
        songs.length > 1
      );

      nextIdx = randomIdx;

    } else if (nextIdx >= songs.length) {

      nextIdx = 0;
    }

    setCurrentSong(songs[nextIdx]);
    setProgress(0);
    setIsPlaying(true);

  }, [songs, currentSong, shuffle]);



  const handlePrevious = useCallback(() => {

    const idx = songs.findIndex(
      s => s.id === currentSong?.id
    );

    if (idx <= 0) return;

    setCurrentSong(songs[idx - 1]);
    setProgress(0);
    setIsPlaying(true);

  }, [songs, currentSong]);


  useEffect(() => {

    if (!currentSong) return;

    if ('mediaSession' in navigator) {

      navigator.mediaSession.metadata =
        new MediaMetadata({

          title: currentSong.title,
          artist: currentSong.artist,
          album: selectedPlaylist.name,

          artwork: [
            {
              src: currentSong.cover,
              sizes: '96x96',
              type: 'image/png'
            },
            {
              src: currentSong.cover,
              sizes: '128x128',
              type: 'image/png'
            },
            {
              src: currentSong.cover,
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: currentSong.cover,
              sizes: '256x256',
              type: 'image/png'
            },
            {
              src: currentSong.cover,
              sizes: '384x384',
              type: 'image/png'
            },
            {
              src: currentSong.cover,
              sizes: '512x512',
              type: 'image/png'
            }
          ]
        });


      // PLAY
      navigator.mediaSession.setActionHandler(
        'play',
        () => {

          setIsPlaying(true);

          audioRef.current.play();
        }
      );


      // PAUSE
      navigator.mediaSession.setActionHandler(
        'pause',
        () => {

          setIsPlaying(false);

          audioRef.current.pause();
        }
      );


      // PREVIOUS
      navigator.mediaSession.setActionHandler(
        'previoustrack',
        () => handlePrevious()
      );


      // NEXT
      navigator.mediaSession.setActionHandler(
        'nexttrack',
        () => handleNext()
      );


      // SEEK
      navigator.mediaSession.setActionHandler(
        'seekto',
        (details) => {

          if (details.fastSeek) {

            audioRef.current.fastSeek(
              details.seekTime
            );

          } else {

            audioRef.current.currentTime =
              details.seekTime;
          }

          setProgress(
            audioRef.current.currentTime
          );
        }
      );
    }


    // CLEANUP
    return () => {

      if ('mediaSession' in navigator) {

        navigator.mediaSession.setActionHandler(
          'play',
          null
        );

        navigator.mediaSession.setActionHandler(
          'pause',
          null
        );

        navigator.mediaSession.setActionHandler(
          'previoustrack',
          null
        );

        navigator.mediaSession.setActionHandler(
          'nexttrack',
          null
        );

        navigator.mediaSession.setActionHandler(
          'seekto',
          null
        );
      }
    };

  }, [
    currentSong,
    selectedPlaylist,
    handleNext,
    handlePrevious
  ]);


  useEffect(() => {

    audioRef.current.volume = volume;

  }, [volume]);

  useEffect(() => {

    if (!currentSong && songs.length) {

      setCurrentSong(songs[0]);
    }

  }, [songs, currentSong]);


  useEffect(() => {

    if (currentSong) {

      const audio = audioRef.current;

      audio.src = currentSong.audio;

      audio.preload = 'metadata';

      audio.load();

      if (isPlaying) {

        audio.play().catch(() => {});
      }
    }

  }, [currentSong]);


  useEffect(() => {

    const audio = audioRef.current;

    if (isPlaying) {

      audio.play().catch(() => {});

    } else {

      audio.pause();
    }

  }, [isPlaying]);


  useEffect(() => {

    const audio = audioRef.current;


    const handleTime = () => {

      setProgress(audio.currentTime);
    };


    const handleDuration = () => {

      setDuration(audio.duration);
    };


    const handleEnd = () => {

      if (repeat) {

        audio.currentTime = 0;

        audio.play();

      } else {

        handleNext();
      }
    };


    audio.addEventListener(
      'timeupdate',
      handleTime
    );


    audio.addEventListener(
      'loadedmetadata',
      handleDuration
    );


    audio.addEventListener(
      'ended',
      handleEnd
    );


    return () => {

      audio.removeEventListener(
        'timeupdate',
        handleTime
      );


      audio.removeEventListener(
        'loadedmetadata',
        handleDuration
      );


      audio.removeEventListener(
        'ended',
        handleEnd
      );
    };

  }, [repeat, handleNext]);


  const handleSeek = (val) => {

    audioRef.current.currentTime = val;

    setProgress(val);
  };


  const handleSelectSong = (song) => {

    setCurrentSong(song);

    setProgress(0);

    setIsPlaying(true);
  };

  const handleSelectPlaylist = (id) => {

    setSelectedPlaylistId(id);

    const newPlaylist = playlists.find(
      p => p.id === id
    );

    if (
      newPlaylist &&
      newPlaylist.songs.length
    ) {

      setCurrentSong(
        newPlaylist.songs[0]
      );

      setProgress(0);

      setIsPlaying(false);
    }
  };


  const handleRemoveSong = (songId) => {

    const pl = playlists.find(
      p => p.id === selectedPlaylist.id
    );

    if (!pl) return;

    pl.songs = pl.songs.filter(
      s => s.id !== songId
    );


    if (currentSong?.id === songId) {

      setCurrentSong(
        pl.songs.length
          ? pl.songs[0]
          : null
      );


      if (pl.songs.length === 0) {

        setIsPlaying(false);
      }
    }


    setSelectedPlaylistId(
      selectedPlaylist.id
    );
  };


  const handleVolumeChange = (val) => {

    setVolume(val);
  };

  if (isLoading) {
    return (
      <div className="splash-screen">

        <div className="splash-content">

          <div className="splash-logo">
            <img
              src="/images/music-icon.png"
              alt="VYBE Music"
            />
          </div>

          <h1 className="welcome-text">
            Welcome to <span>VYBE</span>
          </h1>

          <p className="developer-name">
            - Shubham Bisht
          </p>

        </div>

        <div className="loading-section">

          <p>Loading your music library...</p>

          <div className="loading-bar">
            <div className="loading-progress"></div>
          </div>

          <div className="loading-status">
            Preparing your listening experience
          </div>

        </div>

      </div>
    );
  }

  return (
    <div className="app-container">

      <Header
        portfolioUrl={portfolioUrl}
        githubUrl={githubUrl}
        showPlaylists={showPlaylists}
        setShowPlaylists={setShowPlaylists}
        onInstall={handleInstall}
      />

      <div className="app-main">

        <Sidebar
          playlists={playlists}
          selectedId={selectedPlaylistId}
          onSelect={handleSelectPlaylist}
          show={showPlaylists}
          onClose={() => setShowPlaylists(false)}
        />

        <div className="app-content">

          <MusicPlayer
            currentSong={currentSong}
            isPlaying={isPlaying}

            onPlayPause={() =>
              setIsPlaying(!isPlaying)
            }

            onNext={handleNext}
            onPrevious={handlePrevious}

            onShuffle={() =>
              setShuffle(!shuffle)
            }

            onRepeat={() =>
              setRepeat(!repeat)
            }

            shuffle={shuffle}
            repeat={repeat}

            progress={progress}
            duration={duration}

            onSeek={handleSeek}

            volume={volume}
            onVolumeChange={handleVolumeChange}
          />
  <div className="playlist-wrapper">
            <Playlist
              playlist={selectedPlaylist}
              currentSong={currentSong}
              onSelectSong={handleSelectSong}
              onRemoveSong={handleRemoveSong}
            />
          </div>
        </div>
      </div>

      <Footer />

    </div>
  );
}

export default App;