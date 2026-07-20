// NIRO BIT Commercial Website JavaScript

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initSkillsShowcase();
  initStatsCounter();
  initHoverPlay();
});

// 1. Navbar Scroll & Mobile Menu Toggle
function initNavbar() {
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  if (!header || !menuToggle || !navLinks) return;

  const links = navLinks.querySelectorAll('a');

  // Change style on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Toggle mobile navigation
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    menuToggle.classList.toggle('open');
  });

  // Close navigation when a link is clicked
  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
      menuToggle.classList.remove('open');
    });
  });
}

// 2. Interactive Skills Showcase (Video Theater)
function initSkillsShowcase() {
  const showcaseList = document.getElementById('showcase-list');
  const showcaseVideo = document.getElementById('showcase-video');
  const theaterTitle = document.getElementById('theater-title');
  const theaterDesc = document.getElementById('theater-desc');
  const theaterInfo = document.querySelector('.theater-info');

  if (!showcaseList || !showcaseVideo) return;

  const skillBtns = showcaseList.querySelectorAll('.skill-btn');
  let currentPlaylist = [];
  let currentVideoIndex = 0;

  const playVideoAtIndex = (index) => {
    if (currentPlaylist.length === 0) return;
    
    currentVideoIndex = index;
    const videoSrc = currentPlaylist[currentVideoIndex];
    
    // Update video source on the inner source tag and the video tag itself
    const sourceTag = showcaseVideo.querySelector('source');
    if (sourceTag) {
      sourceTag.setAttribute('src', videoSrc);
    }
    showcaseVideo.src = videoSrc;
    showcaseVideo.load();
    
    // Attempt play (handling potential browser restrictions)
    const playPromise = showcaseVideo.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.log("Autoplay was prevented, waiting for user interaction:", error);
      });
    }

    // Update title with sequence number if multi-part
    if (theaterTitle) {
      const baseTitle = theaterTitle.getAttribute('data-base-title') || theaterTitle.textContent;
      if (currentPlaylist.length > 1) {
        theaterTitle.textContent = `${baseTitle} (Part ${currentVideoIndex + 1}/${currentPlaylist.length})`;
      } else {
        theaterTitle.textContent = baseTitle;
      }
    }
  };

  // Video ended event listener for sequential playback & looping
  showcaseVideo.addEventListener('ended', () => {
    if (currentPlaylist.length > 1) {
      const nextIndex = (currentVideoIndex + 1) % currentPlaylist.length;
      playVideoAtIndex(nextIndex);
    } else {
      // Loop single videos automatically
      showcaseVideo.play().catch(err => {
        console.log("Replay prevented:", err);
      });
    }
  });

  // Handle video playback errors and render a diagnostic message overlay
  showcaseVideo.addEventListener('error', () => {
    const existingOverlay = showcaseVideo.parentNode.querySelector('.video-error-overlay');
    if (existingOverlay) existingOverlay.remove();

    const error = showcaseVideo.error;
    let message = "Unknown error loading video file.";
    if (error) {
      switch (error.code) {
        case 1: message = "Loading aborted by your browser."; break;
        case 2: message = "Network error. The video file could not be downloaded."; break;
        case 3: message = "Decoding error. The video format or codec is not supported by your browser (e.g. H.265/HEVC on Windows Chrome)."; break;
        case 4: message = "File not found. Verify the video file exists at the specified path."; break;
      }
    }
    console.error("Video Error:", message, showcaseVideo.src);
    
    const errorOverlay = document.createElement('div');
    errorOverlay.className = "video-error-overlay";
    errorOverlay.innerHTML = `
      <div style="background: rgba(220, 38, 38, 0.95); padding: 20px; border-radius: 12px; color: white; font-weight: 500; font-size: 14px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.1); backdrop-filter: blur(8px);">
        <p style="margin: 0 0 10px 0; font-weight: 700; font-size: 16px; color: #fecaca;">⚠️ Video Playback Error</p>
        <p style="margin: 0 0 12px 0; font-size: 13px; line-height: 1.4; color: #f3f4f6;">${message}</p>
        <code style="display: block; background: rgba(0,0,0,0.4); padding: 6px 10px; border-radius: 6px; font-size: 11px; word-break: break-all; color: #a5f3fc;">${showcaseVideo.src}</code>
      </div>
    `;
    showcaseVideo.parentNode.appendChild(errorOverlay);
  });

  // Remove error overlay when a video plays successfully
  showcaseVideo.addEventListener('play', () => {
    const existingOverlay = showcaseVideo.parentNode.querySelector('.video-error-overlay');
    if (existingOverlay) existingOverlay.remove();
  });

  skillBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Deactivate all buttons
      skillBtns.forEach(b => b.classList.remove('active'));
      
      // Activate clicked button
      btn.classList.add('active');

      // Get video path and descriptions
      const videoRaw = btn.getAttribute('data-video');
      if (!videoRaw) return;
      
      currentPlaylist = videoRaw.split(',');
      const title = btn.getAttribute('data-title') || '';
      const desc = btn.getAttribute('data-desc') || '';

      // Store base title to display part indicators
      if (theaterTitle) {
        theaterTitle.setAttribute('data-base-title', title);
        theaterTitle.textContent = title;
      }
      if (theaterDesc) {
        theaterDesc.textContent = desc;
      }

      // Animate transition
      if (theaterInfo) {
        theaterInfo.style.animation = 'none';
        void theaterInfo.offsetWidth; // Trigger reflow
        theaterInfo.style.animation = 'fadeIn 0.4s ease';
      }

      // Start playing sequence from first video
      playVideoAtIndex(0);
    });
  });

  // Initialize data-base-title for the first video
  if (theaterTitle) {
    theaterTitle.setAttribute('data-base-title', theaterTitle.textContent);
  }
  
  // Parse initial active button playlist
  const activeBtn = showcaseList.querySelector('.skill-btn.active');
  if (activeBtn) {
    const videoRaw = activeBtn.getAttribute('data-video');
    if (videoRaw) {
      currentPlaylist = videoRaw.split(',');
    }
  }
}

// 3. Stats Counter Animation
function initStatsCounter() {
  const metricsSection = document.getElementById('impact');
  const numbers = document.querySelectorAll('.metric-number');
  if (!metricsSection || numbers.length === 0) return;

  let animated = false;

  const countUp = () => {
    numbers.forEach(num => {
      const target = parseInt(num.getAttribute('data-target'), 10);
      let current = 0;
      const duration = 1500; // ms
      const stepTime = Math.max(Math.floor(duration / target), 15);
      
      const timer = setInterval(() => {
        current += Math.ceil(target / (duration / stepTime));
        if (current >= target) {
          current = target;
          clearInterval(timer);
          
          if (target === 500) {
            num.textContent = '500M+';
          } else if (target === 1) {
            num.textContent = '1B+';
          } else if (target === 6) {
            num.textContent = 'USD 6B';
          } else {
            num.textContent = target;
          }
        } else {
          if (target === 6) {
            num.textContent = 'USD ' + current + 'B';
          } else if (target === 500) {
            num.textContent = current + 'M+';
          } else {
            num.textContent = current;
          }
        }
      }, stepTime);
    });
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        countUp();
        animated = true;
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  observer.observe(metricsSection);
}

// 4. Hover Play for Capability Grid (Chrome Play/Pause Promise Protected)
function initHoverPlay() {
  const videoCards = document.querySelectorAll('.action-card');
  
  videoCards.forEach(card => {
    const video = card.querySelector('.hover-play-video');
    if (!video) return;
    
    let playPromise = null;
    let shouldPause = false;
    
    card.addEventListener('mouseenter', () => {
      shouldPause = false;
      playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          console.log("Hover video play prevented:", err);
        });
      }
    });
    
    card.addEventListener('mouseleave', () => {
      shouldPause = true;
      if (playPromise !== undefined && playPromise !== null) {
        playPromise.then(() => {
          if (shouldPause) {
            video.pause();
            video.currentTime = 0;
          }
        }).catch(err => {
          // Swallow promise interruptions quietly
        });
      } else {
        video.pause();
        video.currentTime = 0;
      }
    });
  });
}
