const audio = document.querySelector("#poem-audio");
const audioToggle = document.querySelector("#audio-toggle");
let audioContext;
let activeOscillators = [];
let stopAudioTimer;

if (audio && audioToggle) {
  const stopAudio = () => {
    window.clearTimeout(stopAudioTimer);
    activeOscillators.forEach((oscillator) => oscillator.stop());
    activeOscillators = [];
    audio.pause();
    audio.srcObject = null;
    audioToggle.textContent = "播放音阶";
    audioToggle.setAttribute("aria-pressed", "false");
  };

  audioToggle.addEventListener("click", async () => {
    if (audioToggle.getAttribute("aria-pressed") === "true") {
      stopAudio();
      return;
    }

    audioContext ??= new AudioContext();
    if (audioContext.state === "suspended") await audioContext.resume();
    const destination = audioContext.createMediaStreamDestination();
    audio.srcObject = destination.stream;
    audio.loop = true;
    await audio.play();
    audioToggle.textContent = "停止音阶";
    audioToggle.setAttribute("aria-pressed", "true");

    const notes = [293.66, 349.23, 440, 392, 349.23, 293.66];
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = audioContext.currentTime + index * 0.62;
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.58);
      oscillator.connect(gain).connect(destination);
      oscillator.start(start);
      oscillator.stop(start + 0.6);
      activeOscillators.push(oscillator);
    });
    activeOscillators.forEach((oscillator) => {
      oscillator.onended = () => {
        activeOscillators = activeOscillators.filter((item) => item !== oscillator);
      };
    });
    stopAudioTimer = window.setTimeout(stopAudio, notes.length * 620 + 800);
  });
}

const poemGrid = document.querySelector("#poem-grid");
const supplementalArticles = document.querySelector("#supplemental-articles");

if (supplementalArticles) {
  supplementalPoems.forEach((poem, index) => {
    const article = document.createElement("article");
    const header = document.createElement("header");
    const headerLabel = document.createElement("span");
    const attribution = document.createElement("span");
    const title = document.createElement("h2");
    const verse = document.createElement("div");
    const note = document.createElement("p");
    const noteLabel = document.createElement("strong");

    article.className = "article-card";
    article.id = poem.id;
    headerLabel.textContent = `${String(index + 23).padStart(2, "0")} / ${poem.categoryName}`;
    attribution.textContent = `${poem.author} · ${poem.dynasty}`;
    title.textContent = `《${poem.title}》`;
    verse.className = "article-verse";
    verse.textContent = poem.verse;
    noteLabel.textContent = "赏析：";
    note.append(noteLabel, document.createTextNode(poem.note));
    header.append(headerLabel, attribution);
    article.append(header, title, verse, note);
    supplementalArticles.append(article);
  });
}

if (poemGrid) {
  const poemTemplate = poemGrid.querySelector(".poem-card");
  supplementalPoems.forEach((poem, index) => {
    const card = poemTemplate.cloneNode(true);
    card.href = `poems.html#${poem.id}`;
    card.dataset.dynasty = poem.dynastyId;
    card.dataset.author = poem.authorId;
    card.dataset.category = poem.category;
    card.querySelector(".card-top span:first-child").textContent = `${poem.dynasty} · ${poem.categoryName}`;
    card.querySelector(".card-mark").textContent = String(index + 23);
    card.querySelector("h3").textContent = poem.title;
    card.querySelector(".poem-card p").textContent = poem.verse.split("\n")[0];
    card.querySelector(".card-bottom span:first-child").textContent = poem.author;
    poemGrid.append(card);
  });

  const poemCards = [...poemGrid.querySelectorAll(".poem-card")];
  const poemGridCopy = document.querySelector("#poem-grid-copy");
  const poemTrack = document.querySelector("#poem-track");
  const selectionResults = document.querySelector("#selection-results");
  const selectedPoems = document.querySelector("#selected-poems");
  document.querySelector("#carousel-caption").textContent = `精选诗作 · ${poemCards.length} 首`;
  const copiedCards = poemCards.map((card) => {
    const copy = card.cloneNode(true);
    copy.inert = true;
    copy.removeAttribute("href");
    return copy;
  });
  poemGridCopy.replaceChildren(...copiedCards);
  const dynastyButtons = [...document.querySelectorAll("[data-dynasty-filter]")];
  const authorButtons = [...document.querySelectorAll("[data-author-filter]")];
  const categoryButtons = [...document.querySelectorAll("[data-category-filter]")];
  const resultsTitle = document.querySelector("#poem-results-title");
  const emptyMessage = document.querySelector("#poem-empty");
  const authorNames = {
    meng: "孟浩然",
    "li-bai": "李白",
    wang: "王之涣",
    su: "苏轼",
    "li-qingzhao": "李清照",
    du: "杜甫",
    "zhang-jiuling": "张九龄",
    "cui-hao": "崔颢",
    "wang-wei": "王维",
    "xin-qiji": "辛弃疾",
    "ma-zhiyuan": "马致远",
    "zhang-yanghao": "张养浩",
    "tang-yin": "唐寅",
    "yu-qian": "于谦",
  };
  let selectedDynasty = "all";
  let selectedAuthor = "all";
  let selectedCategory = "all";

  const updatePressed = (buttons, activeButton) => {
    buttons.forEach((button) => {
      const active = button === activeButton;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  };

  const updatePoems = () => {
    const matches = poemCards.filter((card) => (selectedDynasty === "all" || card.dataset.dynasty === selectedDynasty)
        && (selectedAuthor === "all" || card.dataset.author === selectedAuthor)
        && (selectedCategory === "all" || card.dataset.category === selectedCategory));
    selectedPoems.replaceChildren(...matches.map((card) => card.cloneNode(true)));
    selectionResults.hidden = false;
    emptyMessage.hidden = matches.length > 0;
    const authorLabel = selectedAuthor === "all" ? "" : `${authorNames[selectedAuthor]} · `;
    const categoryLabel = selectedCategory === "all" ? "" : `${categoryButtons.find((button) => button.dataset.categoryFilter === selectedCategory).textContent} · `;
    const dynastyLabel = selectedDynasty === "all" ? "" : `${dynastyButtons.find((button) => button.dataset.dynastyFilter === selectedDynasty).textContent} · `;
    resultsTitle.textContent = `${dynastyLabel}${authorLabel}${categoryLabel}收录诗作 · ${matches.length} 首`;
  };

  dynastyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedDynasty = button.dataset.dynastyFilter;
      selectedAuthor = "all";
      updatePressed(dynastyButtons, button);
      authorButtons.forEach((authorButton) => {
        const dynasty = authorButton.dataset.poetDynasty;
        authorButton.hidden = dynasty !== undefined && selectedDynasty !== "all" && dynasty !== selectedDynasty;
      });
      const allAuthorsButton = authorButtons.find((authorButton) => authorButton.dataset.authorFilter === "all");
      updatePressed(authorButtons, allAuthorsButton);
      updatePoems();
    });
  });

  authorButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedAuthor = button.dataset.authorFilter;
      updatePressed(authorButtons, button);
      updatePoems();
    });
  });

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedCategory = button.dataset.categoryFilter;
      updatePressed(categoryButtons, button);
      updatePoems();
    });
  });

}

const articleList = document.querySelector("#article-list");
const searchForm = document.querySelector("#poem-search-form");
if (articleList && searchForm) {
  const searchInput = document.querySelector("#poem-search-input");
  const searchResults = document.querySelector("#poem-search-results");
  const searchCount = document.querySelector("#poem-search-count");
  const searchEmpty = document.querySelector("#poem-search-empty");
  const articles = [...articleList.querySelectorAll(".article-card")];
  const articleById = new Map(articles.map((article) => [article.id, article]));

  const getPoemDetails = (article) => {
    const attribution = article.querySelector("header span:last-child")?.textContent.trim() || "";
    const [author = "", dynasty = ""] = attribution.split("·").map((part) => part.trim());
    const verse = article.querySelector(".article-verse")?.innerText.trim() || "";
    const note = [...article.querySelectorAll("p")].map((paragraph) => paragraph.innerText.trim()).join(" ");
    const title = article.querySelector("h2")?.textContent.replace(/[《》]/g, "").trim() || "未命名诗作";
    return { article, id: article.id, title, author, dynasty, verse, note };
  };

  const poems = articles.map(getPoemDetails);
  const normalize = (value) => value.toLocaleLowerCase("zh-CN").replace(/[\s《》·，。！？、]/g, "");

  const addAnalysis = (article) => {
    article.querySelectorAll(".generated-analysis").forEach((section) => section.remove());
    const analysis = poemAnalysis[article.id];
    if (!analysis) return;

    const verseElement = article.querySelector(".article-verse");
    const verseBlocks = [];
    let currentLine = "";
    [...(verseElement?.childNodes || [])].forEach((node) => {
      if (node.nodeName === "BR") {
        verseBlocks.push(currentLine.trim());
        currentLine = "";
        return;
      }
      currentLine += node.textContent;
    });
    verseBlocks.push(...currentLine.split(/\n+/).map((line) => line.trim()).filter(Boolean));
    const verseLines = verseBlocks.flatMap((line) => line.split(/(?<=[，。！？；])/u).map((part) => part.trim()).filter(Boolean));
    const translations = analysis.translations || [];
    const rowCount = Math.min(verseLines.length, translations.length);
    const translationBlock = document.createElement("section");
    const translationHeading = document.createElement("h3");
    const translationList = document.createElement("div");
    translationBlock.className = "analysis-block generated-analysis";
    translationList.className = "translation-list";
    translationHeading.textContent = "逐句白话";
    translationBlock.append(translationHeading, translationList);

    let verseIndex = 0;
    let translationIndex = 0;
    Array.from({ length: rowCount }, (_, index) => index).forEach((index) => {
      const sourceGroupSize = Math.floor(verseLines.length / rowCount) + (index < verseLines.length % rowCount ? 1 : 0);
      const translationGroupSize = Math.floor(translations.length / rowCount) + (index < translations.length % rowCount ? 1 : 0);
      const original = verseLines.slice(verseIndex, verseIndex + sourceGroupSize).join("");
      const translation = translations.slice(translationIndex, translationIndex + translationGroupSize).join(" ");
      const row = document.createElement("div");
      const source = document.createElement("p");
      const modern = document.createElement("p");
      row.className = "translation-row";
      source.className = "translation-original";
      modern.className = "translation-modern";
      source.textContent = original;
      modern.textContent = translation;
      row.append(source, modern);
      translationList.append(row);
      verseIndex += sourceGroupSize;
      translationIndex += translationGroupSize;
    });
    article.append(translationBlock);

    const reflection = document.createElement("section");
    const reflectionHeading = document.createElement("h3");
    const reflectionCopy = document.createElement("p");
    reflection.className = "analysis-block generated-analysis";
    reflectionHeading.textContent = "情感与意象";
    reflectionCopy.className = "reflection-copy";
    reflectionCopy.textContent = `${analysis.emotion} 关键意象：${analysis.imagery}`;
    reflection.append(reflectionHeading, reflectionCopy);
    article.append(reflection);

    if (analysis.prompt) {
      const prompt = document.createElement("p");
      prompt.className = "article-prompt generated-analysis";
      prompt.textContent = `读后想一想：${analysis.prompt}`;
      article.append(prompt);
    }
  };

  const selectPoem = (poem, shouldScroll = false, updateHash = true) => {
    articles.forEach((article) => article.classList.toggle("is-current", article === poem.article));
    addAnalysis(poem.article);
    searchResults.querySelectorAll(".search-result").forEach((button) => {
      button.setAttribute("aria-current", String(button.dataset.poemId === poem.id));
    });
    if (updateHash) history.replaceState(null, "", `#${poem.id}`);
    if (shouldScroll) poem.article.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderSearchResults = () => {
    const query = normalize(searchInput.value);
    const matches = query
      ? poems.filter((poem) => normalize(`${poem.title}${poem.author}${poem.dynasty}${poem.verse}${poem.note}`).includes(query))
      : poems.slice(0, 8);
    const displayed = matches.slice(0, 12);
    searchResults.replaceChildren();
    displayed.forEach((poem) => {
      const item = document.createElement("div");
      const button = document.createElement("button");
      const title = document.createElement("span");
      const meta = document.createElement("span");
      const snippet = document.createElement("span");
      item.setAttribute("role", "listitem");
      button.className = "search-result";
      button.type = "button";
      button.dataset.poemId = poem.id;
      button.setAttribute("aria-current", String(poem.article.classList.contains("is-current")));
      title.className = "search-result-title";
      title.textContent = `《${poem.title}》`;
      meta.className = "search-result-meta";
      meta.textContent = `${poem.author} · ${poem.dynasty}`;
      snippet.className = "search-result-snippet";
      snippet.textContent = poem.verse.replace(/\s+/g, " ").slice(0, 54);
      button.append(title, meta, snippet);
      button.addEventListener("click", () => selectPoem(poem, true));
      item.append(button);
      searchResults.append(item);
    });
    searchCount.textContent = query
      ? `找到 ${matches.length} 首${matches.length > 12 ? "，显示前 12 首" : ""}`
      : `共收录 ${poems.length} 首诗 · 为你推荐 ${displayed.length} 首`;
    searchEmpty.hidden = matches.length > 0;
  };

  searchInput.addEventListener("input", renderSearchResults);
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const firstResult = searchResults.querySelector(".search-result");
    firstResult?.click();
  });

  window.addEventListener("hashchange", () => {
    const article = articleById.get(decodeURIComponent(window.location.hash.slice(1)));
    if (article) selectPoem(getPoemDetails(article), false, false);
  });

  const initialId = decodeURIComponent(window.location.hash.slice(1));
  const initialPoem = articleById.get(initialId) || articleById.get("spring-dawn");
  selectPoem(getPoemDetails(initialPoem), false, false);
  renderSearchResults();
}

const poemForm = document.querySelector("#poem-form");
if (poemForm) {
  const poemInput = poemForm.querySelector('[name="poem"]');
  const poemOptions = document.querySelector("#poem-options");
  const noteBox = document.querySelector("#poem-box");
  const noteList = document.querySelector("#poem-box-list");
  const noteCount = document.querySelector("#poem-box-count");
  const noteSearch = document.querySelector("#note-search");
  const noteSort = document.querySelector("#note-sort");
  const clearNotesButton = document.querySelector("#clear-notes");
  const boxEmpty = document.querySelector("#box-empty");
  const boxNoResults = document.querySelector("#box-no-results");
  const dialog = document.querySelector("#poem-dialog");
  const dialogClose = document.querySelector("#dialog-close");
  const dialogDone = document.querySelector("#dialog-done");
  const deleteCurrentNoteButton = document.querySelector("#delete-current-note");
  const noteStorageKey = "shijian-notes";
  let notes = [];
  let currentNoteId = null;

  if (poemOptions && typeof supplementalPoems !== "undefined") {
    supplementalPoems.forEach((poem) => {
      const option = document.createElement("option");
      option.value = `《${poem.title}》`;
      poemOptions.append(option);
    });
  }

  const readNotes = () => {
    try {
      const storedNotes = JSON.parse(localStorage.getItem(noteStorageKey) || "[]");
      return Array.isArray(storedNotes)
        ? storedNotes.filter((note) => note && typeof note.note === "string").map((note, index) => {
          const parsedDate = Date.parse(note.createdAt || note.date || "");
          const createdAt = note.createdAt || (Number.isNaN(parsedDate) ? new Date(0).toISOString() : new Date(parsedDate).toISOString());
          return { ...note, id: note.id || `legacy-${index}-${parsedDate}`, createdAt };
        })
        : [];
    } catch {
      return [];
    }
  };

  const openNote = (note) => {
    currentNoteId = note.id;
    document.querySelector("#dialog-meta").textContent = `${note.date || "日期未记录"} · ${note.poem}`;
    document.querySelector("#dialog-title").textContent = note.poem;
    document.querySelector("#dialog-author").textContent = `写给自己的人：${note.name || "无名读者"}`;
    document.querySelector("#dialog-note").textContent = note.note;
    dialog.showModal();
  };

  const renderNotes = () => {
    const query = noteSearch.value.trim().toLocaleLowerCase("zh-CN");
    const sortedNotes = [...notes].sort((first, second) => {
      const difference = new Date(second.createdAt || second.date).getTime() - new Date(first.createdAt || first.date).getTime();
      return noteSort.value === "newest" ? difference : -difference;
    });
    const visibleNotes = sortedNotes.filter((note) => `${note.name} ${note.poem} ${note.note}`.toLocaleLowerCase("zh-CN").includes(query));
    noteCount.textContent = String(notes.length);
    clearNotesButton.disabled = notes.length === 0;
    noteList.replaceChildren();

    visibleNotes.forEach((note) => {
      const card = document.createElement("article");
      const content = document.createElement("div");
      const title = document.createElement("h3");
      const meta = document.createElement("p");
      const excerpt = document.createElement("p");
      const actions = document.createElement("div");
      const viewButton = document.createElement("button");
      const deleteButton = document.createElement("button");
      card.className = "note-card";
      card.setAttribute("role", "listitem");
      content.className = "note-card-content";
      title.textContent = note.poem;
      meta.className = "note-card-meta";
      meta.textContent = `${note.name} · ${note.date || "日期未记录"}`;
      excerpt.className = "note-card-excerpt";
      excerpt.textContent = note.note;
      actions.className = "note-card-actions";
      viewButton.className = "note-action-button";
      viewButton.type = "button";
      viewButton.textContent = "查看";
      viewButton.addEventListener("click", () => openNote(note));
      deleteButton.className = "note-action-button note-delete-button";
      deleteButton.type = "button";
      deleteButton.textContent = "删除";
      deleteButton.addEventListener("click", () => deleteNote(note.id));
      content.append(title, meta, excerpt);
      actions.append(viewButton, deleteButton);
      card.append(content, actions);
      noteList.append(card);
    });

    boxEmpty.hidden = notes.length > 0;
    boxNoResults.hidden = notes.length === 0 || visibleNotes.length > 0;
  };

  const saveNotes = () => {
    try {
      localStorage.setItem(noteStorageKey, JSON.stringify(notes));
      renderNotes();
      return true;
    } catch {
      document.querySelector("#form-message").textContent = "浏览器暂时无法保存诗笺，请检查本机存储空间或隐私设置。";
      return false;
    }
  };

  function deleteNote(noteId) {
    notes = notes.filter((note) => note.id !== noteId);
    saveNotes();
    if (currentNoteId === noteId && dialog.open) dialog.close();
  }

  noteList.setAttribute("role", "list");
  notes = readNotes();
  renderNotes();
  noteSearch.addEventListener("input", renderNotes);
  noteSort.addEventListener("change", renderNotes);
  clearNotesButton.addEventListener("click", () => {
    if (notes.length === 0 || !window.confirm("确定清空诗笺箱中的所有内容吗？此操作无法撤销。")) return;
    notes = [];
    saveNotes();
  });
  dialogClose.addEventListener("click", () => dialog.close());
  dialogDone.addEventListener("click", () => dialog.close());
  deleteCurrentNoteButton.addEventListener("click", () => {
    if (currentNoteId) deleteNote(currentNoteId);
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === noteStorageKey) {
      notes = readNotes();
      renderNotes();
    }
  });

  poemForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(poemForm);
    const name = String(formData.get("name")).trim();
    const poem = String(formData.get("poem")).trim();
    const note = String(formData.get("note")).trim();
    const message = document.querySelector("#form-message");
    const now = new Date();
    const entry = {
      id: globalThis.crypto?.randomUUID?.() || `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      poem,
      note,
      date: now.toLocaleDateString("zh-CN"),
      createdAt: now.toISOString(),
    };
    notes.unshift(entry);
    if (!saveNotes()) {
      notes.shift();
      return;
    }
    message.textContent = `已收进诗笺箱，${name}。这页诗笺保存在当前浏览器中。`;
    poemForm.reset();
    noteBox.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}
