const userId = "684aec5f0391229f4af642ba"; // Replace with dynamic user ID later

async function fetchRatings() {
  try {
    console.log("Fetching planned ratings for:", userId);
    const response = await fetch(`http://localhost:3000/ratings/${userId}`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const ratings = await response.json();
    // Filter for planned entries only
    const plannedRatings = ratings.filter((rating) => rating.planned);
    console.log("Planned ratings fetched:", plannedRatings);

    const entriesDiv = document.querySelector(".entries");
    if (!entriesDiv) {
      console.error("Entries div not found.");
      return;
    }
    entriesDiv.innerHTML = plannedRatings
      .map((rating) => {
        // Map mediaType to data-category format
        const mediaTypeKey =
          rating.mediaType === "Film"
            ? "films"
            : rating.mediaType === "TV Show"
            ? "tv-shows"
            : rating.mediaType === "Videogame"
            ? "videogames"
            : rating.mediaType === "Book"
            ? "books"
            : rating.mediaType === "Sports Broadcast"
            ? "sports"
            : rating.mediaType === "Musical Album"
            ? "albums"
            : rating.mediaType === "Podcast"
            ? "podcasts"
            : "";
        if (!mediaTypeKey) {
          console.warn("Invalid mediaType for rating:", rating);
        }
        return `
      <article class="entry entry--planned" data-media-type="${mediaTypeKey}">
        <div class="entry__actions">
          <button class="entry__action-button" aria-label="Edit entry">
            <img src="assets/pencil-icon.svg" alt="Edit" class="entry__action-icon" />
          </button>
          <button class="entry__action-button" aria-label="Delete entry" data-id="${
            rating._id
          }">
            <img src="assets/close-square-line-icon.svg" alt="Delete" class="entry__action-icon" />
          </button>
        </div>
        <div class="entry__content" data-rating="0">
          <div class="entry__details">
            <span class="entry__type">${rating.mediaType}: </span>
            <span class="entry__title">${rating.mediaTitle}</span>
            <span class="entry__status"> - Planned</span>
          </div>
          <time class="entry__date" datetime="${
            new Date(rating.dateAdded).toISOString().split("T")[0]
          }">
            Added on: ${new Date(rating.dateAdded).toISOString().split("T")[0]}
          </time>
        </div>
      </article>
    `;
      })
      .reverse()
      .join("");

    // Update category counts
    const categoryCounts = {
      films: 0,
      "tv-shows": 0,
      videogames: 0,
      books: 0,
      sports: 0,
      albums: 0,
      podcasts: 0,
    };
    // Track oldest entry per category
    const oldestEntries = {
      films: { title: "None Yet", date: null },
      "tv-shows": { title: "None Yet", date: null },
      videogames: { title: "None Yet", date: null },
      books: { title: "None Yet", date: null },
      sports: { title: "None Yet", date: null },
      albums: { title: "None Yet", date: null },
      podcasts: { title: "None Yet", date: null },
    };
    plannedRatings.forEach((rating) => {
      const key =
        rating.mediaType === "Film"
          ? "films"
          : rating.mediaType === "TV Show"
          ? "tv-shows"
          : rating.mediaType === "Videogame"
          ? "videogames"
          : rating.mediaType === "Book"
          ? "books"
          : rating.mediaType === "Sports Broadcast"
          ? "sports"
          : rating.mediaType === "Musical Album"
          ? "albums"
          : rating.mediaType === "Podcast"
          ? "podcasts"
          : "";
      if (categoryCounts[key] !== undefined) {
        categoryCounts[key]++;
        // Update oldest entry
        const dateAdded = new Date(rating.dateAdded);
        if (
          !oldestEntries[key].date ||
          dateAdded < new Date(oldestEntries[key].date)
        ) {
          oldestEntries[key] = {
            title: rating.mediaTitle,
            date: dateAdded.toISOString().split("T")[0],
          };
        }
      }
    });

    // Update category counts in left sidebar
    Object.keys(categoryCounts).forEach((category) => {
      const countSpan = document.querySelector(
        `.category-nav__button[data-category="${category}"] .category-nav__count`
      );
      if (countSpan) {
        countSpan.textContent = categoryCounts[category];
      } else {
        console.warn(`Count span for category ${category} not found.`);
      }
    });

    // Update oldest entries in right sidebar
    const oldestNavList = document.querySelector(".oldest-added-nav__list");
    if (oldestNavList) {
      oldestNavList.innerHTML = Object.entries(oldestEntries)
        .map(([category, { title, date }]) => {
          const mediaType =
            category === "films"
              ? "Film"
              : category === "tv-shows"
              ? "TV Show"
              : category === "videogames"
              ? "Videogame"
              : category === "books"
              ? "Book"
              : category === "sports"
              ? "Sports Broadcast"
              : category === "albums"
              ? "Musical Album"
              : category === "podcasts"
              ? "Podcast"
              : "";
          return `
          <li class="oldest-added-nav__item">
            <button class="oldest-added-nav__button">
              <div class="oldest-added-nav__details">
                <span class="oldest-added-nav__type">${mediaType}: </span>
                <span class="oldest-added-nav__title">${title}</span>
              </div>
              <time class="oldest-added-nav__date" datetime="${date || ""}">
                Added on: ${date || "None"}
              </time>
            </button>
          </li>
        `;
        })
        .join("");
    } else {
      console.warn("Oldest added nav list not found.");
    }

    // Update planned items count
    const ratedCountSpan = document.querySelector(
      ".user-profile__rated-number"
    );
    if (ratedCountSpan) {
      ratedCountSpan.textContent = plannedRatings.length;
    } else {
      console.warn("Planned count span not found.");
    }
  } catch (error) {
    console.error("Fetch planned ratings error:", error);
    alert("Failed to fetch planned ratings. Please try again.");
  }
}

// Handle delete button clicks
document.querySelector(".entries").addEventListener("click", async (e) => {
  if (e.target.closest(".entry__action-button[data-id]")) {
    const deleteButton = e.target.closest(".entry__action-button[data-id]");
    const ratingId = deleteButton.dataset.id;

    if (confirm("Are you sure you want to delete this planned item?")) {
      try {
        const response = await fetch(
          `http://localhost:3000/ratings/${ratingId}`,
          {
            method: "DELETE",
          }
        );
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        fetchRatings();
      } catch (error) {
        console.error("Delete planned rating error:", error);
        alert("Failed to delete planned item. Please try again.");
      }
    }
  }
});

// Search, category filter, and reset handlers
document.addEventListener("DOMContentLoaded", () => {
  // Search functionality
  const searchInput = document.getElementById("search-title");
  if (!searchInput) {
    console.error("Search input with id 'search-title' not found.");
    return;
  }
  searchInput.addEventListener("input", (e) => {
    const query = e.target.value.trim().toLowerCase();
    console.log("Search query:", query);
    const entries = document.querySelectorAll(".entry");
    entries.forEach((entry) => {
      const title =
        entry.querySelector(".entry__title")?.textContent.toLowerCase() || "";
      const isCategoryMatch =
        !activeCategory || entry.dataset.mediaType === activeCategory;
      const isVisible =
        (query === "" || title.includes(query)) && isCategoryMatch;
      entry.style.setProperty(
        "display",
        isVisible ? "flex" : "none",
        "important"
      );
      console.log(
        "Search - Entry:",
        title,
        "MediaType:",
        entry.dataset.mediaType,
        "ActiveCategory:",
        activeCategory,
        "Visible:",
        isVisible
      );
    });
  });

  // Category filter functionality
  let activeCategory = null; // Track active category
  const categoryNav = document.querySelector(".category-nav");
  if (!categoryNav) {
    console.error("Category nav with class 'category-nav' not found.");
    return;
  }

  console.log("Attaching click event listener to category-nav");
  categoryNav.addEventListener("click", (e) => {
    e.preventDefault(); // Prevent default button behavior
    console.log("Category nav click event triggered");
    const button = e.target.closest(".category-nav__button");
    if (!button) {
      console.log("No category-nav__button clicked, ignoring event");
      return;
    }

    const category = button.dataset.category;
    console.log("Category filter clicked:", category);

    // Toggle active category
    activeCategory = activeCategory === category ? null : category;
    console.log("Active category set to:", activeCategory);

    // Update button styles
    document.querySelectorAll(".category-nav__button").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.category === activeCategory);
    });

    // Filter entries by category
    const entries = document.querySelectorAll(".entry");
    console.log("Total entries found:", entries.length);
    entries.forEach((entry) => {
      const entryMediaType = entry.dataset.mediaType;
      if (!entryMediaType) {
        console.warn("Entry missing data-media-type:", entry);
      }
      const isVisible = !activeCategory || entryMediaType === activeCategory;
      entry.style.setProperty(
        "display",
        isVisible ? "flex" : "none",
        "important"
      );
      console.log(
        "Category filter - Entry:",
        entry.querySelector(".entry__title")?.textContent || "No title",
        "MediaType:",
        entryMediaType || "undefined",
        "ActiveCategory:",
        activeCategory,
        "Visible:",
        isVisible,
        "Display:",
        entry.style.display
      );
    });

    // Reapply search filter if search input is not empty
    const searchQuery = searchInput.value.trim().toLowerCase();
    if (searchQuery) {
      console.log("Reapplying search filter with query:", searchQuery);
      entries.forEach((entry) => {
        const title =
          entry.querySelector(".entry__title")?.textContent.toLowerCase() || "";
        const isCategoryMatch =
          !activeCategory || entry.dataset.mediaType === activeCategory;
        const isSearchMatch = title.includes(searchQuery);
        entry.style.setProperty(
          "display",
          isCategoryMatch && isSearchMatch ? "flex" : "none",
          "important"
        );
        console.log(
          "Search reapply - Entry:",
          title,
          "CategoryMatch:",
          isCategoryMatch,
          "SearchMatch:",
          isSearchMatch,
          "Display:",
          entry.style.display
        );
      });
    }
  });

  // Reset filter functionality
  const resetButton = document.querySelector(".user-profile__rated-count");
  if (!resetButton) {
    console.error(
      "Reset button with class 'user-profile__rated-count' not found."
    );
    return;
  }
  resetButton.addEventListener("click", () => {
    console.log("Reset filter clicked");
    activeCategory = null; // Clear category filter

    // Clear active styles from category buttons
    document.querySelectorAll(".category-nav__button").forEach((btn) => {
      btn.classList.remove("active");
    });

    // Show all planned entries, respecting search filter
    const entries = document.querySelectorAll(".entry");
    const searchQuery = searchInput.value.trim().toLowerCase();
    entries.forEach((entry) => {
      const title =
        entry.querySelector(".entry__title")?.textContent.toLowerCase() || "";
      const isVisible = searchQuery === "" || title.includes(searchQuery);
      entry.style.setProperty(
        "display",
        isVisible ? "flex" : "none",
        "important"
      );
      console.log(
        "Reset - Entry:",
        title,
        "SearchQuery:",
        searchQuery,
        "Visible:",
        isVisible
      );
    });
  });
});

fetchRatings();
