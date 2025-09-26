// Fungsi cek jawaban login
function checkAnswer() {
  const input = document.getElementById("answer").value.trim().toLowerCase();
  const correctAnswer = "blueberry"; // ganti sesuai jawaban rahasia Lia
  const loginPage = document.getElementById("loginPage");
  const homePage = document.getElementById("homePage");
  const errorMsg = document.getElementById("error-msg");

  if (input === correctAnswer) {
    // Simpan status login
    localStorage.setItem("isLoggedIn", "true");
    loginPage.classList.add("hidden");
    homePage.classList.remove("hidden");
    errorMsg.classList.add("hidden");
  } else {
    errorMsg.classList.remove("hidden");
  }
}

// Cek status login saat halaman dimuat
window.onload = function() {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  if (isLoggedIn === "true") {
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("homePage").classList.remove("hidden");
  }
};

// Logout
function logout() {
  localStorage.removeItem("isLoggedIn");
  window.location.href = "index.html";
}


let currentPage = 1;
const totalPages = 6; // Sesuaikan dengan jumlah halaman resepmu

function showPage(pageNumber) {
    // Sembunyikan semua halaman
    const pages = document.querySelectorAll('.recipe-page');
    pages.forEach(page => {
        page.classList.add('hidden');
    });

    // Tampilkan halaman yang diminta
    document.getElementById(`page-${pageNumber}`).classList.remove('hidden');

    // Atur visibilitas tombol Next dan Prev
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (pageNumber === 1) {
        prevBtn.style.visibility = 'hidden';
    } else {
        prevBtn.style.visibility = 'visible';
    }

    if (pageNumber === totalPages) {
        nextBtn.style.visibility = 'hidden';
    } else {
        nextBtn.style.visibility = 'visible';
    }
}

function nextPage() {
    if (currentPage < totalPages) {
        currentPage++;
        showPage(currentPage);
    }
}

function prevPage() {
    if (currentPage > 1) {
        currentPage--;
        showPage(currentPage);
    }
}

// Tampilkan halaman pertama saat website dimuat
document.addEventListener('DOMContentLoaded', () => {
    showPage(currentPage);
});

// =========================
// Photobooth Functions
// =========================

let stream;
let imageCapture;
const capturePositions = [
   // Ganti di script.js bagian capturePositions:
{ x: 20, y: 200, width: 280, height: 250 }, // foto 1 lebih besar
{ x: 20, y: 455, width: 280, height: 250 }, // foto 2 lebih besar  
{ x: 20, y: 755, width: 280, height: 250 }  // foto 3 lebih besar
];

function showError(message) {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
    console.error(message);
}

function showSuccess(message) {
    const successDiv = document.getElementById('success-message');
    successDiv.textContent = message;
    successDiv.classList.remove('hidden');
    setTimeout(() => {
        successDiv.classList.add('hidden');
    }, 3000);
}

function hideMessages() {
    document.getElementById('error-message').classList.add('hidden');
    document.getElementById('success-message').classList.add('hidden');
}

async function startCamera() {
    hideMessages();
    const video = document.getElementById('camera-feed');
    const startBtn = document.getElementById('startBtn');
    const takeBtn = document.getElementById('takeBtn');
    
    try {
        console.log('Meminta akses kamera...');
        
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 1280 }, 
                height: { ideal: 720 },
                facingMode: 'user' 
            }, 
            audio: false 
        });
        
        video.srcObject = stream;
        
        // Tunggu video siap
        await new Promise((resolve, reject) => {
            video.onloadedmetadata = () => {
                video.play().then(resolve).catch(reject);
            };
            video.onerror = reject;
            
            // Timeout 10 detik
            setTimeout(() => reject(new Error('Timeout loading video')), 10000);
        });
        
        // Cek ImageCapture support
        const track = stream.getVideoTracks()[0];
        if ('ImageCapture' in window) {
            imageCapture = new ImageCapture(track);
            console.log('ImageCapture berhasil dibuat');
        } else {
            console.warn('ImageCapture tidak didukung, menggunakan canvas fallback');
        }
        
        startBtn.classList.add('hidden');
        takeBtn.classList.remove('hidden');
        video.classList.remove('hidden');
        
        showSuccess('Kamera berhasil diaktifkan! 📹');
        
    } catch (error) {
        console.error("Error mengakses kamera: ", error);
        showError(`Gagal mengakses kamera: ${error.message}. Pastikan kamu mengizinkan akses kamera dan menggunakan HTTPS/localhost.`);
    }
}

async function takePhotoSequence() {
    hideMessages();
    const canvas = document.getElementById('photo-canvas');
    const context = canvas.getContext('2d');
    const photo = document.getElementById('captured-photo');
    const takeBtn = document.getElementById('takeBtn');
    const timer = document.getElementById('countdown-timer');
    const resetBtn = document.getElementById('resetBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const video = document.getElementById('camera-feed');
    
    takeBtn.classList.add('hidden');
    
    // Set canvas size sesuai frame (lebih tinggi untuk 3 foto vertikal)
    canvas.width = 340;  
    canvas.height = 1200; // lebih tinggi untuk menampung semua elemen frame 
    context.clearRect(0, 0, canvas.width, canvas.height);
    
    // Background putih untuk canvas
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    try {
        console.log('Memulai sequence foto...');
        
        for (let i = 0; i < 3; i++) {
            console.log(`Memulai foto ${i + 1} dari 3`);
            
            // Countdown 3 detik untuk setiap foto
            for (let countdown = 3; countdown > 0; countdown--) {
                timer.textContent = countdown;
                timer.classList.remove('hidden');
                console.log(`Foto ${i + 1} - Countdown: ${countdown}`);
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
            
            // Flash foto
            timer.textContent = "cekrek";
            await new Promise(resolve => setTimeout(resolve, 300));
            timer.classList.add('hidden');
            
            let imageBitmap;
            
            // Coba ImageCapture dulu, kalau gagal pakai canvas
            if (imageCapture && 'ImageCapture' in window) {
                try {
                    imageBitmap = await imageCapture.grabFrame();
                    console.log(`Foto ${i + 1} berhasil dengan ImageCapture`);
                } catch (captureError) {
                    console.warn(`ImageCapture gagal: ${captureError.message}, mencoba canvas fallback`);
                    imageBitmap = await captureFromCanvas(video);
                }
            } else {
                imageBitmap = await captureFromCanvas(video);
                console.log(`Foto ${i + 1} berhasil dengan canvas fallback`);
            }
            
            // Gambar foto ke posisi yang tepat (tanpa border tambahan)
            const pos = capturePositions[i];
            context.drawImage(imageBitmap, pos.x, pos.y, pos.width, pos.height);
            
            console.log(`Foto ${i + 1} ditempatkan di posisi x:${pos.x}, y:${pos.y}, size:${pos.width}x${pos.height}`);
        }
        
        // Gambar frame di atas semua foto (jika sudah loaded)
        const frameImage = document.getElementById('photo-frame');
        if (frameImage && frameImage.complete && frameImage.naturalWidth > 0) {
            context.drawImage(frameImage, 0, 0, canvas.width, canvas.height);
            console.log('Frame berhasil ditambahkan');
        } else {
            console.warn('Frame belum loaded atau gagal load');
        }
        
        // Convert canvas ke image
        const dataUrl = canvas.toDataURL('image/png');
        photo.src = dataUrl;
        
        // Update UI
        video.classList.add('hidden');
        photo.classList.remove('hidden');
        resetBtn.classList.remove('hidden');
        downloadBtn.classList.remove('hidden');
        
        // Stop camera
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        
        showSuccess('Foto berhasil diambil! 🎉');
        
    } catch (error) {
        console.error("Error saat mengambil foto: ", error);
        showError(`Gagal mengambil foto: ${error.message}`);
        resetPhotobooth();
    }
}

// Fallback method untuk browser yang tidak support ImageCapture
async function captureFromCanvas(video) {
    const tempCanvas = document.createElement('canvas');
    const tempContext = tempCanvas.getContext('2d');
    
    tempCanvas.width = video.videoWidth || video.clientWidth || 640;
    tempCanvas.height = video.videoHeight || video.clientHeight || 480;
    
    tempContext.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);
    
    // Convert ke ImageBitmap
    const imageData = tempContext.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
    return await createImageBitmap(imageData);
}

function downloadPhoto(link) {
    const canvas = document.getElementById('photo-canvas');
    const dataUrl = canvas.toDataURL('image/png');
    
    link.href = dataUrl;
    link.download = 'Photobooth-Lia.png';
    
    showSuccess('Foto siap didownload! 💾');
}

function resetPhotobooth() {
    hideMessages();
    
    const video = document.getElementById('camera-feed');
    const photo = document.getElementById('captured-photo');
    const startBtn = document.getElementById('startBtn');
    const takeBtn = document.getElementById('takeBtn');
    const resetBtn = document.getElementById('resetBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const timer = document.getElementById('countdown-timer');
    
    video.classList.add('hidden');
    photo.classList.add('hidden');
    timer.classList.add('hidden');
    startBtn.classList.remove('hidden');
    takeBtn.classList.add('hidden');
    resetBtn.classList.add('hidden');
    downloadBtn.classList.add('hidden');
    
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    imageCapture = null;
    
    console.log('Photobooth direset');
}

// Debug function - panggil debugPhotobooth() di console untuk troubleshoot
function debugPhotobooth() {
    console.log('=== Debug Photobooth ===');
    console.log('Stream:', stream);
    console.log('ImageCapture:', imageCapture);
    console.log('ImageCapture support:', 'ImageCapture' in window);
    console.log('getUserMedia support:', 'mediaDevices' in navigator);
    
    const video = document.getElementById('camera-feed');
    if (video) {
        console.log('Video ready state:', video.readyState);
        console.log('Video dimensions:', video.videoWidth, 'x', video.videoHeight);
        console.log('Video playing:', !video.paused);
    }
    
    console.log('Current URL:', window.location.href);
    console.log('Is HTTPS or localhost:', window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
}

// Auto-debug saat load
window.addEventListener('load', () => {
    console.log('Photobooth loaded!');
    debugPhotobooth();
});

// ===== GLOBAL MUSIC PLAYER =====
class GlobalMusicPlayer {
    constructor() {
        this.audio = null;
        this.isPlaying = false;
        this.volume = 0.5;
        this.currentTime = 0;
        this.userHasInteracted = false;
        this.init();
    }

    init() {
        // Restore music state from localStorage
        const savedState = this.getSavedState();
        if (savedState) {
            this.isPlaying = savedState.isPlaying;
            this.volume = savedState.volume;
            this.currentTime = savedState.currentTime;
            this.userHasInteracted = savedState.userHasInteracted || false;
        }

        // Create audio element
        this.createAudioElement();
        
        // Update UI when page loads
        setTimeout(() => {
            this.updateUI();
        }, 100);
        
        // Track user interaction on this page
        if (!this.userHasInteracted) {
            document.addEventListener('click', () => {
                this.userHasInteracted = true;
                this.saveState();
                
                // Try to resume music if it was playing
                if (this.isPlaying && this.audio && this.audio.readyState >= 3) {
                    this.audio.play().catch(error => {
                        console.log('Auto-resume after interaction failed:', error);
                    });
                }
            }, { once: true });
        }
        
        // Save state before page unload
        window.addEventListener('beforeunload', () => {
            this.saveState();
        });
    }

    createAudioElement() {
        if (!this.audio) {
            this.audio = new Audio();
            this.audio.loop = true;
            this.audio.volume = this.volume;
            this.audio.preload = 'metadata';
            
            // Try multiple audio sources
            this.audio.src = 'song.mp3';
            
            this.audio.addEventListener('loadedmetadata', () => {
                console.log('Audio metadata loaded');
                if (this.currentTime > 0 && this.currentTime < this.audio.duration) {
                    this.audio.currentTime = this.currentTime;
                }
            });

            this.audio.addEventListener('canplaythrough', () => {
                console.log('Audio can play through');
                // Auto-resume if was playing and user has interacted (either before or now)
                if (this.isPlaying && this.userHasInteracted) {
                    // Small delay to ensure audio is ready
                    setTimeout(() => {
                        this.audio.play().then(() => {
                            console.log('Music auto-resumed successfully');
                            this.updateUI();
                        }).catch(error => {
                            console.log('Auto-resume failed, will resume after user interaction:', error);
                            // Don't change isPlaying state, let user interaction handle it
                        });
                    }, 100);
                } else if (this.isPlaying && !this.userHasInteracted) {
                    console.log('Music was playing but waiting for user interaction to resume');
                }
            });

            this.audio.addEventListener('error', (e) => {
                console.error('Audio error:', e);
                this.handleAudioError();
            });

            this.audio.addEventListener('timeupdate', () => {
                this.currentTime = this.audio.currentTime;
            });

            this.audio.addEventListener('play', () => {
                this.isPlaying = true;
                this.updateUI();
            });

            this.audio.addEventListener('pause', () => {
                this.isPlaying = false;
                this.updateUI();
            });
        }
    }

    getSavedState() {
        try {
            const saved = localStorage.getItem('musicPlayerState');
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            console.warn('Cannot read music state from localStorage:', e);
            return null;
        }
    }

    saveState() {
        try {
            const state = {
                isPlaying: this.isPlaying,
                volume: this.volume,
                currentTime: this.audio ? this.audio.currentTime : 0,
                userHasInteracted: this.userHasInteracted
            };
            localStorage.setItem('musicPlayerState', JSON.stringify(state));
        } catch (e) {
            console.warn('Cannot save music state to localStorage:', e);
        }
    }

    toggleMusic() {
        if (!this.audio) {
            console.error('Audio not initialized');
            return;
        }

        this.userHasInteracted = true;

        if (!this.isPlaying) {
            // Try to play
            this.audio.play().then(() => {
                console.log('Music started playing');
                this.isPlaying = true;
                this.updateUI();
                this.saveState();
            }).catch(error => {
                console.error('Cannot play audio:', error);
                alert('Tidak bisa memutar musik. Pastikan file musik tersedia dan browser mendukung format audio.');
                this.handleAudioError();
            });
        } else {
            // Pause
            this.audio.pause();
            console.log('Music paused');
            this.isPlaying = false;
            this.updateUI();
            this.saveState();
        }
    }

    setVolume(volume) {
        this.volume = volume / 100;
        if (this.audio) {
            this.audio.volume = this.volume;
        }
        this.saveState();
        console.log('Volume set to:', this.volume);
    }

    updateUI() {
        const playBtn = document.getElementById('playMusicBtn');
        const musicStatus = document.getElementById('musicStatus');
        const volumeControl = document.getElementById('volumeControl');
        const volumeSlider = document.getElementById('volumeSlider');
        const volumeValue = document.getElementById('volumeValue');

        if (playBtn) {
            if (this.isPlaying) {
                playBtn.innerHTML = '<span class="emoji">⏸️</span> Pause Music';
                playBtn.classList.add('playing');
            } else {
                playBtn.innerHTML = '<span class="emoji">🎵</span> Play Music';
                playBtn.classList.remove('playing');
            }
            playBtn.disabled = false;
        }

        if (musicStatus) {
            if (this.isPlaying) {
                musicStatus.textContent = '🎶 Musik sedang diputar...';
                musicStatus.className = 'music-status music-playing';
                musicStatus.style.display = 'block';
            } else if (this.currentTime > 0) {
                musicStatus.textContent = '⏸️ Musik dijeda...';
                musicStatus.className = 'music-status music-paused';
                musicStatus.style.display = 'block';
            } else {
                musicStatus.style.display = 'none';
            }
        }

        if (volumeControl) {
            volumeControl.style.display = (this.isPlaying || this.currentTime > 0) ? 'block' : 'none';
        }

        if (volumeSlider) {
            volumeSlider.value = this.volume * 100;
        }

        if (volumeValue) {
            volumeValue.textContent = Math.round(this.volume * 100) + '%';
        }

        // Update floating control if exists
        this.updateFloatingControl();
    }

    updateFloatingControl() {
        const btn = document.getElementById('floatingPlayBtn');
        const info = document.querySelector('.floating-music-player .music-info small');
        if (btn) {
            btn.textContent = this.isPlaying ? '⏸️' : '🎵';
        }
        if (info) {
            info.textContent = this.isPlaying ? 'Playing' : 'Paused';
        }
    }

    handleAudioError() {
        const playBtn = document.getElementById('playMusicBtn');
        if (playBtn) {
            playBtn.innerHTML = '<span class="emoji">❌</span> Music Not Available';
            playBtn.disabled = true;
        }
        
        const floatingBtn = document.getElementById('floatingPlayBtn');
        if (floatingBtn) {
            floatingBtn.textContent = '❌';
            floatingBtn.disabled = true;
        }
    }

    createFloatingControls() {
        // Only create if not exists and not on main music page
        if (document.getElementById('floatingMusicControl') || document.getElementById('playMusicBtn')) {
            return;
        }

        const savedState = this.getSavedState();
        const shouldShowResumePrompt = savedState && savedState.isPlaying && savedState.userHasInteracted;

        const floatingControl = document.createElement('div');
        floatingControl.id = 'floatingMusicControl';
        
        if (shouldShowResumePrompt) {
            // Show resume prompt instead of regular control
            floatingControl.innerHTML = `
                <div class="floating-music-player resume-prompt" onclick="window.musicPlayer && window.musicPlayer.resumeMusic()">
                    <div class="resume-content">
                        <div class="resume-icon">🎵</div>
                        <div class="resume-text">
                            <div>Music was playing</div>
                            <small>Click to resume</small>
                        </div>
                    </div>
                </div>
            `;
        } else {
            // Regular floating control
            floatingControl.innerHTML = `
                <div class="floating-music-player">
                    <button id="floatingPlayBtn" onclick="window.musicPlayer && window.musicPlayer.toggleMusic()">
                        ${this.isPlaying ? '⏸️' : '🎵'}
                    </button>
                    <div class="music-info">
                        <small>${this.isPlaying ? 'Playing' : 'Paused'}</small>
                    </div>
                </div>
            `;
        }

        const style = document.createElement('style');
        style.textContent = `
            .floating-music-player {
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: linear-gradient(135deg, #667eea, #764ba2);
                color: white;
                border-radius: 50px;
                padding: 10px 20px;
                box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                z-index: 1000;
                display: flex;
                align-items: center;
                gap: 10px;
                backdrop-filter: blur(10px);
                font-family: Arial, sans-serif;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            .floating-music-player:hover {
                transform: scale(1.05);
                box-shadow: 0 6px 20px rgba(0,0,0,0.3);
            }
            
            .floating-music-player.resume-prompt {
                background: linear-gradient(135deg, #28a745, #20c997);
                animation: pulseGlow 2s ease-in-out infinite;
                padding: 12px 20px;
                border-radius: 25px;
                max-width: 200px;
            }
            
            @keyframes pulseGlow {
                0%, 100% { 
                    box-shadow: 0 4px 15px rgba(40, 167, 69, 0.4);
                    transform: scale(1);
                }
                50% { 
                    box-shadow: 0 6px 25px rgba(40, 167, 69, 0.6);
                    transform: scale(1.02);
                }
            }
            
            .resume-content {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .resume-icon {
                font-size: 20px;
                animation: bounce 1s ease-in-out infinite;
            }
            
            @keyframes bounce {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-3px); }
            }
            
            .resume-text {
                line-height: 1.3;
            }
            
            .resume-text div {
                font-size: 13px;
                font-weight: bold;
            }
            
            .resume-text small {
                font-size: 11px;
                opacity: 0.8;
            }
            
            .floating-music-player button {
                background: none;
                border: none;
                color: white;
                font-size: 18px;
                cursor: pointer;
                padding: 5px 8px;
                border-radius: 20px;
                transition: background 0.2s;
            }
            
            .floating-music-player button:hover {
                background: rgba(255,255,255,0.2);
            }
            
            .floating-music-player .music-info {
                font-size: 12px;
                opacity: 0.9;
            }
            
            @media (max-width: 480px) {
                .floating-music-player {
                    bottom: 90px;
                    right: 15px;
                    padding: 8px 15px;
                }
                
                .floating-music-player.resume-prompt {
                    padding: 10px 15px;
                    max-width: 180px;
                }
                
                .resume-text div {
                    font-size: 12px;
                }
            }
        `;

        if (!document.getElementById('floating-music-style')) {
            style.id = 'floating-music-style';
            document.head.appendChild(style);
        }
        
        document.body.appendChild(floatingControl);
        console.log(shouldShowResumePrompt ? 'Resume music prompt created' : 'Floating music control created');
    }

    // New method for resume music with better UX
    resumeMusic() {
        this.userHasInteracted = true;
        
        if (this.audio && this.audio.readyState >= 3) {
            this.audio.play().then(() => {
                console.log('Music resumed from prompt');
                this.isPlaying = true;
                this.updateUI();
                this.saveState();
                
                // Replace resume prompt with regular control
                this.replaceResumePromptWithControl();
            }).catch(error => {
                console.error('Failed to resume music:', error);
                alert('Gagal melanjutkan musik. Coba klik play manual.');
            });
        } else {
            console.log('Audio not ready, will try again');
            setTimeout(() => this.resumeMusic(), 500);
        }
    }

    replaceResumePromptWithControl() {
        const floatingControl = document.getElementById('floatingMusicControl');
        if (floatingControl) {
            floatingControl.innerHTML = `
                <div class="floating-music-player">
                    <button id="floatingPlayBtn" onclick="window.musicPlayer && window.musicPlayer.toggleMusic()">
                        ${this.isPlaying ? '⏸️' : '🎵'}
                    </button>
                    <div class="music-info">
                        <small>${this.isPlaying ? 'Playing' : 'Paused'}</small>
                    </div>
                </div>
            `;
        }
    }
}

// Create global instance safely
if (typeof window !== 'undefined') {
    window.musicPlayer = new GlobalMusicPlayer();
}

// Global functions for HTML onclick events
function toggleMusic() {
    if (window.musicPlayer) {
        window.musicPlayer.toggleMusic();
    }
}

function changeVolume() {
    const volumeSlider = document.getElementById('volumeSlider');
    if (volumeSlider && window.musicPlayer) {
        window.musicPlayer.setVolume(volumeSlider.value);
        const volumeValue = document.getElementById('volumeValue');
        if (volumeValue) {
            volumeValue.textContent = volumeSlider.value + '%';
        }
    }
}

// Auto-create floating controls and handle page-specific logic
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.musicPlayer) {
            // Create floating controls if no main controls exist
            if (!document.getElementById('playMusicBtn')) {
                window.musicPlayer.createFloatingControls();
            }
            
            // If music was playing and user has interacted before, try to resume
            const savedState = window.musicPlayer.getSavedState();
            if (savedState && savedState.isPlaying && savedState.userHasInteracted) {
                console.log('Page loaded - attempting to resume music');
                // Force update the current state
                window.musicPlayer.userHasInteracted = true;
                
                // Try to resume after a short delay
                setTimeout(() => {
                    if (window.musicPlayer.audio && window.musicPlayer.audio.readyState >= 3) {
                        window.musicPlayer.audio.play().then(() => {
                            console.log('Music resumed on page load');
                            window.musicPlayer.isPlaying = true;
                            window.musicPlayer.updateUI();
                        }).catch(error => {
                            console.log('Could not resume on page load:', error);
                        });
                    }
                }, 500);
            }
        }
    }, 1000);
});

