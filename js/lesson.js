document.addEventListener('DOMContentLoaded', () => {

    // ========== Theme Toggle Logic (Shared) ==========
    const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme ? savedTheme : (prefersDark ? 'dark' : 'light');

    htmlElement.setAttribute('data-theme', initialTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // ========== Tab Switching Logic ==========
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked tab
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // ========== Custom YouTube Player Logic ==========
    const playPauseBtn = document.getElementById('playPauseBtn');
    const bigPlayBtn = document.getElementById('bigPlayBtn');
    const progressBarContainer = document.getElementById('progressContainer');
    const progressBar = document.getElementById('progressBar');
    const currentTimeEl = document.getElementById('currentTime');
    const durationEl = document.getElementById('duration');
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    const controls = document.querySelector('.voca-controls');
    
    let ytPlayer;
    let progressInterval;

    // Format time in M:SS
    function formatTime(seconds) {
        if (!seconds) return "0:00";
        const min = Math.floor(seconds / 60);
        const sec = Math.floor(seconds % 60);
        return `${min}:${sec < 10 ? '0' : ''}${sec}`;
    }

    // Attach to window so YouTube API can find it
    window.onYouTubeIframeAPIReady = function() {
        ytPlayer = new YT.Player('vocaYoutubePlayer', {
            videoId: 'JhHMJCUmq28', // Example Quantum Computing Video
            playerVars: {
                'playsinline': 1,
                'controls': 0, // Disable YT controls
                'showinfo': 0,
                'rel': 0,
                'modestbranding': 1, // Hide YT logo as much as possible
                'disablekb': 1,
                'fs': 0
            },
            events: {
                'onReady': onPlayerReady,
                'onStateChange': onPlayerStateChange
            }
        });
    };

    function onPlayerReady(event) {
        durationEl.textContent = formatTime(ytPlayer.getDuration());
        
        // Custom Play/Pause Bindings
        function togglePlay() {
            const state = ytPlayer.getPlayerState();
            if (state === YT.PlayerState.PLAYING) {
                ytPlayer.pauseVideo();
            } else {
                ytPlayer.playVideo();
            }
        }

        playPauseBtn.addEventListener('click', togglePlay);
        bigPlayBtn.addEventListener('click', togglePlay);
        // We also want clicking the overlay to toggle play/pause
        const overlay = document.querySelector('.voca-video-overlay');
        if (overlay) overlay.addEventListener('click', togglePlay);

        // Click on Progress Bar to Seek
        progressBarContainer.addEventListener('click', (e) => {
            const rect = progressBarContainer.getBoundingClientRect();
            const clickPosition = (e.clientX - rect.left) / rect.width;
            const seekTime = clickPosition * ytPlayer.getDuration();
            ytPlayer.seekTo(seekTime, true);
        });
    }

    function onPlayerStateChange(event) {
        if (event.data === YT.PlayerState.PLAYING) {
            playPauseBtn.innerHTML = '<i data-lucide="pause"></i>';
            bigPlayBtn.style.display = 'none';
            lucide.createIcons();
            
            // Start tracking progress
            progressInterval = setInterval(updateProgressBar, 500);
        } else {
            playPauseBtn.innerHTML = '<i data-lucide="play"></i>';
            bigPlayBtn.style.display = 'flex';
            lucide.createIcons();
            
            // Stop tracking progress
            clearInterval(progressInterval);
        }
    }

    function updateProgressBar() {
        if (ytPlayer && ytPlayer.getCurrentTime) {
            const currentTime = ytPlayer.getCurrentTime();
            const duration = ytPlayer.getDuration();
            const percent = (currentTime / duration) * 100;
            
            progressBar.style.width = `${percent}%`;
            currentTimeEl.textContent = formatTime(currentTime);
        }
    }

    // Fullscreen Toggle (Handled via wrapper)
    fullscreenBtn.addEventListener('click', () => {
        const wrapper = document.querySelector('.voca-player-wrapper');
        if (!document.fullscreenElement) {
            if (wrapper.requestFullscreen) {
                wrapper.requestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    });

    // Hide custom controls when inactive in full screen
    let idleTimer;
    const wrapper = document.querySelector('.voca-player-wrapper');
    if (wrapper) {
        wrapper.addEventListener('mousemove', () => {
            controls.classList.add('active');
            clearTimeout(idleTimer);
            if (ytPlayer && ytPlayer.getPlayerState && ytPlayer.getPlayerState() === YT.PlayerState.PLAYING) {
                idleTimer = setTimeout(() => {
                    controls.classList.remove('active');
                }, 2500);
            }
        });
    }

    // ========== In-Lesson Deep Concept AI Search ==========
    const lessonSearchInput = document.getElementById('lessonSearchInput');
    const lessonSearchBtn = document.getElementById('lessonSearchBtn');
    const lessonAiResult = document.getElementById('lessonAiResult');
    const lessonAiLoading = document.getElementById('lessonAiLoading');
    const lessonAiContent = document.getElementById('lessonAiContent');

    if (lessonSearchBtn) {
        lessonSearchBtn.addEventListener('click', () => {
            const query = lessonSearchInput.value.trim();
            if (!query) return;

            // Show loading
            lessonAiResult.style.display = 'flex';
            lessonAiLoading.style.display = 'block';
            lessonAiContent.style.display = 'none';

            // Simulate AI API Delay
            setTimeout(() => {
                lessonAiLoading.style.display = 'none';
                lessonAiContent.style.display = 'block';
                lessonAiContent.innerHTML = `
                    <p><strong><i data-lucide="sparkles"></i> VOCA. AI Answer:</strong></p>
                    <p>${query} refers to the complex phenomenon discussed deeply in this masterclass. In essence, it describes how elements can exist concurrently in multiple definitive states mathematically, altering the course of modern computation entirely.</p>
                `;
                lucide.createIcons();
            }, 2000);
        });

        lessonSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                lessonSearchBtn.click();
            }
        });
    }
});
