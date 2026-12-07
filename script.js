/* ========================================================================== 
   01. POST DATABASE
   Add new posts at the beginning of this array so the newest entry appears first.

   `caption` accepts trusted HTML for formatting. Keep it to content you author.

   NEW MIXED-MEDIA FORMAT (recommended for new posts):
     media: [
       { type: "image", src: "path/to/image.jpg", alt: "Image description", caption: "Optional HTML" },
       { type: "video", src: "path/to/video.mp4", poster: "path/to/poster.jpg", caption: "Optional HTML" },
       { type: "youtube", id: "YouTube video ID", caption: "Optional HTML" }
     ]
   Add each media item in the order you want it to appear. Each item is rendered separately.
   Individual media captions are optional and accept trusted, author-written HTML.

   LAYOUT (works with both formats):
     mediaLayout: "stack" OR "grid"
     - New mixed-media posts default to "stack".
     - Legacy image/video arrays retain their former collage layout unless overridden.
     - Single-item legacy posts default to "stack".

   LEGACY FORMAT (still supported for existing posts):
     image: "path/to/image.jpg" OR ["image-1.jpg", "image-2.jpg"]
     imageAlt: "Description of the artwork" OR ["Description 1", "Description 2"]
     videoFile: "path/to/video.mp4" OR ["video-1.mp4", "video-2.mp4"]
     youtubeId: "YouTube video ID"

   When `media` is an array, it takes priority over all legacy media fields.
   ========================================================================== */
const artDatabase = [
    
];

/* ========================================================================== 
   02. SHARED STATE AND ROUTE CONFIGURATION
   ========================================================================== */
const VALID_FEED_TAGS = new Set(["all", "art", "rkgk", "video", "thoughts"]);
const GRID_FEED_TAGS = new Set(["art", "rkgk", "video"]);
const THEME_STORAGE_KEY = "portfolio-theme";

let currentFeedTag = "all";
let currentArchiveFilter = null;

const elements = {};

/* ========================================================================== 
   03. SMALL HELPERS
   ========================================================================== */
function getElement(id) {
    return document.getElementById(id);
}

function createElement(tagName, className = "", text = "") {
    const element = document.createElement(tagName);

    if (className) element.className = className;
    if (text !== "") element.textContent = text;

    return element;
}

function getPostTags(post) {
    return Array.isArray(post.tags) ? post.tags : [];
}

function getPermalink(post) {
    const routePrefix = currentFeedTag === "all" ? "post" : currentFeedTag;
    const url = new URL(window.location.href);
    url.hash = `${routePrefix}/${encodeURIComponent(post.slug)}`;
    return url.href;
}

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim() !== "";
}

function getMonthOrder(month) {
    const monthIndex = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ].indexOf(month);

    return monthIndex === -1 ? 99 : monthIndex;
}

/* ========================================================================== 
   04. MEDIA RENDERING
   ========================================================================== */
function createImage(src, altText) {
    const image = createElement("img", "portfolio-image");
    image.src = src;
    image.alt = altText;
    image.loading = "lazy";
    image.decoding = "async";
    return image;
}

function createVideo(src, poster = "") {
    const video = createElement("video", "portfolio-video");
    video.controls = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";

    if (isNonEmptyString(poster)) video.poster = poster;

    const source = document.createElement("source");
    source.src = src;
    source.type = "video/mp4";
    video.appendChild(source);

    return video;
}

function createYouTubePlayer(videoId, title = "Portfolio — YouTube video") {
    if (!isNonEmptyString(videoId)) return null;

    const wrapper = createElement("div", "youtube-container");
    const iframe = document.createElement("iframe");
    const safeVideoId = encodeURIComponent(videoId);

    iframe.src = `https://www.youtube-nocookie.com/embed/${safeVideoId}?controls=1&loop=1&playlist=${safeVideoId}&rel=0&modestbranding=1`;
    iframe.title = title;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;

    wrapper.appendChild(iframe);
    return wrapper;
}

function createMediaCaption(captionHTML) {
    if (!isNonEmptyString(captionHTML)) return null;

    const caption = createElement("div", "caption media-item-caption");
    // Media captions intentionally support author-written HTML, like the main post caption.
    caption.innerHTML = captionHTML;
    return caption;
}

/* Convert both post formats into the same internal media-item structure. */
function getPostMediaSource(post) {
    // New mixed-media format takes priority whenever `media` is an array.
    if (Array.isArray(post.media)) {
        return {
            items: post.media,
            isLegacy: false,
            legacyCollection: false
        };
    }

    // Preserve the original legacy priority and poster-image behaviour.
    if (Array.isArray(post.videoFile) && post.videoFile.length > 0) {
        return {
            items: post.videoFile.map(src => ({ type: "video", src })),
            isLegacy: true,
            legacyCollection: true
        };
    }

    if (isNonEmptyString(post.videoFile)) {
        return {
            items: [{
                type: "video",
                src: post.videoFile,
                poster: typeof post.image === "string" ? post.image : ""
            }],
            isLegacy: true,
            legacyCollection: false
        };
    }

    if (isNonEmptyString(post.youtubeId)) {
        return {
            items: [{ type: "youtube", id: post.youtubeId }],
            isLegacy: true,
            legacyCollection: false
        };
    }

    if (Array.isArray(post.image) && post.image.length > 0) {
        return {
            items: post.image.map((src, index) => ({
                type: "image",
                src,
                alt: Array.isArray(post.imageAlt) ? post.imageAlt[index] : post.imageAlt
            })),
            isLegacy: true,
            legacyCollection: true
        };
    }

    if (isNonEmptyString(post.image)) {
        return {
            items: [{
                type: "image",
                src: post.image,
                alt: post.imageAlt
            }],
            isLegacy: true,
            legacyCollection: false
        };
    }

    return { items: [], isLegacy: false, legacyCollection: false };
}

function isValidMediaItem(item) {
    if (!item || typeof item !== "object") return false;

    switch (item.type) {
        case "image":
        case "video":
            return isNonEmptyString(item.src);
        case "youtube":
            return isNonEmptyString(item.id);
        default:
            return false;
    }
}

function getMediaLayout(post, mediaSource, itemCount) {
    if (post.mediaLayout === "grid" || post.mediaLayout === "stack") {
        return post.mediaLayout;
    }

    // Keep the old collage appearance for legacy image/video arrays.
    // New mixed-media posts and single-item posts default to a vertical stack.
    if (mediaSource.isLegacy && mediaSource.legacyCollection && itemCount > 1) {
        return "grid";
    }

    return "stack";
}

/* Render one normalised media item. */
function renderMediaItem(item, post, index, layout) {
    const wrapper = createElement("div", "media-container");
    let mediaElement = null;

    switch (item.type) {
        case "image": {
            const altText = isNonEmptyString(item.alt)
                ? item.alt
                : `${post.title || "Portfolio"} — image ${index + 1}`;
            mediaElement = createImage(item.src, altText);
            break;
        }

        case "video":
            mediaElement = createVideo(item.src, item.poster || "");
            break;

        case "youtube": {
            const title = item.title || `${post.title || "Portfolio"} — YouTube video`;
            mediaElement = createYouTubePlayer(item.id, title);
            break;
        }

        default:
            return null;
    }

    if (!mediaElement) return null;

    wrapper.appendChild(mediaElement);

    const caption = createMediaCaption(item.caption);
    if (caption) wrapper.appendChild(caption);

    return wrapper;
}

function renderMedia(post) {
    const mediaSource = getPostMediaSource(post);
    const mediaItems = mediaSource.items.filter(isValidMediaItem);

    if (mediaItems.length === 0) return null;

    const layout = getMediaLayout(post, mediaSource, mediaItems.length);
    const mediaCollection = createElement(
        "div",
        `post-media media-layout-${layout}`
    );

    if (layout === "grid") {
        mediaCollection.classList.add("collage-grid-matrix", `collage-count-${mediaItems.length}`);
        if (mediaItems.length >= 5) mediaCollection.classList.add("collage-count-many");
    }

    mediaItems.forEach((item, index) => {
        const renderedItem = renderMediaItem(item, post, index, layout);
        if (renderedItem) mediaCollection.appendChild(renderedItem);
    });

    return mediaCollection.children.length > 0 ? mediaCollection : null;
}

/* ========================================================================== 
   05. POST CARD RENDERING AND FEED FILTERING
   ========================================================================== */
function renderPost(post) {
    const article = createElement("article", "post-card");
    const header = createElement("div", "post-header-meta");
    const title = createElement("h2", "post-title-top", post.title || "Untitled");
    const date = createElement("time", "post-date-top", post.date || "");

    header.append(title, date);
    article.appendChild(header);

    const media = renderMedia(post);
    if (media) article.appendChild(media);

    const caption = createElement("div", "caption");
    // Captions intentionally support author-written HTML (links, emphasis, paragraphs, etc.).
    caption.innerHTML = post.caption || "";
    article.appendChild(caption);

    const footer = createElement("div", "post-footer");
    const tags = createElement("div", "tags");

    getPostTags(post).forEach(tag => {
        tags.appendChild(createElement("span", "tag", `#${tag}`));
    });

    const copyButton = createElement("button", "copy-permalink-btn", "[ Copy Link ]");
    copyButton.type = "button";
    copyButton.dataset.copyPermalink = getPermalink(post);
    copyButton.setAttribute("aria-label", `Copy link to ${post.title || "this post"}`);

    footer.append(tags, copyButton);
    article.appendChild(footer);

    return article;
}

function getFilteredPosts(filterTag, filterYear = null, filterMonth = null, isolateSlug = null) {
    let posts = artDatabase;

    if (isolateSlug) {
        return posts.filter(post => post.slug === isolateSlug);
    }

    if (filterTag !== "all") {
        posts = posts.filter(post => getPostTags(post).includes(filterTag));
    }

    if (filterYear && filterMonth) {
        posts = posts.filter(post =>
            String(post.year) === String(filterYear) && post.month === filterMonth
        );
    }

    return posts;
}

function displayPosts({ filterTag = currentFeedTag, filterYear = null, filterMonth = null, isolateSlug = null, backHash = "#posts" } = {}) {
    const postFeed = elements.postsColumn;
    if (!postFeed) return;

    postFeed.replaceChildren();

    const posts = getFilteredPosts(filterTag, filterYear, filterMonth, isolateSlug);

    if (isolateSlug && posts.length > 0) {
        const backLink = createElement("a", "back-to-feed", "[ ← Back to Timeline ]");
        backLink.href = backHash;
        postFeed.appendChild(backLink);
    }

    if (posts.length === 0) {
        const emptyMessage = createElement(
            "p",
            "caption empty-state",
            "[ LOG MESSAGE: NO ARCHIVES DISCOVERED FOR SELECTION ]"
        );
        postFeed.appendChild(emptyMessage);
        return;
    }

    const fragment = document.createDocumentFragment();
    posts.forEach(post => fragment.appendChild(renderPost(post)));
    postFeed.appendChild(fragment);
}

/* ========================================================================== 
   06. ARCHIVE TREE
   ========================================================================== */
function generateArchiveTree() {
    const treeContainer = elements.archiveTree;
    if (!treeContainer) return;

    treeContainer.replaceChildren();

    const yearsMap = new Map();

    artDatabase.forEach(post => {
        const year = String(post.year || "Unknown");
        if (!yearsMap.has(year)) yearsMap.set(year, new Set());
        if (post.month) yearsMap.get(year).add(post.month);
    });

    const sortedYears = Array.from(yearsMap.keys()).sort((a, b) => {
        if (a === "Unknown") return 1;
        if (b === "Unknown") return -1;
        return Number(b) - Number(a);
    });

    sortedYears.forEach((year, yearIndex) => {
        const folder = createElement("details", "archive-year-folder");
        folder.open = yearIndex === 0;

        const summary = createElement("summary", "archive-year-summary", year);
        const monthList = createElement("ul", "archive-months-list");
        const months = Array.from(yearsMap.get(year)).sort(
            (a, b) => getMonthOrder(a) - getMonthOrder(b)
        );

        months.forEach(month => {
            const listItem = document.createElement("li");
            const button = createElement("button", "archive-month-button", month);
            button.type = "button";
            button.dataset.year = year;
            button.dataset.month = month;
            button.setAttribute("aria-pressed", "false");
            listItem.appendChild(button);
            monthList.appendChild(listItem);
        });

        folder.append(summary, monthList);
        treeContainer.appendChild(folder);
    });
}

function updateArchiveSelection() {
    document.querySelectorAll(".archive-month-button").forEach(button => {
        const isActive = currentArchiveFilter &&
            button.dataset.year === currentArchiveFilter.year &&
            button.dataset.month === currentArchiveFilter.month;

        button.classList.toggle("active", Boolean(isActive));
        button.setAttribute("aria-pressed", String(Boolean(isActive)));
    });
}

function filterByTimeline(year, month) {
    currentArchiveFilter = { year, month };
    displayPosts({
        filterTag: currentFeedTag,
        filterYear: year,
        filterMonth: month
    });
    updateArchiveSelection();
}

/* ========================================================================== 
   07. HASH ROUTER AND PAGE NAVIGATION
   ========================================================================== */
function parseCurrentRoute() {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash || hash === "home") return { view: "home" };
    if (hash === "about") return { view: "about" };

    const [prefix, rawSlug] = hash.split("/", 2);
    const hasSlug = Boolean(rawSlug);
    let category = prefix;

    // Both #post/slug and #posts/slug are accepted as all-post permalinks.
    if (prefix === "post" || prefix === "posts" || prefix === "all") {
        category = "all";
    }

    if (!VALID_FEED_TAGS.has(category)) {
        return { view: "home" };
    }

    let slug = null;
    if (hasSlug) {
        try {
            slug = decodeURIComponent(rawSlug);
        } catch {
            slug = rawSlug;
        }
    }

    return { view: "posts", category, slug };
}

function setActivePage(view) {
    document.querySelectorAll(".tab-content").forEach(panel => {
        panel.classList.remove("active");
    });

    const panel = view === "home"
        ? elements.homePage
        : view === "about"
            ? elements.aboutPage
            : elements.postsPage;

    if (panel) panel.classList.add("active");
}

function setActiveNavigation(route) {
    document.querySelectorAll("nav [data-route]").forEach(button => {
        const routeName = button.dataset.route;
        const isActive = routeName === route;
        button.classList.toggle("active", isActive);

        if (isActive) {
            button.setAttribute("aria-current", "page");
        } else {
            button.removeAttribute("aria-current");
        }
    });
}

function resolveUrlRoute() {
    const route = parseCurrentRoute();
    const view = route.view;

    setActivePage(view);

    if (view === "home") {
        setActiveNavigation("home");
        currentFeedTag = "all";
        currentArchiveFilter = null;
        updateArchiveSelection();
        return;
    }

    if (view === "about") {
        setActiveNavigation("about");
        currentFeedTag = "all";
        currentArchiveFilter = null;
        updateArchiveSelection();
        return;
    }

    currentFeedTag = route.category;
    currentArchiveFilter = null;
    updateArchiveSelection();

    setActiveNavigation(currentFeedTag === "all" ? "all" : currentFeedTag);

    // Use the feed grid only for feed listings. Individual post views use the
    // normal single-column layout so the back link stays above the post.
    elements.studioGrid.classList.toggle(
        "grid-view-active",
        GRID_FEED_TAGS.has(currentFeedTag) && !route.slug
    );
    elements.postsColumn.classList.toggle("diary-mode-active", currentFeedTag === "thoughts");

    const backHash = currentFeedTag === "all" ? "#posts" : `#${currentFeedTag}`;
    displayPosts({
        filterTag: currentFeedTag,
        isolateSlug: route.slug,
        backHash
    });
}

function navigateToRoute(route) {
    const normalizedRoute = route === "all" ? "posts" : route;
    const targetHash = `#${normalizedRoute}`;

    if (window.location.hash === targetHash) {
        // Re-selecting the current tab clears an archive month filter.
        resolveUrlRoute();
    } else {
        window.location.hash = targetHash;
    }
}

/* ========================================================================== 
   08. LIGHT / DARK THEME
   ========================================================================== */
function updateThemeButton() {
    const button = elements.themeButton;
    if (!button) return;

    const isDark = document.documentElement.classList.contains("dark-theme");
    button.textContent = isDark ? "[ ◐ ]" : "[ ◑ ]";
    button.setAttribute("aria-pressed", String(isDark));
    button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    button.title = isDark ? "Switch to light mode" : "Switch to dark mode";
}

function loadSavedTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        document.documentElement.classList.toggle("dark-theme", savedTheme === "dark");
    } catch (error) {
        // The site still works when browser storage is unavailable.
        console.warn("Theme preference could not be loaded:", error);
    }

    updateThemeButton();
}

function toggleDarkMode() {
    const isDark = document.documentElement.classList.toggle("dark-theme");

    try {
        localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch (error) {
        console.warn("Theme preference could not be saved:", error);
    }

    updateThemeButton();
}

/* ========================================================================== 
   09. COPY PERMALINK
   ========================================================================== */
async function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
            await navigator.clipboard.writeText(text);
            return;
        } catch (error) {
            // Try the compatibility fallback below.
        }
    }

    const temporaryInput = createElement("textarea");
    temporaryInput.value = text;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();

    const copied = document.execCommand("copy");
    temporaryInput.remove();

    if (!copied) throw new Error("Clipboard copy was not available in this browser.");
}

async function handleCopyPermalink(button) {
    const originalLabel = "[ Copy Link ]";

    try {
        await copyTextToClipboard(button.dataset.copyPermalink);
        button.textContent = "[ Link Copied! ]";
        button.classList.add("active");
    } catch (error) {
        console.warn("Permalink could not be copied:", error);
        button.textContent = "[ Copy Failed ]";
    }

    window.setTimeout(() => {
        if (!button.isConnected) return;
        button.textContent = originalLabel;
        button.classList.remove("active");
    }, 1600);
}

/* ========================================================================== 
   10. EVENT WIRING AND INITIALISATION
   ========================================================================== */
function cacheElements() {
    elements.homePage = getElement("home-page");
    elements.postsPage = getElement("posts-page-wrapper");
    elements.aboutPage = getElement("about-page");
    elements.postsColumn = getElement("posts-column");
    elements.archiveTree = getElement("archive-tree");
    elements.studioGrid = getElement("studio-grid");
    elements.themeButton = getElement("btn-dark-mode");
}

function bindEvents() {
    document.addEventListener("click", event => {
        const routeButton = event.target.closest("[data-route]");
        if (routeButton) {
            navigateToRoute(routeButton.dataset.route);
            return;
        }

        if (event.target.closest("#btn-dark-mode")) {
            toggleDarkMode();
            return;
        }

        const archiveButton = event.target.closest(".archive-month-button");
        if (archiveButton) {
            filterByTimeline(archiveButton.dataset.year, archiveButton.dataset.month);
            return;
        }

        const copyButton = event.target.closest("[data-copy-permalink]");
        if (copyButton) {
            handleCopyPermalink(copyButton);
        }
    });

    window.addEventListener("hashchange", resolveUrlRoute);
}

function initialiseSite() {
    cacheElements();
    loadSavedTheme();
    generateArchiveTree();
    bindEvents();

    if (!window.location.hash) {
        window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}#home`
        );
    }

    resolveUrlRoute();
}

document.addEventListener("DOMContentLoaded", initialiseSite);
