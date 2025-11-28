const userId = "684aec5f0391229f4af642ba"; // Replace with dynamic user ID later

async function fetchRatings(
  category = null,
  rankingType = null,
  dateStart = null,
  dateEnd = null,
  ratingMin = null,
  ratingMax = null
) {
  try {
    console.log("Fetching ratings for:", userId);
    const response = await fetch(`http://localhost:3000/ratings/${userId}`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const ratings = await response.json();
    console.log("Ratings fetched:", ratings);

    // Update rated items count (all entries: rated, unrated, planned)
    const ratedCountSpan = document.querySelector(
      ".user-profile__rated-number"
    );
    if (ratedCountSpan) {
      ratedCountSpan.textContent = ratings.length;
    } else {
      console.warn("Rated count span not found.");
    }

    const rankingList = document.querySelector(".ranking-list");
    const rankingMessage = document.querySelector(".ranking-message");
    if (!rankingList || !rankingMessage) {
      console.error("Ranking list or message not found.");
      return;
    }

    // Update rating distribution
    const highRangeLabel = document.querySelector("label[for='high-range']");
    const midRangeLabel = document.querySelector("label[for='mid-range']");
    const lowRangeLabel = document.querySelector("label[for='low-range']");
    const highRangeProgress = document.querySelector("#high-range");
    const midRangeProgress = document.querySelector("#mid-range");
    const lowRangeProgress = document.querySelector("#low-range");

    if (
      !highRangeLabel ||
      !midRangeLabel ||
      !lowRangeLabel ||
      !highRangeProgress ||
      !midRangeProgress ||
      !lowRangeProgress
    ) {
      console.error("Distribution elements not found.");
      return;
    }

    // Set progress bars' max attribute to 100 for percentage
    highRangeProgress.setAttribute("max", "100");
    midRangeProgress.setAttribute("max", "100");
    lowRangeProgress.setAttribute("max", "100");

    if (category) {
      // Filter for rated entries of the selected category (exclude unrated and planned)
      let rankedRatings = ratings.filter((rating) => {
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
        return !rating.unrated && !rating.planned && mediaTypeKey === category;
      });

      // Apply date range filter
      rankedRatings = rankedRatings.filter((rating) => {
        const dateAdded = new Date(rating.dateAdded).setHours(0, 0, 0, 0);
        const start = dateStart
          ? new Date(dateStart).setHours(0, 0, 0, 0)
          : null;
        const end = dateEnd
          ? new Date(dateEnd).setHours(23, 59, 59, 999)
          : null;

        if (start && end) {
          return dateAdded >= start && dateAdded <= end;
        } else if (start) {
          return dateAdded >= start;
        } else if (end) {
          return dateAdded <= end;
        }
        return true;
      });

      // Apply rating range filter
      rankedRatings = rankedRatings.filter((rating) => {
        const ratingValue = rating.rating;
        const min = ratingMin !== null ? Number(ratingMin) : null;
        const max = ratingMax !== null ? Number(ratingMax) : null;

        if (min !== null && max !== null) {
          return ratingValue >= min && ratingValue <= max;
        } else if (min !== null) {
          return ratingValue >= min;
        } else if (max !== null) {
          return ratingValue <= max;
        }
        return true;
      });

      // Calculate distribution counts and percentages
      const totalCount = rankedRatings.length;
      const highCount = rankedRatings.filter(
        (r) => r.rating >= 70 && r.rating <= 100
      ).length;
      const midCount = rankedRatings.filter(
        (r) => r.rating >= 40 && r.rating <= 69
      ).length;
      const lowCount = rankedRatings.filter(
        (r) => r.rating >= 0 && r.rating <= 39
      ).length;
      const highPercent =
        totalCount > 0 ? Math.round((highCount / totalCount) * 100) : 0;
      const midPercent =
        totalCount > 0 ? Math.round((midCount / totalCount) * 100) : 0;
      const lowPercent =
        totalCount > 0 ? Math.round((lowCount / totalCount) * 100) : 0;

      // Update distribution labels and progress bars
      const categoryDisplayName =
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
      highRangeLabel.textContent = `Rated 70-100: ${highCount} ${categoryDisplayName}${
        highCount !== 1 ? "s" : ""
      }`;
      midRangeLabel.textContent = `Rated 40-69: ${midCount} ${categoryDisplayName}${
        midCount !== 1 ? "s" : ""
      }`;
      lowRangeLabel.textContent = `Rated 0-39: ${lowCount} ${categoryDisplayName}${
        lowCount !== 1 ? "s" : ""
      }`;
      highRangeProgress.value = highPercent;
      midRangeProgress.value = midPercent;
      lowRangeProgress.value = lowPercent;

      // Sort based on ranking type (default: best-rated)
      if (rankingType === "worst-rated") {
        rankedRatings = rankedRatings.sort((a, b) => a.rating - b.rating);
      } else if (rankingType === "most-recent") {
        rankedRatings = rankedRatings.sort(
          (a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)
        );
      } else {
        rankedRatings = rankedRatings.sort((a, b) => b.rating - a.rating);
      }

      console.log(
        "Ranked ratings for category",
        category,
        "with ranking type",
        rankingType || "default (best-rated)",
        "date range",
        { dateStart, dateEnd },
        "rating range",
        { ratingMin, ratingMax },
        ":",
        rankedRatings
      );
      console.log("Distribution counts and percentages:", {
        highCount,
        midCount,
        lowCount,
        highPercent,
        midPercent,
        lowPercent,
      });

      // Show ranking-list and hide ranking-message
      rankingMessage.style.setProperty("display", "none", "important");
      rankingList.style.setProperty("display", "flex", "important");
      rankingList.innerHTML = rankedRatings
        .map((rating, index) => {
          return `
          <li class="ranking-list__item">
            <span class="ranking-list__position">${index + 1}.</span>
            <span class="ranking-list__title">${rating.mediaTitle}</span>
            <span class="ranking-list__score">${rating.rating}</span>
          </li>
        `;
        })
        .join("");
    } else {
      // No category selected, show generic labels
      highRangeLabel.textContent = "Rated 70-100";
      midRangeLabel.textContent = "Rated 40-69";
      lowRangeLabel.textContent = "Rated 0-39";
      highRangeProgress.value = 0;
      midRangeProgress.value = 0;
      lowRangeProgress.value = 0;
    }
  } catch (error) {
    console.error("Fetch ratings error:", error);
    alert("Failed to fetch rankings. Please try again.");
  }
}

// Filter and reset handlers
document.addEventListener("DOMContentLoaded", () => {
  const searchButton = document.querySelector(".filter-forms__button--search");
  const clearButton = document.querySelector(".filter-forms__button--clear");
  const categorySelect = document.getElementById("category-select");
  const rankingTypeSelect = document.getElementById("ranking-type");
  const tagsInput = document.getElementById("tags-select");
  const dateStartInput = document.getElementById("date-start");
  const dateEndInput = document.getElementById("date-end");
  const ratingMinInput = document.getElementById("rating-min");
  const ratingMaxInput = document.getElementById("rating-max");

  if (
    !searchButton ||
    !clearButton ||
    !categorySelect ||
    !rankingTypeSelect ||
    !tagsInput ||
    !dateStartInput ||
    !dateEndInput ||
    !ratingMinInput ||
    !ratingMaxInput
  ) {
    console.error("Filter form elements not found.");
    return;
  }

  // Validate rating inputs (0-100 only)
  ratingMinInput.addEventListener("input", () => {
    const min = ratingMinInput.value;
    if (min !== "") {
      const numMin = Number(min);
      if (isNaN(numMin) || numMin < 0 || numMin > 100) {
        ratingMinInput.value = "";
        alert("Minimum rating must be a number between 0 and 100.");
      }
    }
  });

  ratingMaxInput.addEventListener("input", () => {
    const max = ratingMaxInput.value;
    if (max !== "") {
      const numMax = Number(max);
      if (isNaN(numMax) || numMax < 0 || numMax > 100) {
        ratingMaxInput.value = "";
        alert("Maximum rating must be a number between 0 and 100.");
      }
    }
  });

  // Search button triggers ranking list with rating range validation
  searchButton.addEventListener("click", (e) => {
    e.preventDefault();
    const category = categorySelect.value;
    const rankingType = rankingTypeSelect.value || null;
    const dateStart = dateStartInput.value || null;
    const dateEnd = dateEndInput.value || null;
    let ratingMin = ratingMinInput.value || null;
    let ratingMax = ratingMaxInput.value || null;

    // Validate rating-min <= rating-max on search
    if (ratingMin !== null && ratingMax !== null) {
      const numMin = Number(ratingMin);
      const numMax = Number(ratingMax);
      if (numMin > numMax) {
        alert("Minimum rating must be less than or equal to maximum rating.");
        return;
      }
    }

    console.log("Search clicked with filters:", {
      category,
      rankingType,
      dateStart,
      dateEnd,
      ratingMin,
      ratingMax,
    });

    fetchRatings(
      category,
      rankingType,
      dateStart,
      dateEnd,
      ratingMin,
      ratingMax
    );
  });

  clearButton.addEventListener("click", (e) => {
    e.preventDefault();
    console.log("Clear filters clicked");
    categorySelect.value = "";
    rankingTypeSelect.value = "";
    tagsInput.value = "";
    dateStartInput.value = "";
    dateEndInput.value = "";
    ratingMinInput.value = "";
    ratingMaxInput.value = "";
    const rankingList = document.querySelector(".ranking-list");
    const rankingMessage = document.querySelector(".ranking-message");
    if (rankingList && rankingMessage) {
      rankingList.style.setProperty("display", "none", "important");
      rankingMessage.style.setProperty("display", "block", "important");
      rankingList.innerHTML = ""; // Clear the ranking list
    }
    fetchRatings(); // Reset to default
  });
});

fetchRatings();
