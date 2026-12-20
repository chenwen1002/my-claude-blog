/* ==========================================================================
   页面交互逻辑
   --------------------------------------------------------------------------
   只做三件事：
   1. 把 posts.js 里的文章渲染成首页列表，把小工具渲染成「小程序」宫格
   2. 根据地址栏里的 # 切换「首页 / 文章 / 小程序 / 关于我」四个视图
   3. 点文章时渲染正文，点「返回列表」回到首页

   所有文章内容都在 posts.js，改文章不用动这个文件。
   ========================================================================== */

(function () {
  "use strict";

  var SITE_NAME = "陈稳";
  var SITE_DESC = "把想清楚的事写下来";

  /* ---------- 小程序清单 ----------
     以后新增小工具，只在这里加一项：
     name 名字、tagline 一句话说明、href 页面地址（相对本文件）、icon 图标
     icon 目前用内置的 SVG 简笔图形，新增时可以从下面复制一个改改 */
  var APPS = [
    {
      name: "番茄钟",
      tagline: "25 分钟专注，到点提醒",
      href: "apps/pomodoro.html",
      icon: "timer"
    }
  ];

  /* 内置图标库：都是 24×24 的线条图形，颜色跟随图标卡片的白色 */
  var ICONS = {
    timer:
      '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="13.4" r="7.9" opacity=".55"/>' +
      '<path d="M12 13.4V9.2"/>' +
      '<path d="M9.2 2.6h5.6"/>' +
      '<path d="M5.6 6.1 4.2 4.7"/>' +
      '<path d="M18.4 6.1l1.4-1.4"/>' +
      "</svg>"
  };

  /* ---------- 拿到页面上的固定元素 ---------- */
  var views = {
    home: document.getElementById("view-home"),
    post: document.getElementById("view-post"),
    apps: document.getElementById("view-apps"),
    about: document.getElementById("view-about")
  };
  var postListEl = document.getElementById("post-list");
  var postBodyEl = document.getElementById("post-body");
  var postTotalEl = document.getElementById("post-total");
  var appGridEl = document.getElementById("app-grid");
  var yearEl = document.getElementById("year");
  var navLinks = document.querySelectorAll("[data-nav]");

  /* ---------- 按日期从新到旧排好，避免以后手动排序 ---------- */
  var sortedPosts = POSTS.slice().sort(function (a, b) {
    return a.date < b.date ? 1 : -1;
  });

  /* 把 2026-12-10 变成「2026 年 12 月 10 日」 */
  function formatDate(str) {
    var parts = String(str).split("-");
    if (parts.length !== 3) return str;
    return parts[0] + " 年 " + Number(parts[1]) + " 月 " + Number(parts[2]) + " 日";
  }

  /* 粗略估算阅读时间：去掉标签后按每 400 字一分钟算 */
  function readingMinutes(html) {
    var text = String(html).replace(/<[^>]+>/g, "").replace(/\s/g, "");
    return Math.max(1, Math.round(text.length / 400));
  }

  /* ---------- 首页文章列表 ---------- */
  function buildPostList() {
    postListEl.innerHTML = "";

    sortedPosts.forEach(function (post) {
      var link = document.createElement("a");
      link.className = "post-item";
      link.href = "#/post/" + post.slug;

      var meta = document.createElement("div");
      meta.className = "post-meta";

      var category = document.createElement("span");
      category.className = "post-category";
      category.textContent = post.category;

      var dot = document.createElement("span");
      dot.className = "post-dot";

      var date = document.createElement("span");
      date.textContent = formatDate(post.date);

      var title = document.createElement("h3");
      title.textContent = post.title;

      var summary = document.createElement("p");
      summary.className = "post-summary";
      summary.textContent = post.summary;

      meta.appendChild(category);
      meta.appendChild(dot);
      meta.appendChild(date);
      link.appendChild(meta);
      link.appendChild(title);
      link.appendChild(summary);

      postListEl.appendChild(link);
    });

    postTotalEl.textContent = String(sortedPosts.length);
  }

  /* ---------- 小程序宫格 ---------- */
  function buildAppGrid() {
    appGridEl.innerHTML = "";

    APPS.forEach(function (app) {
      var tile = document.createElement("a");
      tile.className = "app-tile";
      tile.href = app.href;
      /* 新标签打开，读者不会离开博客 */
      tile.target = "_blank";
      tile.rel = "noopener";
      tile.setAttribute("aria-label", app.name + "：" + app.tagline);

      var icon = document.createElement("span");
      icon.className = "app-icon";
      icon.innerHTML = ICONS[app.icon] || ICONS.timer;

      var name = document.createElement("span");
      name.className = "app-name";
      name.textContent = app.name;

      var tagline = document.createElement("span");
      tagline.className = "app-tagline";
      tagline.textContent = app.tagline;

      tile.appendChild(icon);
      tile.appendChild(name);
      tile.appendChild(tagline);
      appGridEl.appendChild(tile);
    });
  }

  /* ---------- 找一篇文章 ---------- */
  function findPost(slug) {
    for (var i = 0; i < POSTS.length; i++) {
      if (POSTS[i].slug === slug) return POSTS[i];
    }
    return null;
  }

  /* ---------- 渲染文章正文 ---------- */
  function renderArticle(slug) {
    var post = findPost(slug);
    postBodyEl.innerHTML = "";

    /* 地址栏写了不存在的 slug 时，给个友好提示而不是白屏 */
    if (!post) {
      var empty = document.createElement("div");
      empty.className = "article-empty";
      empty.innerHTML =
        '没有找到这篇文章，可能是地址写错了。<a href="#/">回首页看看</a>';
      postBodyEl.appendChild(empty);
      document.title = "没找到文章 · " + SITE_NAME;
      return;
    }

    var head = document.createElement("header");
    head.className = "article-head";

    var title = document.createElement("h1");
    title.textContent = post.title;

    var meta = document.createElement("div");
    meta.className = "article-meta";

    var category = document.createElement("span");
    category.className = "post-category";
    category.textContent = post.category;

    var dot = document.createElement("span");
    dot.className = "post-dot";

    var date = document.createElement("span");
    date.textContent = formatDate(post.date);

    var read = document.createElement("span");
    read.textContent = "约 " + readingMinutes(post.content) + " 分钟";

    meta.appendChild(category);
    meta.appendChild(dot);
    meta.appendChild(date);
    meta.appendChild(dot.cloneNode());
    meta.appendChild(read);

    head.appendChild(title);
    head.appendChild(meta);

    /* 正文是 posts.js 里手写的 HTML，直接放进来 */
    var body = document.createElement("div");
    body.className = "article-body";
    body.innerHTML = post.content;

    postBodyEl.appendChild(head);
    postBodyEl.appendChild(body);

    document.title = post.title + " · " + SITE_NAME;
  }

  /* ---------- 视图切换 ---------- */
  function showView(name) {
    Object.keys(views).forEach(function (key) {
      views[key].hidden = key !== name;
    });
  }

  function setNavActive(name) {
    Array.prototype.forEach.call(navLinks, function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-nav") === name);
    });
  }

  /* ---------- 路由：只看 # 后面是什么 ---------- */
  function route() {
    var hash = location.hash.replace(/^#/, "");
    if (!hash) hash = "/";

    if (hash === "/") {
      showView("home");
      setNavActive("home");
      document.title = SITE_NAME + " · " + SITE_DESC;
    } else if (hash === "/apps") {
      showView("apps");
      setNavActive("apps");
      document.title = "小程序 · " + SITE_NAME;
    } else if (hash === "/about") {
      showView("about");
      setNavActive("about");
      document.title = "关于我 · " + SITE_NAME;
    } else if (hash.indexOf("/post/") === 0) {
      showView("post");
      setNavActive("home");
      renderArticle(decodeURIComponent(hash.slice("/post/".length)));
    } else {
      /* 不认识的地址统一回首页 */
      showView("home");
      setNavActive("home");
      document.title = SITE_NAME + " · " + SITE_DESC;
    }

    window.scrollTo(0, 0);
  }

  /* ---------- 启动 ---------- */
  buildPostList();
  buildAppGrid();
  route();

  yearEl.textContent = String(new Date().getFullYear());

  window.addEventListener("hashchange", route);
})();
