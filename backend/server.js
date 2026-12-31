
const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const path = require("path");

const app = express();

// Configure middleware and serve profile images
app.use(cors());
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "images")));

// Read the MongoDB connection string from environment variables
const uri = process.env.MONGO_URI;
const client = new MongoClient(uri);

// Store the MongoDB users collection after a successful connection
let usersCollection;

// Connect to MongoDB and retry every 5 seconds if the connection fails
async function connectDB() {
  while (true) {
    try {
      await client.connect();

      // Select the application database and initialize its users collection
      const db = client.db("user-account");
      usersCollection = db.collection("users");

      console.log("MongoDB Connected Successfully");

      // Stop retrying after a successful connection
      break;
    } catch (error) {
      console.error("MongoDB Connection Failed:", error.message);

      // Wait 5 seconds before attempting another connection
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
}

// Start the Express server independently of MongoDB connection
app.listen(8000, () => {
  console.log("Server running on port 8000");
});

// Initiate MongoDB connection after starting the Express server
connectDB();

// Retrieve the existing profile or create a default profile if none exists
app.get("/profile", async (req, res) => {
  // Return HTTP 503 if the MongoDB collection is not initialized
  if (!usersCollection) {
    return res.status(503).json({
      message: "MongoDB is not ready yet",
    });
  }

  try {
    console.log("GET /profile: Request received");
    console.log(
      "GET /profile: MongoDB collection initialized:", !!usersCollection
    );

    let user = await usersCollection.findOne({});

    console.log("GET /profile: Database query result:", user);

    if (!user) {
      user = {
        name: "Vislavath Pavani",
        email: "pavani.vislavath@example.com",
        interests: "devops",
        image: "http://localhost:8000/images/profile.jpeg",
      };

      await usersCollection.insertOne(user);
    }

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch profile" });
  }
});

// Update the existing profile or create a document if none exists
app.put("/profile", async (req, res) => {
  // Return HTTP 503 if the MongoDB collection is not initialized
  if (!usersCollection) {
    return res.status(503).json({
      message: "MongoDB is not ready yet",
    });
  }

  try {
    const { _id, ...userData } = req.body;

    await usersCollection.updateOne(
      {},
      {
        $set: userData,
      },
      {
        upsert: true,
      },
    );

    const updatedUser = await usersCollection.findOne({});

    res.json({
      message: "Profile Updated",
      user: updatedUser,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update profile",
    });
  }
});

// Check whether the Node.js backend process is running
app.get("/health/live", (req, res) => {
  res.status(200).json({ status: "UP" });
});

// Check whether MongoDB is reachable before marking the backend ready
app.get("/health/ready", async (req, res) => {
  try {
    if (!usersCollection) {
      return res.status(503).json({ status: "NOT READY" });
    }

    await client.db("admin").command({ ping: 1 });

    res.status(200).json({ status: "READY" });
  } catch (error) {
    res.status(503).json({ status: "NOT READY" });
  }
});
