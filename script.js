document.addEventListener("DOMContentLoaded", () => {
    // Custom Cursor
    const cursor = document.querySelector(".cursor");
    const follower = document.querySelector(".cursor-follower");
    
    document.addEventListener("mousemove", (e) => {
        cursor.style.left = e.clientX + "px";
        cursor.style.top = e.clientY + "px";
        
        setTimeout(() => {
            follower.style.left = e.clientX + "px";
            follower.style.top = e.clientY + "px";
        }, 100);
    });

    document.addEventListener("mousedown", () => {
        cursor.style.transform = "scale(0.5)";
        follower.style.transform = "translate(-50%, -50%) scale(1.5)";
    });

    document.addEventListener("mouseup", () => {
        cursor.style.transform = "scale(1)";
        follower.style.transform = "translate(-50%, -50%) scale(1)";
    });

    // Hover effect on links for cursor
    const links = document.querySelectorAll("a, .btn");
    links.forEach(link => {
        link.addEventListener("mouseenter", () => {
            follower.style.width = "50px";
            follower.style.height = "50px";
            follower.style.borderColor = "var(--primary)";
            follower.style.background = "rgba(0, 243, 255, 0.1)";
        });
        link.addEventListener("mouseleave", () => {
            follower.style.width = "30px";
            follower.style.height = "30px";
            follower.style.borderColor = "var(--secondary)";
            follower.style.background = "transparent";
        });
    });

    // Register ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // Initial load animations
    const tl = gsap.timeline();
    
    tl.fromTo(".logo", { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.8, ease: "power2.out" })
      .fromTo("nav ul li", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" }, "-=0.6")
      .fromTo(".hero-content .reveal-text", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out" }, "-=0.3")
      .fromTo(".hero-content p", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, "-=0.6")
      .fromTo(".hero-buttons", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, "-=0.6")
      .fromTo(".stat-box", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power2.out" }, "-=0.4");

    // Scroll Animations
    const fadeUpElements = document.querySelectorAll(".fade-up");
    
    fadeUpElements.forEach((el) => {
        gsap.fromTo(el, 
            { opacity: 0, y: 50 },
            { 
                opacity: 1, 
                y: 0, 
                duration: 0.8, 
                ease: "power2.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 85%", // when top of element hits 85% of viewport
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // Parallax effect on hero background
    gsap.to(".hero-bg img", {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    // Number Counter Animation
    const counters = document.querySelectorAll(".counter");
    
    counters.forEach(counter => {
        ScrollTrigger.create({
            trigger: counter,
            start: "top 90%",
            once: true,
            onEnter: () => {
                const target = +counter.getAttribute("data-target");
                const duration = 2000; // 2 seconds
                const increment = target / (duration / 16); // 60fps
                
                let current = 0;
                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        counter.innerText = Math.ceil(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.innerText = target + (target > 1000 ? "+" : "%");
                    }
                };
                updateCounter();
            }
        });
    });
});
