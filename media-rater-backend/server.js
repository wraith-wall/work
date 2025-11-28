// Import required packages
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

// Initialize the Express app
const app = express();

// Middleware
app.use(cors()); // Enable CORS for frontend requests
app.use(express.json()); // Parse JSON request bodies

// Access environment variables
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

// Connect to MongoDB
mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Define User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Hash this later for security
});
const User = mongoose.model("User", userSchema);

// Define Ratings Schema
const ratingsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  mediaTitle: { type: String, required: true },
  mediaType: {
    type: String,
    required: true,
    enum: [
      "Film",
      "Book",
      "TV Show",
      "Videogame",
      "Sports Broadcast",
      "Musical Album",
      "Podcast",
    ],
  },
  rating: { type: Number, min: 0, max: 100 }, // Optional for unrated/planned

  unrated: { type: Boolean, default: false },

  planned: { type: Boolean, default: false }, // Required for now

  dateAdded: { type: Date, default: Date.now },
});
const Rating = mongoose.model("Rating", ratingsSchema);

// Define routes
app.get("/", (req, res) => {
  res.send("Welcome to Media Rater Backend!");
});

app.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/users", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = new User({ username, email, password });
    await user.save();
    res.status(201).json({ message: "User created", user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/ratings", async (req, res) => {
  try {
    console.log("Received payload:", req.body); // Debug log
    const { userId, mediaTitle, mediaType, rating, unrated, planned } =
      req.body;
    if (!userId || !mediaTitle || !mediaType) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    if (unrated && planned) {
      return res
        .status(400)
        .json({ error: "Entry cannot be both unrated and planned" });
    }

    if (unrated || planned) {
      if (rating !== undefined && rating !== null) {
        return res
          .status(400)
          .json({ error: "Unrated or planned entries cannot have a rating" });
      }
    } else {
      const numRating = Number(rating);

      if (isNaN(numRating) || numRating < 0 || numRating > 100) {
        return res
          .status(400)
          .json({ error: "Rating must be a number between 0 and 100" });
      }
    }
    const ratingDoc = new Rating({
      userId,
      mediaTitle,
      mediaType,
      rating: unrated || planned ? null : Number(rating),

      unrated: !!unrated,

      planned: !!planned,
    });
    await ratingDoc.save();
    res.status(201).json({ message: "Rating created", rating: ratingDoc });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/ratings/:userId", async (req, res) => {
  try {
    const ratings = await Rating.find({ userId: req.params.userId });
    res.status(200).json(ratings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/ratings/:id", async (req, res) => {
  try {
    const ratingId = req.params.id;
    const deletedRating = await Rating.findByIdAndDelete(ratingId);
    if (!deletedRating) {
      return res.status(404).json({ error: "Rating not found" });
    }
    res.status(200).json({ message: "Rating deleted", rating: deletedRating });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
