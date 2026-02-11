document.addEventListener("DOMContentLoaded", () => {
  const container = document.querySelector(".card-container");
  const prevBtn = document.querySelector(".card-nav.prev");
  const nextBtn = document.querySelector(".card-nav.next");
  const modal = document.getElementById("recipe-modal");
  const modalImage = document.getElementById("modal-image");
  const modalTitle = document.getElementById("modal-title");
  const modalDescription = document.getElementById("modal-description");
  const modalTags = document.getElementById("modal-tags");
  const modalIngredients = document.getElementById("modal-ingredients");
  const modalDirections = document.getElementById("modal-directions");
  const modalTips = document.getElementById("modal-tips");
  const modalNutrition = document.getElementById("modal-nutrition");
  const modalTimes = document.getElementById("modal-times");
  const modalNotes = document.getElementById("modal-notes");

  let recipes = [];
  let cards = [];
  let currentTopIndex = 0;
  let isAnimating = false;

  // Detect if device supports touch
  const isTouchDevice =
    "ontouchstart" in window || navigator.maxTouchPoints > 0;
  let lastTouchTime = 0;

  const colors = ["blue", "green", "magenta"];

  function createCard(recipe, index) {
    const card = document.createElement("article");
    card.className = `card ${colors[index % colors.length]}`;
    card.setAttribute("data-index", index);
    card.setAttribute("data-number", index + 1);
    card.setAttribute("role", "listitem");
    card.setAttribute("aria-label", recipe.name || "Recipe");

    // only show name + image + times on card
    const prepTime = recipe.prepTime || 0;
    const cookTime = recipe.cookTime || 0;
    const additionalTime = recipe.additionalTime || 0;
    const totalTime = prepTime + cookTime + additionalTime;
    const times = `Prep: ${formatTime(prepTime)} | Cook: ${formatTime(cookTime)} | Add'l: ${formatTime(additionalTime)} | Total: ${formatTime(totalTime)}`;
    card.innerHTML = `
      <img class="card-image" src="${recipe.image || ""}" alt="${escapeHtml(recipe.name)}" />
      <div class="card-title">${escapeHtml(recipe.name)}</div>
      <div class="card-times">${times}</div>
      <button class="card-corner prev-corner" aria-label="Previous">◀</button>
      <button class="card-corner next-corner" aria-label="Next">▶</button>
    `;

    // corner navigation
    const prevCorner = card.querySelector(".prev-corner");
    const nextCorner = card.querySelector(".next-corner");

    if (isTouchDevice) {
      // Touch devices: only use touch events
      prevCorner &&
        prevCorner.addEventListener(
          "touchstart",
          (e) => {
            e.stopPropagation();
            if (!isAnimating) {
              lastTouchTime = Date.now();
              goPrev();
            }
          },
          { passive: true },
        );

      nextCorner &&
        nextCorner.addEventListener(
          "touchstart",
          (e) => {
            e.stopPropagation();
            if (!isAnimating) {
              lastTouchTime = Date.now();
              goNext();
            }
          },
          { passive: true },
        );
    } else {
      // Non-touch devices: use click events
      prevCorner &&
        prevCorner.addEventListener("click", (e) => {
          e.stopPropagation();
          goPrev();
        });

      nextCorner &&
        nextCorner.addEventListener("click", (e) => {
          e.stopPropagation();
          goNext();
        });
    }

    // open modal on center click
    if (isTouchDevice) {
      card.addEventListener(
        "touchstart",
        (e) => {
          if (e.target.closest(".card-corner")) return;
          const idx = Number(card.getAttribute("data-index"));
          if (idx === currentTopIndex && !isAnimating) {
            lastTouchTime = Date.now();
            openModal(recipe);
          }
        },
        { passive: true },
      );
    } else {
      card.addEventListener("click", (e) => {
        if (e.target.closest(".card-corner")) return;
        const idx = Number(card.getAttribute("data-index"));
        if (idx === currentTopIndex) {
          openModal(recipe);
        }
      });
    }

    return card;
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function formatTime(minutes) {
    if (!minutes || minutes === 0) return "0m";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0 && mins > 0) {
      return `${hours}h ${mins}m`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${mins}m`;
    }
  }

  function setCardOrder() {
    const len = cards.length;
    cards.forEach((card, index) => {
      const offset = (index - currentTopIndex + len) % len;
      if (offset === 0) {
        card.style.zIndex = "3";
        card.style.opacity = "1";
        card.classList.remove("bottom-card");
      } else if (offset === 1) {
        card.style.zIndex = "2";
        card.style.opacity = "0.95";
        card.classList.remove("bottom-card");
      } else {
        card.style.zIndex = "1";
        card.style.opacity = "1";
        card.classList.add("bottom-card");
      }
    });
  }

  // render cards (insert before overlay so overlay remains on top)
  function renderCards(list) {
    // clear existing
    container.querySelectorAll(".card").forEach((n) => n.remove());
    cards = [];
    const overlay = container.querySelector(".card-overlay");
    list.forEach((r, i) => {
      const c = createCard(r, i);
      if (overlay) container.insertBefore(c, overlay);
      else container.appendChild(c);
      cards.push(c);
    });
    currentTopIndex = 0;
    setCardOrder();
  }

  function populateCourseFilter() {
    if (!courseFilter) return;
    courseFilter.innerHTML = "";
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Courses";
    courseFilter.appendChild(placeholder);

    const seen = new Set();
    recipes.forEach((r) => {
      const c = (r.course || "").trim();
      if (c) seen.add(c);
    });

    Array.from(seen)
      .sort()
      .forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        courseFilter.appendChild(opt);
      });

    courseFilter.value = "";
  }

  // file load fallback
  const loadBtn = document.getElementById("load-recipes");
  const fileInput = document.getElementById("recipes-file");
  const courseFilter = document.getElementById("course-filter");
  const recipeCountEl = document.getElementById("recipe-count");
  const statusEl = document.getElementById("status");
  function showStatus(msg, isError) {
    if (statusEl) {
      statusEl.textContent = msg;
      statusEl.style.color = isError ? "#ffdede" : "#fff";
    }
  }

  function updateRecipeCount() {
    if (recipeCountEl) {
      recipeCountEl.textContent = `Recipes: ${cards.length}`;
    }
  }

  // filter handler: show only recipes matching selected course
  if (courseFilter) {
    courseFilter.addEventListener("change", () => {
      const v = courseFilter.value;
      if (!v) {
        renderCards(recipes);
      } else {
        renderCards(recipes.filter((r) => (r.course || "") === v));
      }
      updateRecipeCount();
    });
  }

  // responsive hamburger menu (tablet and smaller)
  const courseHamburger = document.getElementById("course-hamburger");
  const courseMenu = document.getElementById("course-menu");

  function closeCourseMenu() {
    if (!courseMenu || !courseHamburger) return;
    courseMenu.setAttribute("aria-hidden", "true");
    courseHamburger.setAttribute("aria-expanded", "false");
  }

  function openCourseMenu() {
    if (!courseMenu || !courseHamburger) return;
    populateCourseMenu();
    courseMenu.setAttribute("aria-hidden", "false");
    courseHamburger.setAttribute("aria-expanded", "true");
  }

  function populateCourseMenu() {
    if (!courseMenu || !courseFilter) return;
    courseMenu.innerHTML = "";
    Array.from(courseFilter.options).forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "course-menu-item";
      btn.textContent = opt.textContent;
      btn.dataset.value = opt.value;
      btn.addEventListener("click", () => {
        // set the select value and fire change so existing handler runs
        courseFilter.value = opt.value;
        courseFilter.dispatchEvent(new Event("change"));
        closeCourseMenu();
      });
      courseMenu.appendChild(btn);
    });
  }

  if (courseHamburger) {
    courseHamburger.addEventListener("click", (e) => {
      e.stopPropagation();
      const hidden =
        courseMenu && courseMenu.getAttribute("aria-hidden") === "true";
      if (hidden) openCourseMenu();
      else closeCourseMenu();
    });

    // close on outside click
    document.addEventListener("click", (e) => {
      if (!courseMenu || courseMenu.getAttribute("aria-hidden") === "true")
        return;
      if (!e.target.closest || !e.target.closest(".top-right-controls")) {
        closeCourseMenu();
      }
    });

    // close on escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeCourseMenu();
    });

    // Responsive fallback: ensure hamburger is shown on small screens and select is hidden
    function updateCourseResponsive() {
      try {
        const small = window.innerWidth <= 800;
        if (small) {
          courseHamburger.style.display = "inline-flex";
          if (courseFilter) courseFilter.style.display = "none";
        } else {
          courseHamburger.style.display = "none";
          if (courseFilter) courseFilter.style.display = "inline-block";
          closeCourseMenu();
        }
      } catch (e) {
        /* ignore */
      }
    }

    // run once and on resize
    updateCourseResponsive();
    window.addEventListener("resize", updateCourseResponsive);
  }

  if (loadBtn && fileInput) {
    loadBtn.addEventListener("click", () => {
      console.debug("load-recipes clicked");
      // clear value so selecting the same file again still fires change
      try {
        fileInput.value = "";
      } catch (e) {
        /* ignore */
      }
      fileInput.click();
    });
    fileInput.addEventListener("change", (e) => {
      console.debug("recipes-file change", e);
      const f = e.target.files && e.target.files[0];
      if (!f) {
        console.debug("no file selected");
        return;
      }
      console.debug("file selected:", f.name);
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          recipes = data || [];
          populateCourseFilter();
          renderCards(recipes);
          updateRecipeCount();
          console.debug(`Loaded ${recipes.length} recipes`);
          showStatus(`Loaded ${recipes.length} recipes`, false);
        } catch (err) {
          console.error(err);
          showStatus("Invalid JSON file", true);
        }
      };
      reader.readAsText(f);
    });
  }

  // delete all recipes
  const deleteBtn = document.getElementById("delete-recipes");
  if (deleteBtn) {
    deleteBtn.addEventListener("click", () => {
      recipes = [];
      cards = [];
      currentTopIndex = 0;
      container.querySelectorAll(".card").forEach((n) => n.remove());
      populateCourseFilter();
      if (courseFilter) courseFilter.value = "";
      updateRecipeCount();
      showStatus("All recipes deleted", false);
      console.debug("Recipes cleared");
    });
  }

  function goNext() {
    if (isAnimating || cards.length <= 1) return;
    isAnimating = true;

    const currentCard = cards[currentTopIndex];
    const nextIndex = (currentTopIndex + 1) % cards.length;
    const nextCard = cards[nextIndex];

    nextCard.style.zIndex = "4";
    nextCard.classList.add("flip-in");
    currentCard.classList.add("flip-out");

    const cleanup = () => {
      currentCard.classList.remove("flip-out");
      nextCard.classList.remove("flip-in");
      currentTopIndex = nextIndex;
      setCardOrder();
      isAnimating = false;
    };

    // wait for animation end (360ms) + small buffer
    setTimeout(cleanup, 400);
  }

  function goPrev() {
    if (isAnimating || cards.length <= 1) return;
    isAnimating = true;

    const currentCard = cards[currentTopIndex];
    const prevIndex = (currentTopIndex - 1 + cards.length) % cards.length;
    const prevCard = cards[prevIndex];

    prevCard.style.zIndex = "4";
    prevCard.classList.add("flip-in");
    currentCard.classList.add("flip-out");

    const cleanup = () => {
      prevCard.classList.remove("flip-in");
      currentCard.classList.remove("flip-out");
      currentTopIndex = prevIndex;
      setCardOrder();
      isAnimating = false;
    };

    setTimeout(cleanup, 400);
  }

  function openModal(recipe) {
    modal.setAttribute("aria-hidden", "false");
    modalImage.src = recipe.image || "";
    modalTitle.textContent = recipe.name || "";
    modalDescription.textContent = recipe.description || "";

    // tags
    modalTags.innerHTML = "";
    (recipe.tags || []).slice(0, 8).forEach((t) => {
      const el = document.createElement("span");
      el.className = "tag";
      el.textContent = t;
      modalTags.appendChild(el);
    });

    // ingredients
    modalIngredients.innerHTML = "";
    (recipe.ingredients || []).forEach((i) => {
      const li = document.createElement("li");
      li.textContent = i;
      modalIngredients.appendChild(li);
    });

    // directions
    modalDirections.innerHTML = "";
    (recipe.directions || []).forEach((d) => {
      const li = document.createElement("li");
      li.textContent = d;
      modalDirections.appendChild(li);
    });

    // tips
    modalTips.innerHTML = "";
    (recipe.tipsAndTricks || []).forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      modalTips.appendChild(li);
    });

    // nutrition (actual nutritional values)
    modalNutrition.innerHTML = "";
    const nutritionInfo = [
      `Calories: ${recipe.calories || "-"}`,
      `Protein: ${recipe.protein || "-"}g`,
      `Carbs: ${recipe.carbs || "-"}g`,
      `Fat: ${recipe.fat || "-"}g`,
    ];
    modalNutrition.textContent = nutritionInfo.join(" • ");

    // times (prep, cook, additional, total)
    modalTimes.innerHTML = "";
    const prepTime = recipe.prepTime || 0;
    const cookTime = recipe.cookTime || 0;
    const additionalTime = recipe.additionalTime || 0;
    const totalTime = prepTime + cookTime + additionalTime;
    const timesInfo = [
      `Prep: ${formatTime(prepTime)}`,
      `Cook: ${formatTime(cookTime)}`,
      `Additional: ${formatTime(additionalTime)}`,
      `Total: ${formatTime(totalTime)}`,
    ];
    modalTimes.textContent = timesInfo.join(" • ");

    modalNotes.textContent = recipe.notes || "";

    // focus
    modal.querySelector(".modal-close").focus();
  }

  function closeModal() {
    modal.setAttribute("aria-hidden", "true");
  }

  // modal events
  if (isTouchDevice) {
    modal.addEventListener(
      "touchstart",
      (e) => {
        if (
          e.target.dataset.action === "close" ||
          e.target.classList.contains("modal-close")
        ) {
          if (!isAnimating) {
            lastTouchTime = Date.now();
            closeModal();
          }
        }
      },
      { passive: true },
    );
  } else {
    modal.addEventListener("click", (e) => {
      if (
        e.target.dataset.action === "close" ||
        e.target.classList.contains("modal-close")
      )
        closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
    if (e.code === "ArrowRight") goNext();
    if (e.code === "ArrowLeft") goPrev();
    if (e.code === "Space" || e.key === " " || e.key === "Enter") {
      // Space/Enter advances when focused on container
      if (
        document.activeElement === container ||
        document.activeElement === document.body
      ) {
        e.preventDefault();
        goNext();
      }
    }
  });

  // nav buttons
  if (isTouchDevice) {
    prevBtn &&
      prevBtn.addEventListener(
        "touchstart",
        (e) => {
          e.stopPropagation();
          if (!isAnimating) {
            lastTouchTime = Date.now();
            goPrev();
          }
        },
        { passive: true },
      );

    nextBtn &&
      nextBtn.addEventListener(
        "touchstart",
        (e) => {
          e.stopPropagation();
          if (!isAnimating) {
            lastTouchTime = Date.now();
            goNext();
          }
        },
        { passive: true },
      );
  } else {
    prevBtn &&
      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        goPrev();
      });

    nextBtn &&
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        goNext();
      });
  }

  // fetch bundled file first, otherwise try backup then prompt manual load
  fetch("my-recipes.json")
    .then((resp) => {
      if (!resp.ok) throw new Error("Network response not ok");
      return resp.json();
    })
    .then((data) => {
      recipes = data || [];
      populateCourseFilter();
      if (!recipes.length) {
        showStatus("No recipes in my-recipes.json", true);
        updateRecipeCount();
        return;
      }
      // ensure filter is reset
      if (courseFilter) courseFilter.value = "";
      renderCards(recipes);
      updateRecipeCount();
      showStatus(`Loaded ${recipes.length} recipes`);
    })
    .catch((err) => {
      console.warn("Failed to load my-recipes.json, trying backup...", err);
      // try a backup path if present
      fetch("Backup/my-recipes.json")
        .then((resp) => {
          if (!resp.ok) throw new Error("Backup response not ok");
          return resp.json();
        })
        .then((data) => {
          recipes = data || [];
          populateCourseFilter();
          if (!recipes.length) {
            showStatus("No recipes in my-recipes.json (backup)", true);
            updateRecipeCount();
            return;
          }
          if (courseFilter) courseFilter.value = "";
          renderCards(recipes);
          updateRecipeCount();
          showStatus(`Loaded ${recipes.length} recipes (backup)`);
        })
        .catch((err2) => {
          console.error("Failed to load recipes", err2);
          showStatus(
            "Failed to fetch my-recipes.json — click Load recipes to select a local file",
            true,
          );
        });
    });
});
