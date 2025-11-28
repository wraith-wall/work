const userId = "684aec5f0391229f4af642ba"; // Replace with dynamic user ID later

async function fetchRatings() {
  try {
    console.log("Fetching ratings for:", userId);
    const response = await fetch(`http://localhost:3000/ratings/${userId}`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const ratings = await response.json();
    console.log("Ratings fetched:", ratings);

    const entriesDiv = document.querySelector(".entries");
    entriesDiv.innerHTML = ratings
      .map((rating) => {
        // Determine class based on status or rating
        let entryClass;
        if (rating.unrated) {
          entryClass = "entry--unrated";
        } else if (rating.planned) {
          entryClass = "entry--planned";
        } else if (rating.rating >= 70) {
          entryClass = "entry--rated-high";
        } else if (rating.rating >= 40) {
          entryClass = "entry--rated-medium";
        } else {
          entryClass = "entry--rated-low";
        }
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
        return `
      <article class="entry ${entryClass}" data-media-type="${mediaTypeKey}">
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
        <div class="entry__content" data-rating="${rating.rating || 0}">
          <div class="entry__details">
            <span class="entry__type">${rating.mediaType}: </span>
            <span class="entry__title">${rating.mediaTitle}</span>
            ${
              rating.unrated
                ? '<span class="entry__status"> - Unrated</span>'
                : rating.planned
                ? '<span class="entry__status"> - Planned</span>'
                : `<span class="entry__rating">${rating.rating}/100</span>`
            }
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
    const topRated = {
      films: { title: "None Yet", rating: -1 },
      "tv-shows": { title: "None Yet", rating: -1 },
      videogames: { title: "None Yet", rating: -1 },
      books: { title: "None Yet", rating: -1 },
      sports: { title: "None Yet", rating: -1 },
      albums: { title: "None Yet", rating: -1 },
      podcasts: { title: "None Yet", rating: -1 },
    };

    ratings.forEach((rating) => {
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

        // Update top-rated item if rating is higher (exclude unrated/planned)
        if (
          !rating.unrated &&
          !rating.planned &&
          rating.rating > topRated[key].rating
        ) {
          topRated[key] = { title: rating.mediaTitle, rating: rating.rating };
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
      }
    });

    // Update top-rated items in right sidebar
    Object.keys(topRated).forEach((category) => {
      const titleSpan = document.querySelector(
        `.top-rated-nav__button[data-media-type="${category}"] .top-rated-nav__title`
      );
      if (titleSpan) {
        titleSpan.textContent =
          topRated[category].rating >= 0
            ? `${topRated[category].title} ${topRated[category].rating}/100`
            : topRated[category].title;
      }
    });

    // Update rated items count
    const ratedCountSpan = document.querySelector(
      ".user-profile__rated-number"
    );
    if (ratedCountSpan) {
      ratedCountSpan.textContent = ratings.length;
    } else {
      console.warn("Rated count span not found.");
    }
  } catch (error) {
    console.error("Fetch ratings error:", error);
    alert("Failed to fetch ratings. Please try again.");
  }
}

// Handle delete button clicks
document.querySelector(".entries").addEventListener("click", async (e) => {
  if (e.target.closest(".entry__action-button[data-id]")) {
    const deleteButton = e.target.closest(".entry__action-button[data-id]");
    const ratingId = deleteButton.dataset.id;

    if (confirm("Are you sure you want to delete this rating?")) {
      try {
        const response = await fetch(
          `http://localhost:3000/ratings/${ratingId}`,
          {
            method: "DELETE",
          }
        );
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        fetchRatings(); // Refresh entries and count
      } catch (error) {
        console.error("Delete rating error:", error);
        alert("Failed to delete rating. Please try again.");
      }
    }
  }
});

// Form submission handler
document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".controls-form");
  if (!form) {
    console.error("Form with class 'controls-form' not found.");
    return;
  }

  // Disable rating input when unrated or planned is checked

  const unratedCheckbox = document.getElementById("unrated");
  const plannedCheckbox = document.getElementById("planned");
  const ratingInput = document.getElementById("media-rating");

  if (!unratedCheckbox || !plannedCheckbox || !ratingInput) {
    console.error("Checkbox or rating input not found.");
    return;
  }

  unratedCheckbox.addEventListener("change", () => {
    if (unratedCheckbox.checked) {
      plannedCheckbox.checked = false; // Ensure mutual exclusivity
      ratingInput.disabled = true;
      ratingInput.value = "";
    } else if (!plannedCheckbox.checked) {
      ratingInput.disabled = false;
    }
  });

  plannedCheckbox.addEventListener("change", () => {
    if (plannedCheckbox.checked) {
      unratedCheckbox.checked = false; // Ensure mutual exclusivity
      ratingInput.disabled = true;
      ratingInput.value = "";
    } else if (!unratedCheckbox.checked) {
      ratingInput.disabled = false;
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    console.log("Form submitted");
    const mediaTitleInput = document.getElementById("media-title");
    const mediaTypeInput = document.getElementById("media-category"); // Correct ID
    const unrated = unratedCheckbox.checked;
    const planned = plannedCheckbox.checked;

    if (!mediaTitleInput || !mediaTypeInput) {
      console.error("Form inputs not found:", {
        mediaTitleInput,
        mediaTypeInput,
      });
      alert("Form elements are missing. Please check the HTML.");
      return;
    }

    const mediaTitle = mediaTitleInput.value.trim();
    const mediaType = mediaTypeInput.value;
    const rating = ratingInput.value.trim();
    console.log("Raw form data:", {
      mediaTitle,
      mediaType,
      rating,
      unrated,
      planned,
    });

    if (!mediaTitle || !mediaType || mediaType === "") {
      console.log("Validation failed: missing fields");
      alert("Please fill title and category fields.");
      return;
    }

    if (unrated && planned) {
      console.log("Validation failed: cannot be both unrated and planned");
      alert("An entry cannot be both unrated and planned.");
      return;
    }

    if (unrated || planned) {
      if (rating !== "") {
        console.log(
          "Validation failed: unrated/planned entries cannot have a rating"
        );
        alert("Unrated or planned entries cannot have a rating.");
        return;
      }
    } else {
      const numRating = Number(rating);
      if (isNaN(numRating) || numRating < 0 || numRating > 100) {
        console.log("Invalid rating:", rating);
        alert("Rating must be a number between 0 and 100.");
        return;
      }
    }

    const mappedMediaType =
      mediaType === "films"
        ? "Film"
        : mediaType === "tv-shows"
        ? "TV Show"
        : mediaType === "videogames"
        ? "Videogame"
        : mediaType === "books"
        ? "Book"
        : mediaType === "sports"
        ? "Sports Broadcast"
        : mediaType === "albums"
        ? "Musical Album"
        : mediaType === "podcasts"
        ? "Podcast"
        : null;
    console.log("Mapped Media Type:", mappedMediaType);

    if (!mappedMediaType) {
      console.log("Invalid media type:", mediaType);
      alert("Invalid category selected.");
      return;
    }

    console.log("Submitting:", {
      userId,
      mediaTitle,
      mediaType: mappedMediaType,
      rating,
      unrated,
      planned,
    });

    try {
      const response = await fetch("http://localhost:3000/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          mediaTitle,
          mediaType: mappedMediaType,
          rating: unrated || planned ? null : Number(rating),
          unrated,
          planned,
        }),
      });
      const result = await response.json();
      console.log("Server response:", result);
      if (!response.ok) throw new Error(result.error || "Failed to add rating");

      // Clear form inputs
      mediaTitleInput.value = "";
      mediaTypeInput.value = "";
      ratingInput.value = "";
      unratedCheckbox.checked = false;
      plannedCheckbox.checked = false;
      ratingInput.disabled = false;

      await fetchRatings();
      console.log("Ratings refreshed after submission");
    } catch (error) {
      console.error("Post rating error:", error);
      alert(`Error: ${error.message}`);
    }
  });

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
      const title = entry
        .querySelector(".entry__title")
        .textContent.toLowerCase();
      const isCategoryMatch =
        !activeCategory || entry.dataset.mediaType === activeCategory;
      const isVisible =
        (query === "" || title.includes(query)) && isCategoryMatch;
      entry.style.display = isVisible ? "flex" : "none";
    });
  });

  // Category filter functionality
  const categoryNav = document.querySelector(".category-nav");
  if (!categoryNav) {
    console.error("Category nav with class 'category-nav' not found.");
    return;
  }

  let activeCategory = null; // Track active category

  categoryNav.addEventListener("click", (e) => {
    const button = e.target.closest(".category-nav__button");
    if (!button) return;

    const category = button.dataset.category;
    console.log("Category filter clicked:", category);

    // Toggle active category
    if (activeCategory === category) {
      activeCategory = null; // Clear filter to show all
    } else {
      activeCategory = category;
    }

    // Update button styles (optional, for visual feedback)
    document.querySelectorAll(".category-nav__button").forEach((btn) => {
      btn.classList.remove("active");
      if (activeCategory && btn.dataset.category === activeCategory) {
        btn.classList.add("active");
      }
    });

    // Filter entries
    const entries = document.querySelectorAll(".entry");
    entries.forEach((entry) => {
      const entryMediaType = entry.dataset.mediaType;
      const isVisible = !activeCategory || entryMediaType === activeCategory;
      entry.style.display = isVisible ? "flex" : "none";
    });

    // Reapply search filter if search input is not empty
    const searchQuery = searchInput.value.trim().toLowerCase();
    if (searchQuery) {
      entries.forEach((entry) => {
        const title = entry
          .querySelector(".entry__title")
          .textContent.toLowerCase();
        const isCategoryMatch =
          !activeCategory || entry.dataset.mediaType === activeCategory;
        entry.style.display =
          isCategoryMatch && title.includes(searchQuery) ? "flex" : "none";
      });
    }
  });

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

    // Show all entries, respecting search filter
    const entries = document.querySelectorAll(".entry");
    const searchQuery = searchInput.value.trim().toLowerCase();
    entries.forEach((entry) => {
      const title = entry
        .querySelector(".entry__title")
        .textContent.toLowerCase();
      const isVisible = searchQuery === "" || title.includes(searchQuery);
      entry.style.display = isVisible ? "flex" : "none";
    });
  });
});

fetchRatings();
