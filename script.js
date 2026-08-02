/* ==========================================================================
   01. CENTRAL CONTENT DATABASE ARCHIVE
   ========================================================================== */
// Whenever you finish an artwork, sketch, or diary log, append a new block to the top of this array!
const artDatabase = [

    {
        // post-002
        slug: "wip-kamen-rider-black",
        title: "WIP! Kamen Rider Black",    
        year: "2026",
        month: "August",
        date: "AUGUST 01, 2026",
        // Pass a bracketed list of image paths instead of a single string!
        image: [
            "images/Illustration2.2r.jpg",
            "images/Illustration2.4r.jpg"
        ],
        caption: `Drawing my Favourite Kamen Rider.<br><br>
        This is the first time I actually gave the rough anatomy a set of <strong> balls</strong>...<br>
        ...and surprisingly, it helped, haha.

        <div style="text-align: right; font-size: 13px; opacity: 0.5; margin-top: 15px;">
            — Saturday 9:36 PM
        </div>`,
        tags: ["rkgk"]
    },

    {
        // post-001
        slug: "first-post",
        title: "HOME",
        year: "2026",
        month: "July",
        date: "JULY 29, 2026",
        image: "", 
        caption: `I guess I'm home.<br>
        Feels great to have a personal base, and I'll take care of it.<br><br>

        <em>cozy~</em>

        <div style="text-align: right; font-size: 13px; opacity: 0.5; margin-top: 15px;">
            — Wednesday 5:44 PM
        </div>`,
        tags: ["thoughts"]
    },
];

// Active layout state trackers
let currentGlobalTag = "all";

/* ==========================================================================
   02. DYNAMIC LAYOUT RENDERING ENGINE (WITH PERMALINKS & COPY BUTTON)
   ========================================================================== */
function displayPosts(filterTag = "all", filterYear = null, filterMonth = null, isolateSlug = null) {
    const postFeed = document.getElementById("posts-column");
    if (!postFeed) return;
    
    postFeed.innerHTML = ""; 

    let filteredData = artDatabase;

    // Route A: If the URL is isolating a single post, filter out everything else completely
    if (isolateSlug) {
        filteredData = artDatabase.filter(post => post.slug === isolateSlug);
        
        // Add a clean minimalist "Back to Feed" shortcut if looking at a single post page
        if (filteredData.length > 0) {
            const backBtn = document.createElement("div");
            backBtn.style.marginBottom = "30px";
            backBtn.innerHTML = `<button onclick="window.location.hash = '#posts'" style="background:transparent; border:1px solid var(--border-color); color:var(--text-color); font-family:inherit; padding:8px 12px; cursor:pointer;">[ ← Back to Timeline ]</button>`;
            postFeed.appendChild(backBtn);
        }
    } else {
        // Route B: Standard feed views (Filter by tab category tags and time constraints)
        filteredData = filterTag === "all" 
            ? artDatabase 
            : artDatabase.filter(post => post.tags.includes(filterTag));

        if (filterYear && filterMonth) {
            filteredData = filteredData.filter(post => post.year === filterYear && post.month === filterMonth);
        }
    }

    if (filteredData.length === 0) {
        postFeed.innerHTML = `<p class="caption">[ LOG MESSAGE: NO ARCHIVES DISCOVERED FOR SELECTION ]</p>`;
        return;
    }

    // Process array matrices into physical DOM container cards
    filteredData.forEach((post) => {
        const article = document.createElement("article");
        const tagHTML = post.tags.map(t => `<span>#${t}</span>`).join(" ");
        
        let mediaHTML = "";
        
        if (post.videoFile) {
            if (Array.isArray(post.videoFile)) {
                const countClass = `collage-count-${post.videoFile.length}`;
                mediaHTML = `
                    <div class="collage-grid-matrix ${countClass}" style="display: grid; gap: 16px; margin-bottom: 12px; width: 100%;">
                        ${post.videoFile.map(vidSrc => `
                            <div class="collage-item" style="width: 100%; overflow: hidden; border-radius: 4px; background-color: var(--dashboard-bg);">
                                <video controls loop muted playsinline class="portfolio-video" style="width: 100%; height: 100%; object-fit: contain; display: block;">
                                    <source src="${vidSrc}" type="video/mp4">
                                </video>
                            </div>
                        `).join("")}
                    </div>
                `;
            } else {
                mediaHTML = `
                    <div class="media-container">
                        <video controls loop muted playsinline poster="${post.image || ''}" class="portfolio-video">
                            <source src="${post.videoFile}" type="video/mp4">
                        </video>
                    </div>
                `;
            }
        } else if (post.youtubeId) {
            mediaHTML = `
                <div class="media-container" style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; margin-bottom: 12px;">
                    <iframe 
                        src="https://www.youtube-nocookie.com/embed/${post.youtubeId}?controls=1&loop=1&playlist=${post.youtubeId}&rel=0&modestbranding=1" 
                        title="YouTube video player" 
                        frameborder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                        allowfullscreen 
                        style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; border-radius: 4px;">
                    </iframe>
                </div>
            `;
        } else if (post.image && (Array.isArray(post.image) || post.image.trim() !== "")) {
            let imagesHTML = "";
            if (Array.isArray(post.image)) {
                const countClass = `collage-count-${post.image.length}`;
                imagesHTML = `
                    <div class="collage-grid-matrix ${countClass}" style="display: grid; gap: 16px; margin-bottom: 12px; width: 100%;">
                        ${post.image.map(imgSrc => `
                            <div class="collage-item" style="width: 100%; overflow: hidden; border-radius: 4px; background-color: var(--dashboard-bg);">
                                <img src="${imgSrc}" alt="Content Artifact View" style="width: 100%; height: 100%; object-fit: contain; display: block;">
                            </div>
                        `).join("")}
                    </div>
                `;
            } else {
                imagesHTML = `
                    <div class="media-container">
                        <img src="${post.image}" alt="Content Artifact View">
                    </div>
                `;
            }
            mediaHTML = imagesHTML;
        }

        // DYNAMIC TAG PERMALINK GENERATOR: Match the hash prefix to the active feed layout row
        let urlPrefix = "post"; // Fallback default folder flag
        
        if (currentGlobalTag && currentGlobalTag !== "all") {
            urlPrefix = currentGlobalTag; // Uses 'thoughts', 'art', 'video', or 'rkgk' dynamically
        }

        const postPermalink = `${window.location.origin}${window.location.pathname}#${urlPrefix}/${post.slug}`;

        article.innerHTML = `
            <div class="post-header-meta">
                <div class="post-title-top">${post.title}</div>
                <div class="post-date-top">${post.date}</div>
            </div>
            
            ${mediaHTML}
                 
            <div class="caption">${post.caption}</div>
            <div class="post-footer">
                <span class="tags">${tagHTML}</span>
                <!-- Minimalist Share Link Copy Action Button -->
                <button class="copy-permalink-btn" onclick="copyPermalinkLink('${postPermalink}', this)">[ Copy Link ]</button>
            </div>
        `;
        postFeed.appendChild(article);
    });
}

/* ==========================================================================
   03. AUTOMATED COLLAPSIBLE SIDEBAR TREE BUILDER
   ========================================================================== */
function generateArchiveTree() {
    const treeContainer = document.getElementById("archive-tree");
    if (!treeContainer) return;
    
    treeContainer.innerHTML = "";
    const yearsMap = {};
    
    artDatabase.forEach(post => {
        if (!yearsMap[post.year]) {
            yearsMap[post.year] = new Set();
        }
        yearsMap[post.year].add(post.month);
    });

    const sortedYears = Object.keys(yearsMap).sort((a, b) => b - a);

    sortedYears.forEach((year, index) => {
        const detailsFolder = document.createElement("details");
        detailsFolder.className = "archive-year-folder";
        
        if (index === 0) {
            detailsFolder.setAttribute("open", "true");
        }
        
        detailsFolder.innerHTML = `<summary class="archive-year-summary">${year}</summary>`;
        
        const monthList = document.createElement("ul");
        monthList.className = "archive-months-list";

        const months = Array.from(yearsMap[year]);
        
        months.forEach(month => {
            const li = document.createElement("li");
            li.innerHTML = `<button onclick="filterByTimeline('${year}', '${month}', this)">${month}</button>`;
            monthList.appendChild(li);
        });

        detailsFolder.appendChild(monthList);
        treeContainer.appendChild(detailsFolder);
    });
}

function filterByTimeline(year, month, element) {
    document.querySelectorAll(".archive-months-list button").forEach(btn => btn.classList.remove("active"));
    element.classList.add("active");
    displayPosts(currentGlobalTag, year, month);
}

/* ==========================================================================
   04. NAVIGATION INTERFACE PANEL MANAGEMENT (WITH HASH ROUTER DISPATCH)
   ========================================================================== */
function filterFeed(tag) {
    const targetHash = tag === "all" ? "#posts" : `#${tag}`;
    
    // LOGIC FIX: If the user clicks a nav tab button they are ALREADY viewing, force a manual trigger reset!
    if (window.location.hash === targetHash) {
        resolveUrlRoute();
    } else {
        // Otherwise, alter the URL string hash normally and let hashchange handle it
        window.location.hash = targetHash;
    }
}

function switchTab(targetTab) {
    document.querySelectorAll(".tab-content").forEach(tab => tab.classList.remove("active"));
    
    if (targetTab === 'home') {
        document.querySelectorAll("nav button").forEach(btn => btn.classList.remove("active"));
        document.getElementById("btn-home").classList.add("active");
        document.getElementById("home-page").classList.add("active");
    } else if (targetTab === 'posts') {
        document.getElementById("posts-page-wrapper").classList.add("active");
    } else if (targetTab === 'about') {
        document.querySelectorAll("nav button").forEach(btn => btn.classList.remove("active"));
        document.getElementById("btn-about").classList.add("active");
        document.getElementById("about-page").classList.add("active");
    }
}

// Master Deep Link Resolver Engine: Decodes URLs on page change or launch
function resolveUrlRoute() {
    const hash = window.location.hash || "#home";
    
    // Clear menu highlighting tracking hooks across the whole navigation layer
    document.querySelectorAll("nav button").forEach(btn => btn.classList.remove("active"));
    
    if (hash === "#home") {
        switchTab('home');
    } else if (hash === "#about") {
        switchTab('about');
    } else if (hash.includes("/") && !hash.startsWith("#posts/")) {
        // MATCH DETECTED: Decodes patterns like #thoughts/slug, #video/slug, #art/slug, or #post/slug
        const hashParts = hash.split("/");
        const routePrefix = hashParts[0].replace("#", ""); 
        const postSlug = hashParts[1]; 
        
        currentGlobalTag = routePrefix === "post" ? "all" : routePrefix;
        
        switchTab('posts');
        
        const targetBtn = document.getElementById(`btn-${currentGlobalTag}`);
        if (targetBtn) targetBtn.classList.add("active");
        
        const gridContainer = document.getElementById("studio-grid");
        const feedColumn = document.getElementById("posts-column");

        if (currentGlobalTag === 'art' || currentGlobalTag === 'rkgk' || currentGlobalTag === 'video') {
            if (gridContainer) gridContainer.classList.add("grid-view-active"); 
        } else {
            if (gridContainer) gridContainer.classList.remove("grid-view-active"); 
        }

        if (currentGlobalTag === 'thoughts') {
            if (feedColumn) feedColumn.classList.add("diary-mode-active"); 
        } else {
            if (feedColumn) feedColumn.classList.remove("diary-mode-active"); 
        }
        
        displayPosts("all", null, null, postSlug);
    } else {
        // Handle normal category tag navigation (#posts, #art, #video, #thoughts, #rkgk)
        const activeFeedTag = hash === "#posts" ? "all" : hash.replace("#", "");
        currentGlobalTag = activeFeedTag;
        switchTab('posts');
        
        const targetBtn = document.getElementById(`btn-${activeFeedTag}`);
        if (targetBtn) targetBtn.classList.add("active");
        
        // --- FIXED SIDEBAR CALENDAR RESET TARGET MECHANISM ---
        // Strip out highlight tracking selectors from whichever timeline calendar month was clicked
        document.querySelectorAll(".archive-months-list button").forEach(btn => btn.classList.remove("active"));
        // -----------------------------------------------------

        const gridContainer = document.getElementById("studio-grid");
        const feedColumn = document.getElementById("posts-column");
        
        if (activeFeedTag === 'art' || activeFeedTag === 'rkgk' || activeFeedTag === 'video') {
            if (gridContainer) gridContainer.classList.add("grid-view-active");
        } else {
            if (gridContainer) gridContainer.classList.remove("grid-view-active");
        }
        
        if (activeFeedTag === 'thoughts') {
            if (feedColumn) feedColumn.classList.add("diary-mode-active");
        } else {
            if (feedColumn) feedColumn.classList.remove("diary-mode-active");
        }
        
        // Pass ONLY your main active category tag keyword so old trailing month filters evaluate to null
        displayPosts(activeFeedTag);
    }
}


/* ==========================================================================
   05. SYSTEM BOOTSTRAP INITIALIZATION ENGINE
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
    // Persistent theme checks
    const savedTheme = localStorage.getItem("portfolio-theme");
    const htmlElement = document.documentElement;
    const btn = document.getElementById("btn-dark-mode");

    if (savedTheme === "dark") {
        htmlElement.classList.add("dark-theme");
        if (btn) btn.innerText = "[ ◐ ]";
    }

    generateArchiveTree();
    
    // NEW VISIT TRACKER: Check if this specific browser tab session has launched your site yet
    const isCurrentSessionActive = sessionStorage.getItem("session-active");

    if (!isCurrentSessionActive) {
        // Check if the link contains a slash (/), meaning it is an shared individual post page
        if (!window.location.hash.includes("/")) {
            window.location.hash = "#home";
        }
        sessionStorage.setItem("session-active", "true");
    } else {
        if (!window.location.hash) {
            window.location.hash = "#home";
        }
    }
    
    // Launch deep link analyzer
    resolveUrlRoute();
    
    // Listen for live URL changes so browser back/forward buttons work natively
    window.addEventListener("hashchange", resolveUrlRoute);
});    

/* ==========================================================================
    06. SYSTEM ENVIRONMENT LIGHT/DARK MODE TOGGLE
   ========================================================================== */
function toggleDarkMode() {
    const htmlElement = document.documentElement;
    const btn = document.getElementById("btn-dark-mode");
    if (!btn) return;
    
    htmlElement.classList.toggle("dark-theme");
    if (htmlElement.classList.contains("dark-theme")) {btn.innerText = "[ ◐ ]"
        ;localStorage.setItem("portfolio-theme", "dark");
    } else {
        btn.innerText = "[ ◑ ]";
        localStorage.setItem("portfolio-theme", "light");
    }
}

/* ==========================================================================
    07. CLIPBOARD MEMORY HARNESS
   ========================================================================== */
function copyPermalinkLink(textToCopy, buttonElement) {
    navigator.clipboard.writeText(textToCopy).then(() => {
        // Visual text animation indicator confirmation
        buttonElement.innerText = "[ Link Copied! ]";
        setTimeout(() => {
            buttonElement.innerText = "[ Copy Link ]";
        }, 1500);
    }).catch(err => {
        console.error("Link capture blocked: ", err);
    });
}