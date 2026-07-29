/* ==========================================================================
   01. CENTRAL CONTENT DATABASE ARCHIVE
   ========================================================================== */
// Whenever you finish an artwork, sketch, or diary log, append a new block to the top of this array!
const artDatabase = [

    {
        // post-001
        title: "HOME",
        year: "2026",
        month: "July",
        date: "JULY 29, 2026",
        image: "", 
        caption: `I guess I'm home.<br>
        Feels great to have a personal base, and I'll take care of it.<br><br>

        <em>cozy~</em>

        <div style="text-align: right; font-size: 13px; opacity: 0.5; margin-top: 15px;">
            — 6:31 PM
        </div>`,
        tags: ["thoughts"]
    },
];

// Active layout state trackers
let currentGlobalTag = "all";

/* ==========================================================================
   02. DYNAMIC LAYOUT RENDERING ENGINE
   ========================================================================== */
function displayPosts(filterTag = "all", filterYear = null, filterMonth = null) {
    const postFeed = document.getElementById("posts-column");
    if (!postFeed) return;
    
    postFeed.innerHTML = ""; 

    // Tier 1 Logic: Segregate by global link tags (art, video, thoughts)
    let filteredData = filterTag === "all" 
        ? artDatabase 
        : artDatabase.filter(post => post.tags.includes(filterTag));

    // Tier 2 Logic: If a calendar month node is requested, clamp data further
    if (filterYear && filterMonth) {
        filteredData = filteredData.filter(post => post.year === filterYear && post.month === filterMonth);
    }

    // Edge Case Handling: Missing records message output block
    if (filteredData.length === 0) {
        postFeed.innerHTML = `<p class="caption">[ LOG MESSAGE: NO ARCHIVES DISCOVERED FOR SELECTION ]</p>`;
        return;
    }

        // Process array matrices into physical DOM container cards
        filteredData.forEach((post, index) => {
        const article = document.createElement("article");
        const tagHTML = post.tags.map(t => `<span>#${t}</span>`).join(" ");
        
        // UPGRADED MEDIA ROUTER: Check what files actually exist in the database entry
        let mediaHTML = "";
        
        if (post.videoFile) {
            // Path A: If it's a video animation
            mediaHTML = `
                <div class="media-container">
                    <video controls loop muted playsinline poster="${post.image || ''}" class="portfolio-video">
                        <source src="${post.videoFile}" type="video/mp4">
                        Your browser does not support the video tag.
                    </video>
                </div>
            `;
        } else if (post.image && post.image.trim() !== "") {
            // Path B: If it's a static image or a looping GIF
            mediaHTML = `
                <div class="media-container">
                    <img src="${post.image}" alt="Content Artifact View">
                </div>
            `;
        } else {
            // Path C: It is a text-only thought or diary entry. Do not build a media container block at all!
            mediaHTML = "";
        }

        article.innerHTML = `
            <div class="post-header-meta">
                <div class="post-title-top">${post.title}</div>
                <div class="post-date-top">${post.date}</div>
            </div>
            
            ${mediaHTML}
                 
            <div class="caption">${post.caption}</div>
            <div class="post-footer">
                <span class="tags">${tagHTML}</span>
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
    
    // Extract unique year-month coordinates from the active array lists
    artDatabase.forEach(post => {
        if (!yearsMap[post.year]) {
            yearsMap[post.year] = new Set();
        }
        yearsMap[post.year].add(post.month);
    });

    // Chronological sort sequence execution (Descending Year parameters)
    const sortedYears = Object.keys(yearsMap).sort((a, b) => b - a);

    sortedYears.forEach((year, index) => {
        const detailsFolder = document.createElement("details");
        detailsFolder.className = "archive-year-folder";
        
        // Keep only the current latest ongoing year open by default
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

// Sidebar Interactive Month Node Router Link
function filterByTimeline(year, month, element) {
    document.querySelectorAll(".archive-months-list button").forEach(btn => btn.classList.remove("active"));
    element.classList.add("active");

    displayPosts(currentGlobalTag, year, month);
}

/* ==========================================================================
   04. NAVIGATION INTERFACE PANEL MANAGEMENT
   ========================================================================== */
function filterFeed(tag) {
    currentGlobalTag = tag; 
    switchTab('posts');
    
    // Manage highlight selections across the link bar rows
    document.querySelectorAll("nav button").forEach(btn => btn.classList.remove("active"));
    const targetedNavBtn = document.getElementById(`btn-${tag}`);
    if (targetedNavBtn) targetedNavBtn.classList.add("active");
    
    // Reset calendar branch button states completely
    document.querySelectorAll(".archive-months-list button").forEach(btn => btn.classList.remove("active"));

    const gridContainer = document.getElementById("studio-grid");
    const feedColumn = document.getElementById("posts-column");

    // Layout Filter 1: Toggle responsive 2-column showcase mesh blocks
    if (tag === 'art' || tag === 'rkgk' || tag === 'video') {
        if (gridContainer) gridContainer.classList.add("grid-view-active"); 
    } else {
        if (gridContainer) gridContainer.classList.remove("grid-view-active"); 
    }

    // Layout Filter 2: Toggle subtle grey paper notebooks rules for your diary entries
    if (tag === 'thoughts') {
        if (feedColumn) feedColumn.classList.add("diary-mode-active"); 
    } else {
        if (feedColumn) feedColumn.classList.remove("diary-mode-active"); 
    }
    
    displayPosts(tag);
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

/* ==========================================================================
   05. CORE ENGINE INITIALIZATION BOOTSTRAP (WITH THEME MEMORY CHECK)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
    // Check local storage memory cache immediately when the DOM loads
    const savedTheme = localStorage.getItem("portfolio-theme");
    const htmlElement = document.documentElement;
    const btn = document.getElementById("btn-dark-mode");

    // If the browser remembers selecting dark mode previously, apply it instantly
    if (savedTheme === "dark") {
        htmlElement.classList.add("dark-theme");
        if (btn) btn.innerText = "[ ◐ ]";
    }

    // Generate the archive calendar sidebar nodes automatically
    generateArchiveTree();
    
    // Core Engine Injection Fix: Cache dynamic content array indices on application launch
    displayPosts("all");
});    

/* ==========================================================================
   06. SYSTEM ENVIRONMENT LIGHT/DARK MODE TOGGLE
   ========================================================================== */
function toggleDarkMode() {
    const htmlElement = document.documentElement;
    const btn = document.getElementById("btn-dark-mode");
    if (!btn) return;
    
    htmlElement.classList.toggle("dark-theme");
    
    // Lock choice into persistent memory cache depending on active class state
    if (htmlElement.classList.contains("dark-theme")) {
        btn.innerText = "[ ◐ ]";
        localStorage.setItem("portfolio-theme", "dark");
    } else {
        btn.innerText = "[ ◑ ]";
        localStorage.setItem("portfolio-theme", "light");
    }
}
