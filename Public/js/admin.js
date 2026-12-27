(function () {
  const GH_CONFIG_KEY = "news247_github_config";
  const PREVIEW_KEY = "news247_preview_data";
  const SITE_URL_KEY = "news247_site_url";

  // Deep clone initial data from news-data.js
  let siteData = JSON.parse(JSON.stringify(window.NEWS247 || {
    weather: "Colombo: 30°C ☀️",
    categories: {},
    articles: [],
    videos: []
  }));

  let editingIndex = null;
  let activeShareArticle = null;

  // DOM Elements
  const toastBox = document.getElementById("toast-msg");
  const toastInner = document.getElementById("toast-inner");

  const ghOwner = document.getElementById("gh-owner");
  const ghRepo = document.getElementById("gh-repo");
  const ghBranch = document.getElementById("gh-branch");
  const ghToken = document.getElementById("gh-token");
  const ghStatus = document.getElementById("gh-status");

  const weatherInput = document.getElementById("weather-input");
  const videosList = document.getElementById("videos-editor-list");
  const articlesList = document.getElementById("articles-list");
  const articlesCount = document.getElementById("articles-count");
  const articlesFilter = document.getElementById("articles-filter");

  const articleForm = document.getElementById("article-form");
  const formHeading = document.getElementById("form-heading");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");

  const artTitle = document.getElementById("art-title");
  const artId = document.getElementById("art-id");
  const artCategory = document.getElementById("art-category");
  const artAuthor = document.getElementById("art-author");
  const artTimeAgo = document.getElementById("art-time-ago");
  const artPublishedTime = document.getElementById("art-published-time");
  const artImage = document.getElementById("art-image");
  const artImagePreview = document.getElementById("art-image-preview");
  const artImageUpload = document.getElementById("art-image-upload");
  const artTopStory = document.getElementById("art-top-story");
  const artHeadline = document.getElementById("art-headline");
  const artBreaking = document.getElementById("art-breaking");
  const artSummary = document.getElementById("art-summary");
  const artBody = document.getElementById("art-body");

  // Social Modal Elements
  const socialModal = document.getElementById("social-modal");
  const socialCloseBtn = document.getElementById("social-close-btn");
  const socialSiteUrl = document.getElementById("social-site-url");
  const socialArticleUrl = document.getElementById("social-article-url");
  const socialCaption = document.getElementById("social-caption");
  const socialCopyBtn = document.getElementById("social-copy-btn");

  // Utilities
  function showToast(message, type = "info") {
    toastBox.classList.remove("hidden");
    const styles = {
      success: "bg-green-50 border-green-400 text-green-900",
      error: "bg-red-50 border-red-400 text-red-900",
      info: "bg-blue-50 border-blue-400 text-blue-900"
    };
    toastInner.className = `p-3 rounded text-sm font-medium border ${styles[type] || styles.info}`;
    toastInner.textContent = message;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function formatNowClock() {
    return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 65);
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    bytes.forEach((b) => { binary += String.fromCharCode(b); });
    return btoa(binary);
  }

  function base64ToUtf8(b64) {
    const binary = atob(b64.replace(/\n/g, ""));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function generateNewsDataJs() {
    return `window.NEWS247 = ${JSON.stringify(siteData, null, 2)};\n`;
  }

  // Initialize default site URL for social links
  function getDefaultSiteUrl() {
    const saved = localStorage.getItem(SITE_URL_KEY);
    if (saved) return saved;
    if (window.location.origin.startsWith("http") && !window.location.hostname.includes("localhost")) {
      return window.location.origin;
    }
    return "https://news247.lk";
  }

  function updateSocialModalContent() {
    if (!activeShareArticle) return;
    const base = (socialSiteUrl.value.trim() || "https://news247.lk").replace(/\/+$/, "");
    localStorage.setItem(SITE_URL_KEY, base);
    const fullUrl = `${base}/article.html?id=${encodeURIComponent(activeShareArticle.id)}`;
    socialArticleUrl.value = fullUrl;

    const prefix = activeShareArticle.isBreaking ? "🔴 BREAKING:" : "📰";
    const catTag = activeShareArticle.category ? `#${activeShareArticle.category}` : "";
    socialCaption.value =
      `${prefix} ${activeShareArticle.title}\n\n` +
      `${activeShareArticle.summary}\n\n` +
      `Read more 👉 ${fullUrl}\n\n` +
      `#News247lk #SriLanka ${catTag}`.trim();
  }

  function openSocialModal(article) {
    activeShareArticle = article;
    socialSiteUrl.value = getDefaultSiteUrl();
    updateSocialModalContent();
    socialModal.classList.remove("hidden");
  }

  function closeSocialModal() {
    socialModal.classList.add("hidden");
    activeShareArticle = null;
  }

  socialSiteUrl.addEventListener("input", updateSocialModalContent);
  socialCloseBtn.addEventListener("click", closeSocialModal);
  socialModal.addEventListener("click", (e) => {
    if (e.target === socialModal) closeSocialModal();
  });

  socialCopyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(socialCaption.value).then(() => {
      socialCopyBtn.textContent = "Copied ✓";
      setTimeout(() => (socialCopyBtn.textContent = "📋 Copy Caption & Link"), 2000);
    });
  });

  document.getElementById("social-fb-btn").addEventListener("click", () => {
    const url = socialArticleUrl.value;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener");
  });

  document.getElementById("social-wa-btn").addEventListener("click", () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(socialCaption.value)}`, "_blank", "noopener");
  });

  document.getElementById("social-x-btn").addEventListener("click", () => {
    const url = socialArticleUrl.value;
    const text = activeShareArticle ? activeShareArticle.title : "";
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "_blank", "noopener");
  });

  document.getElementById("social-tg-btn").addEventListener("click", () => {
    const url = socialArticleUrl.value;
    const text = activeShareArticle ? activeShareArticle.title : "";
    window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "_blank", "noopener");
  });

  document.getElementById("social-li-btn").addEventListener("click", () => {
    const url = socialArticleUrl.value;
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, "_blank", "noopener");
  });

  // Initialize clock default
  artPublishedTime.value = formatNowClock();

  // Auto-generate slug when adding new article
  artTitle.addEventListener("input", () => {
    if (editingIndex === null) {
      artId.value = slugify(artTitle.value);
    }
  });

  // Live image preview
  artImage.addEventListener("input", () => {
    artImagePreview.src = artImage.value || "https://placehold.co/900x500/e2e8f0/334155?text=Preview";
  });

  // GitHub Settings Management
  function getGhConfig() {
    return {
      owner: ghOwner.value.trim(),
      repo: ghRepo.value.trim(),
      branch: ghBranch.value.trim() || "main",
      token: ghToken.value.trim()
    };
  }

  function loadGhConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(GH_CONFIG_KEY) || "{}");
      if (saved.owner) ghOwner.value = saved.owner;
      if (saved.repo) ghRepo.value = saved.repo;
      if (saved.branch) ghBranch.value = saved.branch;
      if (saved.token) ghToken.value = saved.token;
      updateGhStatus();
    } catch (_) {}
  }

  function updateGhStatus() {
    const cfg = getGhConfig();
    if (cfg.owner && cfg.repo && cfg.token) {
      ghStatus.textContent = `Connected: ${cfg.owner}/${cfg.repo} (${cfg.branch})`;
      ghStatus.className = "text-xs font-semibold text-green-700";
    } else {
      ghStatus.textContent = "Not configured";
      ghStatus.className = "text-xs font-normal text-gray-500";
    }
  }

  document.getElementById("gh-save-btn").addEventListener("click", () => {
    localStorage.setItem(GH_CONFIG_KEY, JSON.stringify(getGhConfig()));
    updateGhStatus();
    showToast("GitHub connection saved securely in this browser.", "success");
  });

  // Sync latest from GitHub
  document.getElementById("gh-sync-btn").addEventListener("click", async () => {
    const cfg = getGhConfig();
    if (!cfg.owner || !cfg.repo || !cfg.token) {
      showToast("Please fill in your GitHub Username, Repository, and Token first.", "error");
      return;
    }

    try {
      showToast("Loading latest news-data.js from GitHub...", "info");
      const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/Public/js/news-data.js?ref=${encodeURIComponent(cfg.branch)}`;
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          Accept: "application/vnd.github+json"
        }
      });

      if (!res.ok) throw new Error(`GitHub API error (${res.status})`);
      const fileJson = await res.json();
      const rawText = base64ToUtf8(fileJson.content);

      const cleaned = rawText
        .replace(/^\s*window\.NEWS247\s*=\s*/, "")
        .replace(/;\s*$/, "");
      siteData = JSON.parse(cleaned);
      renderAll();
      showToast("Synced latest live articles from GitHub!", "success");
    } catch (err) {
      showToast(`Sync failed: ${err.message}. Note: Sync works cleanly once published via this News Builder.`, "error");
    }
  });

  // Upload Image directly to Public/images/ on GitHub
  artImageUpload.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const cfg = getGhConfig();
    if (!cfg.owner || !cfg.repo || !cfg.token) {
      showToast("To upload photos directly, first open GitHub Auto-Publish Connection above and save your token.", "error");
      artImageUpload.value = "";
      return;
    }

    const safeName = `${Date.now()}-${file.name.toLowerCase().replace(/[^a-z0-9.\-_]/g, "-")}`;
    const repoPath = `Public/images/${safeName}`;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        showToast(`Uploading ${safeName} to GitHub...`, "info");
        const base64Content = reader.result.split(",")[1];
        const apiUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${repoPath}`;

        const res = await fetch(apiUrl, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${cfg.token}`,
            Accept: "application/vnd.github+json",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: `Upload news image ${safeName}`,
            content: base64Content,
            branch: cfg.branch
          })
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || `Status ${res.status}`);
        }

        artImage.value = `images/${safeName}`;
        artImagePreview.src = reader.result;
        showToast(`Image uploaded! Path set to images/${safeName}`, "success");
      } catch (err) {
        showToast(`Image upload failed: ${err.message}`, "error");
      }
    };
    reader.readAsDataURL(file);
  });

  // Render Index Settings (Weather + Videos)
  function renderSettings() {
    weatherInput.value = siteData.weather || "";
    videosList.innerHTML = "";

    (siteData.videos || []).forEach((vid, idx) => {
      const row = document.createElement("div");
      row.className = "grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-gray-50 p-2 rounded border border-gray-200 text-xs";

      const titleIn = document.createElement("input");
      titleIn.type = "text";
      titleIn.value = vid.title;
      titleIn.placeholder = "Video Title";
      titleIn.className = "sm:col-span-5 border border-gray-300 rounded px-2 py-1";
      titleIn.addEventListener("input", () => { siteData.videos[idx].title = titleIn.value; });

      const durIn = document.createElement("input");
      durIn.type = "text";
      durIn.value = vid.duration;
      durIn.placeholder = "04:15";
      durIn.className = "sm:col-span-2 border border-gray-300 rounded px-2 py-1";
      durIn.addEventListener("input", () => { siteData.videos[idx].duration = durIn.value; });

      const urlIn = document.createElement("input");
      urlIn.type = "text";
      urlIn.value = vid.url;
      urlIn.placeholder = "Link URL";
      urlIn.className = "sm:col-span-4 border border-gray-300 rounded px-2 py-1";
      urlIn.addEventListener("input", () => { siteData.videos[idx].url = urlIn.value; });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.textContent = "✕";
      delBtn.title = "Remove Video";
      delBtn.className = "sm:col-span-1 text-red-700 font-bold hover:bg-red-100 rounded py-1";
      delBtn.addEventListener("click", () => {
        siteData.videos.splice(idx, 1);
        renderSettings();
      });

      row.appendChild(titleIn);
      row.appendChild(durIn);
      row.appendChild(urlIn);
      row.appendChild(delBtn);
      videosList.appendChild(row);
    });
  }

  document.getElementById("save-settings-btn").addEventListener("click", () => {
    siteData.weather = weatherInput.value.trim();
    showToast("Index settings updated in draft! Click 'Preview Index' or 'Publish Live to GitHub'.", "success");
  });

  document.getElementById("add-video-btn").addEventListener("click", () => {
    siteData.videos.push({
      title: "New Video Report",
      duration: "03:00",
      thumbnail: "https://placehold.co/400x225/1e293b/94a3b8?text=News247+Video",
      url: "index.html"
    });
    renderSettings();
  });

  // Render Articles Manager List
  function renderArticlesList() {
    const filterVal = articlesFilter.value;
    articlesList.innerHTML = "";
    articlesCount.textContent = siteData.articles.length;

    siteData.articles.forEach((item, index) => {
      if (filterVal !== "all" && item.category !== filterVal) return;

      const row = document.createElement("div");
      row.className = "py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3";

      const info = document.createElement("div");
      info.className = "space-y-1";

      const badges = document.createElement("div");
      badges.className = "flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase";

      const catBadge = document.createElement("span");
      catBadge.className = "bg-gray-200 text-gray-800 px-1.5 py-0.5 rounded";
      catBadge.textContent = item.category;
      badges.appendChild(catBadge);

      if (item.isTopStory) {
        const b = document.createElement("span");
        b.className = "bg-red-700 text-white px-1.5 py-0.5 rounded";
        b.textContent = "TOP STORY";
        badges.appendChild(b);
      }
      if (item.isHeadline) {
        const b = document.createElement("span");
        b.className = "bg-amber-400 text-gray-900 px-1.5 py-0.5 rounded";
        b.textContent = "HEADLINE";
        badges.appendChild(b);
      }
      if (item.isBreaking) {
        const b = document.createElement("span");
        b.className = "bg-red-100 text-red-800 px-1.5 py-0.5 rounded";
        b.textContent = "BREAKING";
        badges.appendChild(b);
      }

      const title = document.createElement("h3");
      title.className = "font-serif-editorial text-sm font-bold text-gray-900";
      title.textContent = item.title;

      const meta = document.createElement("p");
      meta.className = "text-[11px] text-gray-500";
      meta.textContent = `${item.author} • ${item.publishedTime} (${item.timeAgo})`;

      info.appendChild(badges);
      info.appendChild(title);
      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "flex flex-wrap items-center gap-1.5 shrink-0 text-xs";

      const upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.textContent = "↑";
      upBtn.title = "Move Up";
      upBtn.disabled = index === 0;
      upBtn.className = "px-2 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-30";
      upBtn.addEventListener("click", () => {
        [siteData.articles[index - 1], siteData.articles[index]] = [siteData.articles[index], siteData.articles[index - 1]];
        renderArticlesList();
      });

      const downBtn = document.createElement("button");
      downBtn.type = "button";
      downBtn.textContent = "↓";
      downBtn.title = "Move Down";
      downBtn.disabled = index === siteData.articles.length - 1;
      downBtn.className = "px-2 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-30";
      downBtn.addEventListener("click", () => {
        [siteData.articles[index + 1], siteData.articles[index]] = [siteData.articles[index], siteData.articles[index + 1]];
        renderArticlesList();
      });

      const shareBtn = document.createElement("button");
      shareBtn.type = "button";
      shareBtn.textContent = "📢 Share";
      shareBtn.className = "px-2.5 py-1 bg-green-50 text-green-800 border border-green-200 rounded font-semibold hover:bg-green-100";
      shareBtn.addEventListener("click", () => openSocialModal(item));

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.textContent = "Edit";
      editBtn.className = "px-2.5 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded font-semibold hover:bg-blue-100";
      editBtn.addEventListener("click", () => startEditArticle(index));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.textContent = "Delete";
      delBtn.className = "px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded font-semibold hover:bg-red-100";
      delBtn.addEventListener("click", () => {
        if (confirm(`Delete "${item.title}"?`)) {
          siteData.articles.splice(index, 1);
          if (editingIndex === index) resetForm();
          renderArticlesList();
          showToast("Article deleted from draft.", "info");
        }
      });

      actions.appendChild(upBtn);
      actions.appendChild(downBtn);
      actions.appendChild(shareBtn);
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(actions);
      articlesList.appendChild(row);
    });
  }

  articlesFilter.addEventListener("change", renderArticlesList);

  function startEditArticle(index) {
    const item = siteData.articles[index];
    editingIndex = index;

    formHeading.textContent = "Edit Article";
    cancelEditBtn.classList.remove("hidden");

    artTitle.value = item.title;
    artId.value = item.id;
    artCategory.value = item.category;
    artAuthor.value = item.author;
    artTimeAgo.value = item.timeAgo;
    artPublishedTime.value = item.publishedTime;
    artImage.value = item.image;
    artImagePreview.src = item.image;
    artTopStory.checked = Boolean(item.isTopStory);
    artHeadline.checked = Boolean(item.isHeadline);
    artBreaking.checked = Boolean(item.isBreaking);
    artSummary.value = item.summary;
    artBody.value = (item.body || []).join("\n\n");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    editingIndex = null;
    formHeading.textContent = "Add New Article";
    cancelEditBtn.classList.add("hidden");
    articleForm.reset();
    artAuthor.value = "News247 Desk";
    artTimeAgo.value = "Just now";
    artPublishedTime.value = formatNowClock();
    artImage.value = "https://placehold.co/900x500/e2e8f0/334155?text=News247.lk";
    artImagePreview.src = artImage.value;
  }

  cancelEditBtn.addEventListener("click", resetForm);

  // Handle Save Article Form
  articleForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const bodyParagraphs = artBody.value
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const newArticle = {
      id: artId.value.trim() || slugify(artTitle.value),
      title: artTitle.value.trim(),
      summary: artSummary.value.trim(),
      category: artCategory.value,
      author: artAuthor.value.trim() || "News247 Desk",
      timeAgo: artTimeAgo.value.trim() || "Just now",
      publishedTime: artPublishedTime.value.trim() || formatNowClock(),
      isTopStory: artTopStory.checked,
      isHeadline: artHeadline.checked,
      isBreaking: artBreaking.checked,
      commentsCount: editingIndex !== null ? (siteData.articles[editingIndex].commentsCount || 0) : 0,
      image: artImage.value.trim() || "https://placehold.co/900x500/e2e8f0/334155?text=News247.lk",
      body: bodyParagraphs
    };

    if (newArticle.isTopStory) {
      siteData.articles.forEach((a) => { a.isTopStory = false; });
    }

    if (editingIndex !== null) {
      siteData.articles[editingIndex] = newArticle;
      showToast(`Updated "${newArticle.title}" in draft!`, "success");
    } else {
      siteData.articles.unshift(newArticle);
      showToast(`Added "${newArticle.title}" to top of draft!`, "success");
    }

    resetForm();
    renderArticlesList();
  });

  // Preview Index in New Tab
  document.getElementById("preview-home-btn").addEventListener("click", () => {
    siteData.weather = weatherInput.value.trim();
    localStorage.setItem(PREVIEW_KEY, JSON.stringify(siteData));
    window.open("index.html?preview=1", "_blank");
  });

  // Download news-data.js
  document.getElementById("download-js-btn").addEventListener("click", () => {
    siteData.weather = weatherInput.value.trim();
    const blob = new Blob([generateNewsDataJs()], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "news-data.js";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded news-data.js! Replace Public/js/news-data.js on GitHub with this file.", "success");
  });

  // Copy code
  document.getElementById("copy-js-btn").addEventListener("click", () => {
    siteData.weather = weatherInput.value.trim();
    navigator.clipboard.writeText(generateNewsDataJs()).then(() => {
      showToast("Copied full news-data.js code to clipboard!", "success");
    });
  });

  // One-Click Publish Live to GitHub
  document.getElementById("publish-github-btn").addEventListener("click", async () => {
    const cfg = getGhConfig();
    if (!cfg.owner || !cfg.repo || !cfg.token) {
      showToast("Please open 'GitHub Auto-Publish Connection' above and enter your Username, Repo, and Token first (or click Download news-data.js).", "error");
      return;
    }

    siteData.weather = weatherInput.value.trim();

    try {
      showToast("Publishing news-data.js to GitHub...", "info");
      const apiUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/Public/js/news-data.js`;

      let currentSha = null;
      const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(cfg.branch)}`, {
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          Accept: "application/vnd.github+json"
        }
      });

      if (getRes.ok) {
        const existing = await getRes.json();
        currentSha = existing.sha;
      }

      const putBody = {
        message: `Publish news update (${new Date().toLocaleString()})`,
        content: utf8ToBase64(generateNewsDataJs()),
        branch: cfg.branch
      };
      if (currentSha) putBody.sha = currentSha;

      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(putBody)
      });

      if (!putRes.ok) {
        const errJson = await putRes.json().catch(() => ({}));
        throw new Error(errJson.message || `GitHub API status ${putRes.status}`);
      }

      showToast("Published to GitHub! Cloudflare will automatically update your live site in ~30 seconds.", "success");
    } catch (err) {
      showToast(`Publish failed: ${err.message}`, "error");
    }
  });

  function renderAll() {
    renderSettings();
    renderArticlesList();
  }

  loadGhConfig();
  renderAll();
})();
