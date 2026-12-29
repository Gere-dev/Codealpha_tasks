const STORAGE_KEY = "gm_lens_500_saved_photos";

const DEFAULT_PHOTOS = [
    { id: 1, title: "Axum Obelisk", category: "heritage", location: "Axum, Tigray", url: "images/axum.png" },
    { id: 2, title: "Gheralta Mountains", category: "nature", location: "Hawzen, Tigray", url: "images/gheralta.png" },
    { id: 3, title: "Simien Peaks", category: "nature", location: "Amhara Region", url: "images/simien.png" },
    { id: 4, title: "Traditional Buna", category: "culture", location: "Ethiopian Coffee Ceremony", url: "images/buna.png" },
    { id: 5, title: "Lalibela Rock Church", category: "heritage", location: "Lalibela", url: "images/lalibela.png" },
    { id: 6, title: "Tis Abay Falls", category: "nature", location: "Blue Nile", url: "images/tis-abay.png" },
    { id: 7, title: "Tilfi Weaving", category: "culture", location: "Handwoven Textile", url: "images/tilfi.png" },
    { id: 8, title: "Great Rift Valley", category: "nature", location: "Rift Escarpment", url: "images/rift-valley.png" }
];

function loadPhotos() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const customPhotos = saved ? JSON.parse(saved) : [];
        return [...customPhotos, ...DEFAULT_PHOTOS];
    } catch (err) {
        console.error("Failed to read saved photos:", err);
        return [...DEFAULT_PHOTOS];
    }
}

function saveCustomPhotos(allPhotos) {
    const customOnly = allPhotos.filter((p) => p.isCustom);
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(customOnly));
    } catch (err) {
        alert("Browser storage is full. Try resizing your image under 1 MB before adding.");
    }
}

let photos = loadPhotos();
let activeCategory = "all";
let activeSearch = "";
let currentLightboxPhotoId = null;
let editingPhotoId = null;
let slideshowInterval = null;

const galleryGrid = document.getElementById("galleryGrid");
const filterBar = document.getElementById("filterBar");
const photoSearch = document.getElementById("photoSearch");
const localUpload = document.getElementById("localUpload");
const uploadCategory = document.getElementById("uploadCategory");

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxMeta = document.getElementById("lightboxMeta");
const downloadBtn = document.getElementById("downloadBtn");
const closeLightbox = document.getElementById("closeLightbox");
const lightboxEditBtn = document.getElementById("lightboxEditBtn");
const lightboxDeleteBtn = document.getElementById("lightboxDeleteBtn");

const slideshowOverlay = document.getElementById("slideshowOverlay");
const slideshowImg = document.getElementById("slideshowImg");
const slideshowTitle = document.getElementById("slideshowTitle");
const slideshowMeta = document.getElementById("slideshowMeta");
const closeSlideshow = document.getElementById("closeSlideshow");
const slideshowPrev = document.getElementById("slideshowPrev");
const slideshowPlayPause = document.getElementById("slideshowPlayPause");
const slideshowNext = document.getElementById("slideshowNext");
const slideshowBtn = document.getElementById("slideshowBtn");

let slideshowIndex = 0;
let slideshowPlaying = false;

const editModal = document.getElementById("editModal");
const editForm = document.getElementById("editForm");
const editTitleInput = document.getElementById("editTitle");
const editCategoryInput = document.getElementById("editCategory");
const editLocationInput = document.getElementById("editLocation");
const closeEditModal = document.getElementById("closeEditModal");
const cancelEditBtn = document.getElementById("cancelEditBtn");

const FALLBACK_SVG =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
        `<svg xmlns="http://w3.org" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#1c2028"/>
      <text x="50%" y="48%" fill="#9ca3af" font-family="sans-serif" font-size="22" text-anchor="middle">Image Not Found</text>
      <text x="50%" y="55%" fill="#e5a93c" font-family="sans-serif" font-size="16" text-anchor="middle">Check filename inside images/ folder</text>
    </svg>`
    );

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function renderGallery() {
    const filtered =
        activeCategory === "all"
            ? photos
            : photos.filter((photo) => photo.category === activeCategory);

    const searchFiltered = activeSearch
        ? filtered.filter((photo) => photo.title.toLowerCase().includes(activeSearch.toLowerCase()))
        : filtered;

    galleryGrid.innerHTML = searchFiltered
        .map(
            (photo) => `
      <article class="photo-card" data-id="${photo.id}">
        ${photo.isCustom
                    ? `<div class="card-actions">
                <button type="button" class="card-action-btn edit" data-action="edit" data-id="${photo.id}">Edit</button>
                <button type="button" class="card-action-btn delete" data-action="delete" data-id="${photo.id}">Delete</button>
              </div>`
                    : ""
                }
        <img
          class="photo-thumb"
          src="${photo.url}"
          alt="${escapeHtml(photo.title)}"
          loading="lazy"
          onerror="this.onerror=null;this.src='${FALLBACK_SVG}';"
        />
        <div class="photo-info">
          <h3>${escapeHtml(photo.title)}</h3>
          <span class="photo-tag">${escapeHtml(photo.category)}</span>
        </div>
      </article>
    `
        )
        .join("");
}

function openLightbox(photo) {
    currentLightboxPhotoId = photo.id;
    lightboxImg.src = photo.url;
    lightboxImg.alt = photo.title;
    lightboxTitle.textContent = photo.title;
    lightboxMeta.textContent = `${photo.location} • ${photo.category.toUpperCase()}`;

    lightboxEditBtn.style.display = photo.isCustom ? "inline-block" : "none";
    lightboxDeleteBtn.style.display = photo.isCustom ? "inline-block" : "none";

    let extension = "jpg";
    if (photo.url.startsWith("data:image/")) {
        const mimeMatch = photo.url.match(/^data:image\/([a-zA-Z0-9+]+);/);
        if (mimeMatch) extension = mimeMatch[1] === "jpeg" ? "jpg" : mimeMatch[1];
    } else {
        extension = photo.url.split(".").pop().split("?")[0] || "jpg";
    }

    const safeName = photo.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "photo";
    downloadBtn.href = photo.url;
    downloadBtn.setAttribute("download", `${safeName}.${extension}`);

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
}

function hideLightbox() {
    currentLightboxPhotoId = null;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
}

function getFilteredPhotos() {
    let list =
        activeCategory === "all"
            ? photos
            : photos.filter((photo) => photo.category === activeCategory);
    if (activeSearch) {
        list = list.filter((photo) =>
            photo.title.toLowerCase().includes(activeSearch.toLowerCase())
        );
    }
    return list;
}

function slideshowShow(index) {
    const list = getFilteredPhotos();
    if (!list.length) return;
    slideshowIndex = ((index % list.length) + list.length) % list.length;
    const photo = list[slideshowIndex];
    slideshowImg.src = photo.url;
    slideshowImg.alt = photo.title;
    slideshowTitle.textContent = photo.title;
    slideshowMeta.textContent = `${photo.location} • ${photo.category.toUpperCase()}`;
}

function slideshowToggle() {
    if (slideshowPlaying) {
        slideshowStop();
    } else {
        slideshowStart();
    }
}

function slideshowStart() {
    const list = getFilteredPhotos();
    if (!list.length) return;
    slideshowPlaying = true;
    slideshowPlayPause.textContent = "Pause";
    slideshowOverlay.classList.add("open");
    slideshowOverlay.setAttribute("aria-hidden", "false");
    slideshowInterval = setInterval(() => slideshowShow(slideshowIndex + 1), 3000);
    slideshowShow(slideshowIndex);
}

function slideshowStop() {
    slideshowPlaying = false;
    slideshowPlayPause.textContent = "Play";
    slideshowOverlay.classList.remove("open");
    slideshowOverlay.setAttribute("aria-hidden", "true");
    if (slideshowInterval) clearInterval(slideshowInterval);
    slideshowInterval = null;
}

function openEditDialog(photoId) {
    const photo = photos.find((p) => p.id === photoId);
    if (!photo || !photo.isCustom) return;

    editingPhotoId = photoId;
    editTitleInput.value = photo.title;
    editCategoryInput.value = photo.category;
    editLocationInput.value = photo.location || "";

    editModal.classList.add("open");
    editModal.setAttribute("aria-hidden", "false");
    editTitleInput.focus();
}

function hideEditDialog() {
    editingPhotoId = null;
    editModal.classList.remove("open");
    editModal.setAttribute("aria-hidden", "true");
}

function deletePhoto(photoId) {
    const photo = photos.find((p) => p.id === photoId);
    if (!photo || !photo.isCustom) return;

    if (!confirm(`Delete "${photo.title}" from your saved gallery?`)) return;

    photos = photos.filter((p) => p.id !== photoId);
    saveCustomPhotos(photos);

    if (currentLightboxPhotoId === photoId) hideLightbox();
    renderGallery();
}

filterBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn || !btn.dataset.category) return;

    document.querySelectorAll(".filter-btn[data-category]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    renderGallery();
});

photoSearch.addEventListener("input", (e) => {
    activeSearch = e.target.value;
    renderGallery();
});

galleryGrid.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) {
        e.stopPropagation();
        const id = Number(actionBtn.dataset.id);
        if (actionBtn.dataset.action === "edit") openEditDialog(id);
        if (actionBtn.dataset.action === "delete") deletePhoto(id);
        return;
    }

    const card = e.target.closest(".photo-card");
    if (!card) return;
    const photo = photos.find((p) => p.id === Number(card.dataset.id));
    if (photo) openLightbox(photo);
});

lightboxEditBtn.addEventListener("click", () => {
    if (currentLightboxPhotoId) openEditDialog(currentLightboxPhotoId);
});

lightboxDeleteBtn.addEventListener("click", () => {
    if (currentLightboxPhotoId) deletePhoto(currentLightboxPhotoId);
});

editForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!editingPhotoId) return;

    const photo = photos.find((p) => p.id === editingPhotoId);
    if (photo) {
        photo.title = editTitleInput.value.trim() || photo.title;
        photo.category = editCategoryInput.value;
        photo.location = editLocationInput.value.trim() || "Saved Locally";

        saveCustomPhotos(photos);
        renderGallery();

        if (currentLightboxPhotoId === photo.id) {
            openLightbox(photo);
        }
    }

    hideEditDialog();
});

localUpload.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        const cleanTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
        const chosenCategory = uploadCategory ? uploadCategory.value : "heritage";

        const newPhoto = {
            id: Date.now(),
            title: cleanTitle,
            category: chosenCategory,
            location: "Saved Locally",
            url: reader.result,
            isCustom: true
        };

        photos.unshift(newPhoto);
        saveCustomPhotos(photos);
        renderGallery();
    };

    reader.readAsDataURL(file);
    e.target.value = "";
});

closeLightbox.addEventListener("click", hideLightbox);
lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) hideLightbox();
});

slideshowBtn.addEventListener("click", () => {
    if (slideshowPlaying) slideshowStop();
    else slideshowStart();
});

closeSlideshow.addEventListener("click", slideshowStop);
slideshowOverlay.addEventListener("click", (e) => {
    if (e.target === slideshowOverlay) slideshowStop();
});

slideshowPrev.addEventListener("click", () => {
    slideshowShow(slideshowIndex - 1);
});

slideshowNext.addEventListener("click", () => {
    slideshowShow(slideshowIndex + 1);
});

slideshowPlayPause.addEventListener("click", slideshowToggle);

closeEditModal.addEventListener("click", hideEditDialog);
cancelEditBtn.addEventListener("click", hideEditDialog);
editModal.addEventListener("click", (e) => {
    if (e.target === editModal) hideEditDialog();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        if (editModal.classList.contains("open")) hideEditDialog();
        else if (lightbox.classList.contains("open")) hideLightbox();
        else if (slideshowOverlay.classList.contains("open")) slideshowStop();
    }
});

renderGallery();
