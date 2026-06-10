document.addEventListener('DOMContentLoaded', async () => {
    // 1. Load Data from Backend API
    let siteData = {};
    try {
        const res = await fetch('data.json');
        if (res.ok) {
            siteData = await res.json();
        }
    } catch (e) {
        console.error("Failed to fetch data:", e);
    }

    // 2. Populate Basics
    if(siteData.heroTitle) document.getElementById('hero-title').textContent = siteData.heroTitle;
    if(siteData.heroSubtitle) document.getElementById('hero-subtitle').textContent = siteData.heroSubtitle;
    
    // Apply dynamic logo
    if(siteData.logo) {
        document.getElementById('main-logo').src = siteData.logo;
    }
    
    // Apply dynamic background
    if(siteData.background) {
        document.body.style.backgroundImage = `url('${siteData.background}')`;
        const panels = document.querySelectorAll('.leather-panel');
        panels.forEach(p => p.style.backgroundImage = `url('${siteData.background}')`);
    }

    // 3. Populate Links dynamically
    const linksContainer = document.getElementById('dynamic-links');
    linksContainer.innerHTML = '';
    if(siteData.links && siteData.links.length > 0) {
        siteData.links.forEach(link => {
            const a = document.createElement('a');
            a.href = link.url;
            a.target = "_blank";
            a.className = "social-btn";
            a.style.backgroundColor = link.color;
            a.innerHTML = `
                <i class="${link.icon}"></i>
                <span>${link.title}</span>
            `;
            linksContainer.appendChild(a);
        });
    }

    // 4. Populate Gallery
    const galleryGrid = document.getElementById('gallery-grid');
    galleryGrid.innerHTML = ''; 
    if(siteData.images && siteData.images.length > 0) {
        siteData.images.forEach((img, index) => {
            const item = document.createElement('div');
            item.className = 'gallery-item hidden';
            item.innerHTML = `
                <img src="${img.src}" alt="${img.title}">
                <div class="gallery-overlay">
                    <h3>${img.title}</h3>
                    <p>${img.desc}</p>
                </div>
            `;
            galleryGrid.appendChild(item);
        });
    }

    // 5. Re-initialize Intersection Observer for animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const hiddenElements = document.querySelectorAll('.hidden');
    hiddenElements.forEach((el, index) => {
        if(el.classList.contains('gallery-item')) {
            el.style.transitionDelay = `${(index % 4) * 150}ms`;
        }
        observer.observe(el);
    });
});
