(function () {
  let data = window.NEWS247;
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("preview") === "1") {
    try {
      const draft = localStorage.getItem("news247_preview_data");
      if (draft) data = JSON.parse(draft);
    } catch (_) {}
  }
  if (!data) return;

  function articleUrl(id) {
    return `article.html?id=${encodeURIComponent(id)}`;
  }

  function categoryUrl(cat) {
    return `category.html?cat=${encodeURIComponent(cat)}`;
  }

  function getCategoryInfo(slug) {
    return data.categories[slug] || { label: slug, color: "text-red-700", border: "border-red-700" };
  }

  // Set current date & weather
  const dateEl = document.getElementById("current-date");
  if (dateEl) {
    const options = { weekday: "short", year: "numeric", month: "short", day: "numeric" };
    dateEl.textContent = new Date().toLocaleDateString("en-US", options);
  }

  const weatherEl = document.getElementById("weather-widget");
  if (weatherEl && data.weather) {
    weatherEl.textContent = data.weather;
  }

  // Mobile menu toggle
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
    });
  }

  // Search form handling (desktop + mobile)
  document.querySelectorAll(".site-search-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector("input[type='text']");
      const query = input ? input.value.trim() : "";
      if (query) {
        window.location.href = `category.html?q=${encodeURIComponent(query)}`;
      }
    });
  });

  // Render breaking news ticker
  const tickerEl = document.getElementById("breaking-ticker");
  if (tickerEl) {
    const breakingItems = data.articles.filter((a) => a.isBreaking);
    const itemsToRender = [...breakingItems, ...breakingItems];
    itemsToRender.forEach((item) => {
      const a = document.createElement("a");
      a.href = articleUrl(item.id);
      a.className = "hover:text-red-700 mr-8";
      a.textContent = `• ${item.title}`;
      tickerEl.appendChild(a);
    });
  }

  // Render latest news sidebar helper
  function renderLatestNews(containerId, limit = 5) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";
    data.articles.slice(0, limit).forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = idx === 0 ? "pt-1" : "pt-2";

      const time = document.createElement("span");
      time.className = "text-[11px] font-bold text-red-700 block";
      time.textContent = item.publishedTime;

      const link = document.createElement("a");
      link.href = articleUrl(item.id);
      link.className = "font-medium hover:text-red-700 block";
      link.textContent = item.title;

      li.appendChild(time);
      li.appendChild(link);
      container.appendChild(li);
    });
  }

  // Helper to build a category section (featured + list)
  function renderCategoryBlock(containerId, catSlug, accentHoverClass) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const list = data.articles.filter((a) => a.category === catSlug);
    if (!list.length) return;

    const lead = list[0];
    const others = list.slice(1, 4);

    const leadLink = document.createElement("a");
    leadLink.href = articleUrl(lead.id);
    leadLink.className = "group block";

    const img = document.createElement("img");
    img.src = lead.image;
    img.alt = lead.title;
    img.className = "w-full h-36 object-cover rounded";

    const h4 = document.createElement("h4");
    h4.className = `font-serif-editorial text-sm font-bold mt-2 ${accentHoverClass}`;
    h4.textContent = lead.title;

    leadLink.appendChild(img);
    leadLink.appendChild(h4);

    const sideWrap = document.createElement("div");
    sideWrap.className = "space-y-3 text-sm divide-y divide-gray-100";

    others.forEach((item, index) => {
      const a = document.createElement("a");
      a.href = articleUrl(item.id);
      a.className = `block font-medium ${accentHoverClass} ${index > 0 ? "pt-2" : ""}`;
      a.textContent = item.title;
      sideWrap.appendChild(a);
    });

    if (others.length === 0) {
      const p = document.createElement("p");
      p.className = "text-xs text-gray-600 leading-relaxed";
      p.textContent = lead.summary;
      sideWrap.appendChild(p);
    }

    container.appendChild(leadLink);
    container.appendChild(sideWrap);
  }

  const page = document.body.dataset.page;

  if (page === "home") {
    const topContainer = document.getElementById("hero-top-story");
    const topStory = data.articles.find((a) => a.isTopStory) || data.articles[0];
    if (topContainer && topStory) {
      const tag = document.createElement("span");
      tag.className = "text-xs font-bold uppercase tracking-wider text-red-700";
      tag.textContent = "Top Story";

      const link = document.createElement("a");
      link.href = articleUrl(topStory.id);
      link.className = "block mt-2 group";

      const img = document.createElement("img");
      img.src = topStory.image;
      img.alt = topStory.title;
      img.className = "w-full h-72 object-cover rounded";

      const h2 = document.createElement("h2");
      h2.className = "font-serif-editorial text-2xl font-bold mt-3 group-hover:text-red-700 leading-snug";
      h2.textContent = topStory.title;

      link.appendChild(img);
      link.appendChild(h2);

      const summary = document.createElement("p");
      summary.className = "text-sm text-gray-600 mt-2 leading-relaxed";
      summary.textContent = topStory.summary;

      const meta = document.createElement("div");
      meta.className = "flex items-center text-xs text-gray-400 mt-3 space-x-3";
      meta.textContent = `${topStory.timeAgo} • Comments (${topStory.commentsCount})`;

      topContainer.appendChild(tag);
      topContainer.appendChild(link);
      topContainer.appendChild(summary);
      topContainer.appendChild(meta);
    }

    const headlinesContainer = document.getElementById("hero-headlines");
    const headlines = data.articles.filter((a) => a.isHeadline).slice(0, 3);
    if (headlinesContainer) {
      headlines.forEach((item, idx) => {
        const article = document.createElement("article");
        article.className = idx === 0 ? "group" : "pt-3 border-t border-gray-100 group";

        const link = document.createElement("a");
        link.href = articleUrl(item.id);

        if (idx === 0) {
          const img = document.createElement("img");
          img.src = item.image;
          img.alt = item.title;
          img.className = "w-full h-28 object-cover rounded mb-2";
          link.appendChild(img);
        }

        const h4 = document.createElement("h4");
        h4.className = "font-serif-editorial text-sm font-bold group-hover:text-red-700";
        h4.textContent = item.title;
        link.appendChild(h4);

        const time = document.createElement("span");
        time.className = "text-[11px] text-gray-400 block mt-1";
        time.textContent = item.timeAgo;

        article.appendChild(link);
        article.appendChild(time);
        headlinesContainer.appendChild(article);
      });
    }

    renderLatestNews("latest-news-list", 5);
    renderCategoryBlock("business-block", "business", "group-hover:text-blue-800 hover:text-blue-800");
    renderCategoryBlock("sports-block", "sports", "group-hover:text-green-700 hover:text-green-700");

    const opContainer = document.getElementById("opinion-features-grid");
    if (opContainer) {
      const opItems = data.articles.filter((a) => ["opinion", "features", "world", "life"].includes(a.category)).slice(0, 4);
      opItems.forEach((item) => {
        const catInfo = getCategoryInfo(item.category);
        const card = document.createElement("article");
        card.className = "bg-white p-4 border border-gray-200 shadow-sm flex flex-col justify-between";

        const top = document.createElement("div");
        const badge = document.createElement("span");
        badge.className = `text-[11px] font-bold uppercase tracking-wider ${catInfo.color}`;
        badge.textContent = catInfo.label;

        const a = document.createElement("a");
        a.href = articleUrl(item.id);
        a.className = "block mt-2 group";

        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.title;
        img.className = "w-full h-32 object-cover rounded mb-2";

        const h4 = document.createElement("h4");
        h4.className = "font-serif-editorial text-sm font-bold group-hover:text-red-700";
        h4.textContent = item.title;

        a.appendChild(img);
        a.appendChild(h4);
        top.appendChild(badge);
        top.appendChild(a);

        const author = document.createElement("p");
        author.className = "text-xs text-gray-500 mt-3";
        author.textContent = `By ${item.author}`;

        card.appendChild(top);
        card.appendChild(author);
        opContainer.appendChild(card);
      });
    }

    const vidContainer = document.getElementById("videos-grid");
    if (vidContainer && data.videos) {
      data.videos.forEach((vid) => {
        const a = document.createElement("a");
        a.href = vid.url;
        a.className = "group block";

        const thumbWrap = document.createElement("div");
        thumbWrap.className = "relative";

        const img = document.createElement("img");
        img.src = vid.thumbnail;
        img.alt = vid.title;
        img.className = "w-full h-36 object-cover rounded";

        const dur = document.createElement("span");
        dur.className = "absolute bottom-2 right-2 bg-black/80 text-[11px] px-1.5 py-0.5 rounded";
        dur.textContent = vid.duration;

        thumbWrap.appendChild(img);
        thumbWrap.appendChild(dur);

        const h4 = document.createElement("h4");
        h4.className = "text-sm font-semibold mt-2 group-hover:text-red-400";
        h4.textContent = vid.title;

        a.appendChild(thumbWrap);
        a.appendChild(h4);
        vidContainer.appendChild(a);
      });
    }
  }

  if (page === "article") {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const article = data.articles.find((a) => a.id === id) || data.articles[0];
    const container = document.getElementById("article-content");

    if (container && article) {
      document.title = `${article.title} | News247.lk`;
      const catInfo = getCategoryInfo(article.category);

      const catLink = document.createElement("a");
      catLink.href = categoryUrl(article.category);
      catLink.className = `inline-block text-xs font-bold uppercase tracking-wider ${catInfo.color} hover:underline`;
      catLink.textContent = catInfo.label;

      const h1 = document.createElement("h1");
      h1.className = "font-serif-editorial text-2xl md:text-4xl font-black text-gray-900 mt-2 leading-tight";
      h1.textContent = article.title;

      const meta = document.createElement("div");
      meta.className = "text-xs text-gray-500 mt-3 pb-3 border-b border-gray-200";
      meta.textContent = `By ${article.author} • Published ${article.publishedTime} (${article.timeAgo})`;

      // Social Media Share Bar
      const shareUrl = window.location.href;
      const shareText = `${article.title} - News247.lk`;

      const shareBar = document.createElement("div");
      shareBar.className = "flex flex-wrap items-center gap-2 py-3 border-b border-gray-200 text-xs";

      const shareLabel = document.createElement("span");
      shareLabel.className = "font-bold text-gray-700 mr-1 uppercase tracking-wide";
      shareLabel.textContent = "Share:";
      shareBar.appendChild(shareLabel);

      const platforms = [
        {
          name: "Facebook",
          href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
          cls: "bg-[#1877F2] hover:opacity-90 text-white"
        },
        {
          name: "WhatsApp",
          href: `https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`,
          cls: "bg-[#25D366] hover:opacity-90 text-white"
        },
        {
          name: "X / Twitter",
          href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(shareUrl)}`,
          cls: "bg-black hover:opacity-85 text-white"
        },
        {
          name: "Telegram",
          href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(article.title)}`,
          cls: "bg-[#229ED9] hover:opacity-90 text-white"
        },
        {
          name: "LinkedIn",
          href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
          cls: "bg-[#0A66C2] hover:opacity-90 text-white"
        }
      ];

      platforms.forEach((p) => {
        const a = document.createElement("a");
        a.href = p.href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.className = `${p.cls} px-3 py-1.5 rounded font-semibold transition`;
        a.textContent = p.name;
        shareBar.appendChild(a);
      });

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-800 px-3 py-1.5 rounded font-semibold";
      copyBtn.textContent = "Copy Link";
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(shareUrl).then(() => {
          copyBtn.textContent = "Copied ✓";
          setTimeout(() => (copyBtn.textContent = "Copy Link"), 2000);
        });
      });
      shareBar.appendChild(copyBtn);

      const img = document.createElement("img");
      img.src = article.image;
      img.alt = article.title;
      img.className = "w-full max-h-[460px] object-cover rounded mt-5";

      const summaryP = document.createElement("p");
      summaryP.className = "text-base md:text-lg font-semibold text-gray-700 mt-5 leading-relaxed";
      summaryP.textContent = article.summary;

      const bodyWrap = document.createElement("div");
      bodyWrap.className = "mt-4 space-y-4 text-gray-800 text-base leading-relaxed";
      article.body.forEach((paragraph) => {
        const p = document.createElement("p");
        p.textContent = paragraph;
        bodyWrap.appendChild(p);
      });

      container.appendChild(catLink);
      container.appendChild(h1);
      container.appendChild(meta);
      container.appendChild(shareBar);
      container.appendChild(img);
      container.appendChild(summaryP);
      container.appendChild(bodyWrap);
    }

    renderLatestNews("latest-news-list", 6);
  }

  if (page === "category") {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("cat");
    const q = params.get("q");

    const titleEl = document.getElementById("category-title");
    const listEl = document.getElementById("category-articles");

    let filtered = data.articles;
    let heading = "All Latest News";

    if (q) {
      const lowerQ = q.toLowerCase();
      filtered = data.articles.filter(
        (a) =>
          a.title.toLowerCase().includes(lowerQ) ||
          a.summary.toLowerCase().includes(lowerQ) ||
          a.category.toLowerCase().includes(lowerQ)
      );
      heading = `Search results for: "${q}"`;
    } else if (cat && cat !== "all") {
      filtered = data.articles.filter((a) => a.category === cat);
      heading = getCategoryInfo(cat).label;
    }

    if (titleEl) titleEl.textContent = heading;
    document.title = `${heading} | News247.lk`;

    if (listEl) {
      if (filtered.length === 0) {
        const empty = document.createElement("p");
        empty.className = "text-sm text-gray-600 py-8";
        empty.textContent = "No matching articles found. Try another keyword or browse our categories above.";
        listEl.appendChild(empty);
      } else {
        filtered.forEach((item) => {
          const catInfo = getCategoryInfo(item.category);
          const card = document.createElement("article");
          card.className = "flex flex-col sm:flex-row gap-4 py-4 border-b border-gray-200 group";

          const imgLink = document.createElement("a");
          imgLink.href = articleUrl(item.id);
          imgLink.className = "sm:w-56 shrink-0";

          const img = document.createElement("img");
          img.src = item.image;
          img.alt = item.title;
          img.className = "w-full h-36 object-cover rounded";
          imgLink.appendChild(img);

          const textWrap = document.createElement("div");
          const badge = document.createElement("span");
          badge.className = `text-[11px] font-bold uppercase tracking-wider ${catInfo.color}`;
          badge.textContent = catInfo.label;

          const titleLink = document.createElement("a");
          titleLink.href = articleUrl(item.id);
          titleLink.className = "block mt-1";

          const h2 = document.createElement("h2");
          h2.className = "font-serif-editorial text-lg font-bold group-hover:text-red-700";
          h2.textContent = item.title;
          titleLink.appendChild(h2);

          const p = document.createElement("p");
          p.className = "text-sm text-gray-600 mt-1.5";
          p.textContent = item.summary;

          const meta = document.createElement("span");
          meta.className = "text-xs text-gray-400 block mt-2";
          meta.textContent = `${item.author} • ${item.timeAgo}`;

          textWrap.appendChild(badge);
          textWrap.appendChild(titleLink);
          textWrap.appendChild(p);
          textWrap.appendChild(meta);

          card.appendChild(imgLink);
          card.appendChild(textWrap);
          listEl.appendChild(card);
        });
      }
    }

    renderLatestNews("latest-news-list", 6);
  }
})();
