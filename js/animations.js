// ===== ADVANCED ANIMATION CONTROLLER =====

class AnimationController {
  constructor() {
    this.animations = new Map();
    this.observers = new Map();
    this.init();
  }

  init() {
    this.setupScrollAnimations();
    this.setupStaggerAnimations();
    this.setupParallaxEffect();
    this.setupMouseFollowEffect();
    this.setupRevealOnScroll();
  }

  // ===== SCROLL-BASED ANIMATIONS =====
  setupScrollAnimations() {
    const elements = document.querySelectorAll('[data-scroll-animate]');
    
    const options = {
      threshold: 0.15,
      rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const animationType = entry.target.dataset.scrollAnimate || 'fadeIn';
          entry.target.style.animation = `${animationType} 0.8s ease-out forwards`;
          observer.unobserve(entry.target);
        }
      });
    }, options);

    elements.forEach(el => observer.observe(el));
    this.observers.set('scroll', observer);
  }

  // ===== STAGGER ANIMATIONS =====
  setupStaggerAnimations() {
    const staggerContainers = document.querySelectorAll('[data-stagger]');
    
    staggerContainers.forEach(container => {
      const children = Array.from(container.children);
      const delay = parseInt(container.dataset.stagger) || 100;
      
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            children.forEach((child, index) => {
              setTimeout(() => {
                child.style.opacity = '1';
                child.style.transform = 'translateY(0)';
              }, index * delay);
            });
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });
      
      // Set initial state
      children.forEach(child => {
        child.style.opacity = '0';
        child.style.transform = 'translateY(30px)';
        child.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      });
      
      observer.observe(container);
    });
  }

  // ===== PARALLAX SCROLL EFFECT =====
  setupParallaxEffect() {
    const parallaxElements = document.querySelectorAll('[data-parallax-speed]');
    
    if (parallaxElements.length === 0) return;
    
    const handleScroll = () => {
      const scrolled = window.pageYOffset;
      
      parallaxElements.forEach(element => {
        const speed = parseFloat(element.dataset.parallaxSpeed) || 0.5;
        const rect = element.getBoundingClientRect();
        const elementTop = rect.top + scrolled;
        const elementVisible = scrolled + window.innerHeight > elementTop;
        
        if (elementVisible) {
          const yPos = (scrolled - elementTop) * speed;
          element.style.transform = `translateY(${yPos}px)`;
        }
      });
    };
    
    // Throttle scroll event
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  // ===== MOUSE FOLLOW EFFECT =====
  setupMouseFollowEffect() {
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    cursor.style.cssText = `
      position: fixed;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: rgba(99, 102, 241, 0.5);
      pointer-events: none;
      z-index: 9999;
      transition: transform 0.15s ease;
      transform: translate(-50%, -50%);
      display: none;
    `;
    document.body.appendChild(cursor);

    const cursorGlow = document.createElement('div');
    cursorGlow.className = 'cursor-glow';
    cursorGlow.style.cssText = `
      position: fixed;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 2px solid rgba(99, 102, 241, 0.3);
      pointer-events: none;
      z-index: 9998;
      transition: transform 0.3s ease, width 0.3s ease, height 0.3s ease;
      transform: translate(-50%, -50%);
      display: none;
    `;
    document.body.appendChild(cursorGlow);

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.display = 'block';
      cursorGlow.style.display = 'block';
    });

    // Smooth cursor animation
    function animate() {
      const dx = mouseX - cursorX;
      const dy = mouseY - cursorY;
      
      cursorX += dx * 0.15;
      cursorY += dy * 0.15;
      
      cursor.style.left = `${mouseX}px`;
      cursor.style.top = `${mouseY}px`;
      
      cursorGlow.style.left = `${cursorX}px`;
      cursorGlow.style.top = `${cursorY}px`;
      
      requestAnimationFrame(animate);
    }
    animate();

    // Expand cursor on hover over interactive elements
    const interactiveElements = document.querySelectorAll('a, button, .btn, [role="button"]');
    interactiveElements.forEach(element => {
      element.addEventListener('mouseenter', () => {
        cursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
        cursorGlow.style.width = '60px';
        cursorGlow.style.height = '60px';
      });
      
      element.addEventListener('mouseleave', () => {
        cursor.style.transform = 'translate(-50%, -50%) scale(1)';
        cursorGlow.style.width = '40px';
        cursorGlow.style.height = '40px';
      });
    });

    // Hide on mobile
    if (window.innerWidth <= 768) {
      cursor.style.display = 'none';
      cursorGlow.style.display = 'none';
    }
  }

  // ===== REVEAL ON SCROLL (SECTIONS) =====
  setupRevealOnScroll() {
    const sections = document.querySelectorAll('.section');
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.1 });

    sections.forEach(section => {
      section.style.opacity = '0';
      section.style.transform = 'translateY(50px)';
      section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
      observer.observe(section);
    });
  }

  // ===== NUMBER COUNTER WITH EASING =====
  animateNumber(element, target, duration = 2000) {
    const start = parseInt(element.textContent) || 0;
    const startTime = performance.now();
    
    const easeOutQuad = (t) => t * (2 - t);
    
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuad(progress);
      
      const current = Math.floor(start + (target - start) * easedProgress);
      element.textContent = this.formatNumber(current);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }

  formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  }

  // ===== TEXT REVEAL ANIMATION =====
  revealText(element) {
    const text = element.textContent;
    element.textContent = '';
    element.style.opacity = '1';
    
    const chars = text.split('');
    chars.forEach((char, index) => {
      const span = document.createElement('span');
      span.textContent = char;
      span.style.opacity = '0';
      span.style.animation = `fadeIn 0.05s ease forwards ${index * 0.03}s`;
      element.appendChild(span);
    });
  }

  // ===== PULSE EFFECT =====
  pulseElement(element, duration = 1000) {
    element.style.animation = `pulse ${duration}ms ease-in-out`;
    setTimeout(() => {
      element.style.animation = '';
    }, duration);
  }

  // ===== SHAKE EFFECT =====
  shakeElement(element) {
    element.style.animation = 'shake 0.5s ease';
    setTimeout(() => {
      element.style.animation = '';
    }, 500);
  }

  // ===== TYPING EFFECT =====
  typeText(element, text, speed = 50) {
    element.textContent = '';
    let i = 0;
    
    const type = () => {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        setTimeout(type, speed);
      }
    };
    
    type();
  }

  // ===== CLEANUP =====
  destroy() {
    this.observers.forEach(observer => observer.disconnect());
    this.animations.clear();
  }
}

// ===== ADDITIONAL ANIMATION KEYFRAMES =====
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
    20%, 40%, 60%, 80% { transform: translateX(10px); }
  }

  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }

  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }

  @keyframes fadeInScale {
    from {
      opacity: 0;
      transform: scale(0.8);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes rotateIn {
    from {
      opacity: 0;
      transform: rotate(-180deg) scale(0.5);
    }
    to {
      opacity: 1;
      transform: rotate(0) scale(1);
    }
  }

  @keyframes bounceIn {
    0% {
      opacity: 0;
      transform: scale(0.3);
    }
    50% {
      transform: scale(1.05);
    }
    70% {
      transform: scale(0.9);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }
`;
document.head.appendChild(styleSheet);

// ===== INITIALIZE ANIMATION CONTROLLER =====
let animationController;

document.addEventListener('DOMContentLoaded', () => {
  animationController = new AnimationController();
  
  // Make available globally
  window.AnimationController = animationController;
  
  console.log('🎨 Animation controller initialized');
});

// ===== UTILITY FUNCTIONS =====
window.animate = {
  number: (element, target, duration) => animationController.animateNumber(element, target, duration),
  reveal: (element) => animationController.revealText(element),
  pulse: (element, duration) => animationController.pulseElement(element, duration),
  shake: (element) => animationController.shakeElement(element),
  type: (element, text, speed) => animationController.typeText(element, text, speed)
};

// ===== PERFORMANCE MONITORING =====
if (window.performance && window.performance.mark) {
  window.performance.mark('animations-loaded');
  console.log('⚡ Animations performance marked');
}
