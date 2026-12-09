/**
 * AppAIBio Lab 官網互動腳本 (script.js)
 * 功能包含：
 * 1. Hero 區塊分子神經網絡 Canvas 動態背景
 * 2. 手機版導覽選單展開與收合
 * 3. 核心論文即時搜尋、領域與年份多維度篩選
 * 4. 論文摘要與引用格式燈箱視窗 (Modal) 與一鍵複製
 * 5. Netlify 合作意向表單非同步送出與即時回饋
 * 6. 繁體中文 / 英文雙語切換與頁尾年份自動更新
 */

document.addEventListener("DOMContentLoaded", () => {
  // 1. 初始化動態分子神經網絡畫布
  initBioNetworkCanvas();

  // 2. 手機版漢堡導覽選單開關
  const menuToggle = document.getElementById("menuToggle");
  const siteNav = document.getElementById("siteNav");
  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      siteNav.classList.toggle("is-open");
    });

    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        siteNav.classList.remove("is-open");
      });
    });
  }

  // 3. 論文即時搜尋、研究領域標籤與年份區間篩選
  const searchInput = document.getElementById("pubSearchInput");
  const domainButtons = document.querySelectorAll("#domainFilters .filter-pill");
  const yearSelect = document.getElementById("yearFilter");
  const pubCards = document.querySelectorAll("#publicationGrid .pub-card");
  const resultCount = document.getElementById("pubResultCount");

  let activeDomain = "all";
  let activePeriod = "all";
  let searchQuery = "";

  function filterPublications() {
    let visibleCount = 0;

    pubCards.forEach((card) => {
      const title = (card.dataset.title || "").toLowerCase();
      const authors = (card.dataset.authors || "").toLowerCase();
      const abstract = (card.dataset.abstract || "").toLowerCase();
      const domains = (card.dataset.domains || "").split(",");
      const period = card.dataset.period || "";

      const matchesSearch =
        !searchQuery ||
        title.includes(searchQuery) ||
        authors.includes(searchQuery) ||
        abstract.includes(searchQuery);

      const matchesDomain =
        activeDomain === "all" || domains.includes(activeDomain);

      const matchesPeriod =
        activePeriod === "all" || period === activePeriod;

      if (matchesSearch && matchesDomain && matchesPeriod) {
        card.hidden = false;
        visibleCount++;
      } else {
        card.hidden = true;
      }
    });

    if (resultCount) {
      resultCount.textContent =
        visibleCount === pubCards.length
          ? `顯示全部 ${visibleCount} 篇核心高引用文獻`
          : `篩選結果：共找到 ${visibleCount} 篇相關文獻`;
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      filterPublications();
    });
  }

  domainButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      domainButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      activeDomain = btn.dataset.domain || "all";
      filterPublications();
    });
  });

  if (yearSelect) {
    yearSelect.addEventListener("change", (e) => {
      activePeriod = e.target.value;
      filterPublications();
    });
  }

  // 開源工具卡片點擊「相關論文」時自動連動領域篩選器
  document.querySelectorAll("[data-filter-jump]").forEach((jumpLink) => {
    jumpLink.addEventListener("click", () => {
      const targetDomain = jumpLink.dataset.filterJump;
      domainButtons.forEach((btn) => {
        if (btn.dataset.domain === targetDomain) {
          btn.click();
        }
      });
    });
  });

  // 4. 論文詳情燈箱視窗 (Modal) 與引用複製
  const modal = document.getElementById("pubModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const copyCitationBtn = document.getElementById("copyCitationBtn");

  function openPublicationModal(card) {
    if (!modal) return;
    document.getElementById("modalYear").textContent = card.dataset.year;
    document.getElementById("modalDomain").textContent = card.querySelector(".pub-domain-tag").textContent;
    document.getElementById("modalTitle").textContent = card.dataset.title;
    document.getElementById("modalAuthors").textContent = card.dataset.authors;
    document.getElementById("modalJournal").textContent = card.dataset.journal;
    document.getElementById("modalAbstract").textContent = card.dataset.abstract;
    document.getElementById("modalDoiLink").href = card.dataset.doi;

    const citationStr = `${card.dataset.authors} (${card.dataset.year}). ${card.dataset.title}. ${card.dataset.journal}. ${card.dataset.doi}`;
    document.getElementById("modalCitationText").textContent = citationStr;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closePublicationModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  pubCards.forEach((card) => {
    card.addEventListener("click", () => openPublicationModal(card));
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closePublicationModal);
  }
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closePublicationModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) {
      closePublicationModal();
    }
  });

  if (copyCitationBtn) {
    copyCitationBtn.addEventListener("click", async () => {
      const text = document.getElementById("modalCitationText").textContent;
      try {
        await navigator.clipboard.writeText(text);
        const original = copyCitationBtn.textContent;
        copyCitationBtn.textContent = "已複製引用格式 ✓";
        setTimeout(() => (copyCitationBtn.textContent = original), 2000);
      } catch {
        copyCitationBtn.textContent = "請手動選取複製";
      }
    });
  }

  // 5. Netlify 合作表單測試模式：暫時不呼叫 e.preventDefault()，改由瀏覽器原生 POST 送出，
  //    直接測試 Netlify 伺服器是否能偵測並接收表單提交紀錄
  const contactForm = document.getElementById("labContactForm");
  const formFeedback = document.getElementById("formFeedback");

  if (contactForm && formFeedback) {
    contactForm.addEventListener("submit", () => {
      formFeedback.textContent = "正在送出表單至 Netlify...";
    });
  }

  // 6. 繁體中文 / 英文雙語切換
  const translations = {
    zh: {
      skip: "跳至主要內容",
      navAbout: "實驗室簡介",
      navResearch: "研究方向",
      navTools: "開源工具",
      navPublications: "核心論文",
      navNews: "最新動態",
      navContact: "聯絡合作",
      platform: "平台入口",
      heroEyebrow: "LABORATORY OF APPLIED AI & BIOINFORMATICS",
      heroTitle: "以人工智能與計算生物學<br><em>推動基因組學前沿</em>",
      heroLead: "應用人工智能與生物信息實驗室（AppAIBio Lab）聚焦次世代定序數據分析、泛基因組學（Pangenomics）、無監督機器學習及科學計算，探索生命科學的深層規律。",
      exploreResearch: "探索研究成果",
      viewTools: "查看開源工具",
      heroAffiliation: "澳門中西創新學院",
      stripOne: "泛基因組學與基因組組裝",
      stripTwo: "次世代定序（NGS）大數據分析",
      stripThree: "自組織映射與無監督機器學習",
      stripFour: "跨學科生命科學與智慧健康",
      aboutEyebrow: "ABOUT THE LAB",
      aboutTitle: "以計算方法<br><em>理解複雜生命數據</em>",
      aboutIntro: "AppAIBio Lab 是應用人工智能與生物信息實驗室，隸屬澳門中西創新學院。實驗室結合高通量基因組定序技術、機器學習演算法與科學計算，致力於解決複雜生物數據的結構解析與知識發現。",
      aboutQuote: "從演算法、模型與海量基因序列出發，連結計算科學與生物研究，推動可重現、可解釋且具影響力的前沿科研。",
      affiliationLabel: "INSTITUTIONAL AFFILIATION",
      affiliationName: "澳門中西創新學院",
      institutionWebsite: "學院官方網站 ↗",
      capEyebrow: "COMPUTATIONAL INFRASTRUCTURE",
      capTitle: "計算研究環境與技術棧",
      capLead: "支援大規模基因組組裝、深度學習訓練與科學仿真的軟硬體基礎設施。",
      capOneTitle: "高效能計算資源",
      capOneText: "多 GPU 平行運算工作站及高記憶體叢集，支援海量定序數據處理。",
      capTwoTitle: "AI 與深度學習框架",
      capTwoText: "PyTorch、CUDA、Scikit-learn 及自適應神經網絡演算法開發。",
      capThreeTitle: "基因組學與科學計算",
      capThreeText: "泛基因組圖譜構建、NGS 品質控制流水線及 LAMMPS 分子動力學仿真。",
      capFourTitle: "互動式研究分析平台",
      capFourText: "JupyterLab、容器化工作流與雲端生信分析應用平台（apps.appaibio.org）。",
      researchEyebrow: "RESEARCH FOCUS",
      researchTitle: "核心研究方向與<br><em>跨學科探索</em>",
      researchLead: "聚焦泛基因組學、宏基因組分箱及機器學習演算法創新，探索計算科學與生命科學的交叉突破。",
      researchOneTitle: "泛基因組學與基因組組裝",
      researchOneText: "突破單一參考基因組限制，開發高效泛基因組分析工具與從頭組裝（De Novo Assembly）演算法，解析物種核心與可變基因組結構變異。",
      researchTwoTitle: "無監督機器學習與高維分群",
      researchTwoText: "深入研究自組織映射（SOM）、動態生長自組織映射（GSOM）及半監督學習模型，實現高維度非結構化生物數據的拓撲降維與精準分群。",
      researchThreeTitle: "宏基因組學與微生物群落解析",
      researchThreeText: "結合寡核苷酸組成特徵（k-mer frequencies）與稀疏標記輔助分類技術，提升環境全基因組鳥槍法（WGS）定序序列的分箱準確率。",
      researchFourTitle: "多組學整合與智慧健康應用",
      researchFourText: "將計算基因組學與機器學習延伸至農業育種（Agri-Genomics）、臨床精準醫療及計算醫學影像分析領域。",
      toolsEyebrow: "SOFTWARE & OPEN-SOURCE TOOLS",
      toolsTitle: "開源生信工具與<br><em>計算平台</em>",
      toolsLead: "將前沿演算法轉化為高效、可擴展的開源軟體與雲端分析工具，賦能全球生物信息學社群。",
      toolOneText: "面向真核生物與複雜基因組的泛基因組分析框架，支援大規模重定序數據的基因存在/缺失變異（PAV）檢測與泛基因組圖譜構建。",
      toolTwoText: "基於動態生長自組織映射（Growing Self-Organising Maps）的宏基因組序列分箱工具，利用寡核苷酸頻率與稀疏標記實現高精度物種歸類。",
      toolThreeText: "實驗室線上生物信息與 AI 計算入口，提供互動式序列分析、數據視覺化及輕量化模型推理服務。",
      pubEyebrow: "HIGH-IMPACT PUBLICATIONS",
      pubTitle: "核心學術論文成果",
      pubLead: "收錄實驗室核心學者 Chon-Kit Kenneth Chan 博士在泛基因組學、基因組組裝及機器學習宏基因組分析領域最具影響力的代表性文獻。點擊卡片可檢視摘要與引用詳情。",
      pubNote: "數據來源：Google Scholar (user=gwV0L7IAAAAJ) 核心高引用文獻整理。作者署名與機構隸屬以原始發表版本為準。",
      newsEyebrow: "NEWS & ACADEMIC EVENTS",
      newsTitle: "最新動態與學術交流",
      newsLead: "記錄實驗室舉辦或參與的跨學科研討會、產學交流及科研進展。",
      eventCategory: "學術交流 · 智慧健康",
      eventTitle: "首屆跨境智慧健康交流會",
      eventText: "活動於澳門中西創新學院舉行，聚焦人工智能、生物信息學、臨床醫療及智慧健康食物研發，匯聚大灣區及國際學者探討 AI 賦能精準醫療與大健康產業的創新路徑。",
      eventRead: "閱讀活動報道",
      contactEyebrow: "COLLABORATE & CONNECT",
      contactTitle: "聯絡我們與<br><em>專案合作洽談</em>",
      contactLead: "歡迎國內外科研機構、醫療健康企業及有志於 AI 與計算生物學交叉研究的學生與我們聯繫，共同探索前沿課題。",
      contactInstitution: "所屬學術機構",
      contactEmailLabel: "學院一般聯絡信箱",
      contactPhoneLabel: "聯絡電話",
      contactDisclaimer: "註：發送郵件或填寫右側表單時，請簡述您的研究背景或合作需求，團隊將盡快與您對接。",
      formName: "您的姓名 / 稱謂 *",
      formEmail: "電子郵箱 *",
      formOrg: "所屬機構 / 企業",
      formTopic: "合作與諮詢主題 *",
      formMessage: "合作構想或諮詢內容 *",
      formSubmit: "發送合作意向",
      footerDescription: "應用人工智能與生物信息實驗室<br>Laboratory of Applied AI & Bioinformatics",
      footerExplore: "研究與成果",
      footerConnect: "平台與連結",
      rights: "All rights reserved.",
      footerTagline: "Advancing Genomics through AI & Computational Biology"
    },
    en: {
      skip: "Skip to main content",
      navAbout: "About",
      navResearch: "Research",
      navTools: "Tools",
      navPublications: "Publications",
      navNews: "News",
      navContact: "Contact",
      platform: "Platform",
      heroEyebrow: "LABORATORY OF APPLIED AI & BIOINFORMATICS",
      heroTitle: "Advancing Genomics through<br><em>AI & Computational Biology</em>",
      heroLead: "The Laboratory of Applied AI & Bioinformatics (AppAIBio Lab) pioneers next-generation sequencing analytics, pangenomics, unsupervised machine learning, and scientific computing.",
      exploreResearch: "Explore Publications",
      viewTools: "Open-Source Tools",
      heroAffiliation: "Macau Millennium College",
      stripOne: "Pangenomics & Genome Assembly",
      stripTwo: "Next-Generation Sequencing (NGS)",
      stripThree: "Self-Organizing Maps & Unsupervised ML",
      stripFour: "Life Sciences & Smart Healthcare",
      aboutEyebrow: "ABOUT THE LAB",
      aboutTitle: "Understanding Complex<br><em>Biological Data via Computation</em>",
      aboutIntro: "AppAIBio Lab is the Laboratory of Applied AI & Bioinformatics affiliated with Macau Millennium College, combining high-throughput sequencing, machine learning algorithms, and scientific computing.",
      aboutQuote: "Starting from algorithms, models, and genomic sequences to connect computational science with biological discovery.",
      affiliationLabel: "INSTITUTIONAL AFFILIATION",
      affiliationName: "Macau Millennium College",
      institutionWebsite: "Official College Website ↗",
      capEyebrow: "COMPUTATIONAL INFRASTRUCTURE",
      capTitle: "Computational Environment & Stack",
      capLead: "Hardware and software infrastructure supporting large-scale genome assembly, deep learning, and scientific simulation.",
      capOneTitle: "High-Performance Computing",
      capOneText: "Multi-GPU parallel workstations and high-memory clusters for large sequencing datasets.",
      capTwoTitle: "AI & Deep Learning Frameworks",
      capTwoText: "PyTorch, CUDA, Scikit-learn, and adaptive neural network development.",
      capThreeTitle: "Genomics & Scientific Computing",
      capThreeText: "Pangenome graph construction, NGS QC pipelines, and LAMMPS molecular dynamics.",
      capFourTitle: "Interactive Research Platform",
      capFourText: "JupyterLab, containerized workflows, and cloud bioinformatics tools (apps.appaibio.org).",
      researchEyebrow: "RESEARCH FOCUS",
      researchTitle: "Core Research Directions &<br><em>Interdisciplinary Exploration</em>",
      researchLead: "Focused on pangenomics, metagenomic binning, and machine learning algorithm innovation.",
      researchOneTitle: "Pangenomics & Genome Assembly",
      researchOneText: "Moving beyond single reference genomes with pangenome frameworks and de novo assembly methods to resolve core and accessory genomic variation.",
      researchTwoTitle: "Unsupervised ML & High-Dimensional Clustering",
      researchTwoText: "Investigating Self-Organizing Maps (SOM), Growing SOM (GSOM), and semi-supervised models for high-dimensional biological data.",
      researchThreeTitle: "Metagenomics & Microbial Communities",
      researchThreeText: "Combining oligonucleotide composition signatures and sparse-label guidance for environmental whole-genome shotgun sequence binning.",
      researchFourTitle: "Multi-Omics & Smart Healthcare",
      researchFourText: "Extending computational genomics and machine learning to agri-genomics, precision medicine, and medical image analysis.",
      toolsEyebrow: "SOFTWARE & OPEN-SOURCE TOOLS",
      toolsTitle: "Open-Source Bioinformatics &<br><em>Computing Platforms</em>",
      toolsLead: "Translating algorithms into scalable open-source software and cloud analysis tools for the global research community.",
      toolOneText: "Eukaryotic pan-genome analysis toolkit supporting presence/absence variation (PAV) profiling and pan-genome construction from resequencing data.",
      toolTwoText: "Growing Self-Organising Maps (GSOM / S-GSOM) binning suite leveraging oligonucleotide frequencies and sparse markers for metagenomic classification.",
      toolThreeText: "Online bioinformatics and AI computing portal offering interactive sequence analysis, visualization, and model inference.",
      pubEyebrow: "HIGH-IMPACT PUBLICATIONS",
      pubTitle: "Selected High-Impact Publications",
      pubLead: "Key publications by Chon-Kit Kenneth Chan across pangenomics, genome assembly, and machine learning metagenomics. Click any card to view abstract and citation.",
      pubNote: "Source: Selected high-citation works indexed on Google Scholar (user=gwV0L7IAAAAJ). Authorship and affiliations follow original publications.",
      newsEyebrow: "NEWS & ACADEMIC EVENTS",
      newsTitle: "News & Academic Events",
      newsLead: "Highlights of symposia, cross-disciplinary exchanges, and research milestones.",
      eventCategory: "ACADEMIC EXCHANGE · SMART HEALTH",
      eventTitle: "1st Cross-Border Smart Health Symposium",
      eventText: "Held at Macau Millennium College, focusing on AI, bioinformatics, clinical medicine, and smart functional food R&D.",
      eventRead: "Read Event Coverage",
      contactEyebrow: "COLLABORATE & CONNECT",
      contactTitle: "Collaborate &<br><em>Connect With Us</em>",
      contactLead: "Researchers, healthcare partners, and prospective students are invited to reach out regarding collaborations and inquiries.",
      contactInstitution: "Affiliated Institution",
      contactEmailLabel: "General College Email",
      contactPhoneLabel: "Telephone",
      contactDisclaimer: "Note: Please include your research background or inquiry details when sending an email or submitting the form.",
      formName: "Your Name / Title *",
      formEmail: "Email Address *",
      formOrg: "Institution / Organization",
      formTopic: "Collaboration Topic *",
      formMessage: "Message or Collaboration Proposal *",
      formSubmit: "Submit Inquiry",
      footerDescription: "應用人工智能與生物信息實驗室<br>Laboratory of Applied AI & Bioinformatics",
      footerExplore: "Research & Output",
      footerConnect: "Platforms & Links",
      rights: "All rights reserved.",
      footerTagline: "Advancing Genomics through AI & Computational Biology"
    }
  };

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lang = btn.dataset.lang;
      document.querySelectorAll(".lang-btn").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.lang === lang);
        b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
      });
      document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";

      const dict = translations[lang];
      if (!dict) return;
      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.dataset.i18n;
        if (dict[key]) {
          el.innerHTML = dict[key];
        }
      });
    });
  });

  // 7. 自動更新頁尾版權年份
  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});

// 分子神經網絡粒子與連線動畫
function initBioNetworkCanvas() {
  const canvas = document.getElementById("bioNetworkCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width, height, particles;
  const particleCount = 46;
  const maxDist = 145;

  function resize() {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  }

  function createParticles() {
    particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 1,
      isTeal: Math.random() > 0.35,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!prefersReducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.isTeal ? "rgba(56, 232, 198, 0.55)" : "rgba(86, 204, 242, 0.45)";
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.hypot(dx, dy);

        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.22;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(56, 232, 198, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  }

  window.addEventListener("resize", () => {
    resize();
    createParticles();
  });

  resize();
  createParticles();
  draw();
}