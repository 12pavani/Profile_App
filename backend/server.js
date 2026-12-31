
// const express = require("express");
// const cors = require("cors");

// const app = express();

// app.use(cors());
// app.use(express.json());

// let user = {
//   name: "Vislavath Pavani",
//   email: "pavani.vislavath@example.com",
//   interests: "devops",
//   image:
//     "https://media.licdn.com/dms/image/v2/D5603AQHRwgH-wOGhrw/profile-displayphoto-scale_400_400/B56Ztw9LcxGsAk-/0/1767126647489?e=2147483647&v=beta&t=h77i5crR_pdV9f76rtTEqxb1JhywFiwUzcupCiDMNk8"
// };

// app.get("/profile", (req, res) => {
//   setTimeout(() => {
//     res.json(user);
//   }, 1000);
// });

// app.put("/profile", (req, res) => {
//   res.json({
//     message: "Profile Updated",
//     user: req.body
//   });
// });

// app.listen(8000, () => {
//   console.log("Server running on port 8000");
// });

/** ---------------------------------------------------- */

/**  Connect Node Server with
MongoDB container */

/** ---------------------------------------------------- */

const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

const app = express();
const path = require("path");

app.use(cors());
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "images")));

// // MongoDB Connection
// const uri = "mongodb://admin:password@mongodb:27017/?authSource=admin";

// MongoDB Connection string from environment variables
const uri = process.env.MONGO_URI;

const client = new MongoClient(uri);

let usersCollection;

// Track MongoDB connection status for Kubernetes Liveness and Readiness Probes
// let isDBConnected = false;

// // Connect to MongoDB
// async function connectDB() {
//   try {
//     await client.connect();

//     // Mark MongoDB as connected for Kubernetes Liveness and Readiness Probes
//     isDBConnected = true;

//     const db = client.db("user-account");
//     usersCollection = db.collection("users");

//     app.listen(8000, () => {
//       console.log("Server running on port 8000");
//     });
//   } catch (error) {
//     console.error("MongoDB Connection Failed:", error);
//   }
// }

// connectDB();

// // Connect to MongoDB
// async function connectDB() {
//   try {
//     await client.connect();

//     // Mark MongoDB as connected for Kubernetes Readiness Probe
//     // isDBConnected = true;

//     const db = client.db("user-account");
//     usersCollection = db.collection("users");

//   } catch (error) {
//     // Mark MongoDB as disconnected if the connection fails
//     // isDBConnected = false;

//     console.error("MongoDB Connection Failed:", error);
//   }
// }

// NEW CODE START: Connect to MongoDB with automatic retry
async function connectDB() {
  // Continue retrying until MongoDB connection succeeds
  while (true) {
    try {
      // Attempt to connect to MongoDB
      await client.connect();

      // Mark MongoDB as connected for Kubernetes Readiness Probe
      // isDBConnected = true;

      // Select the application database
      const db = client.db("user-account");

      // Initialize the users collection after successful connection
      usersCollection = db.collection("users");

      // Log successful MongoDB connection
      console.log("MongoDB Connected Successfully");

      // Exit the retry loop after successful connection
      break;
    } catch (error) {
      // Mark MongoDB as disconnected if the connection fails
      // isDBConnected = false;

      // Log the MongoDB connection failure
      console.error("MongoDB Connection Failed:", error.message);

      // Wait 5 seconds before retrying the connection
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
}
// NEW CODE END

// Start the Express server independently of MongoDB connection
app.listen(8000, () => {
  console.log("Server running on port 8000");
});

// Initiate MongoDB connection after starting the Express server
connectDB();

// GET Profile --------------------- Error 1
// app.get("/profile", async (req, res) => {
//   try {
//     const user = await usersCollection.findOne({});

//     res.json(user);
//   } catch (error) {
//     console.error(error);

//     res.status(500).json({
//       message: "Failed to fetch profile"
//     });
//   }
// });

// GET Profile
app.get("/profile", async (req, res) => {
  // NEW CODE: Check whether MongoDB collection is initialized
  if (!usersCollection) {
    return res.status(503).json({
      message: "MongoDB is not ready yet",
    });
  }

  try {
    let user = await usersCollection.findOne({});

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

// UPDATE Profile --------------------- Error 2
// app.put("/profile", async (req, res) => {
//   try {
//     await usersCollection.updateOne(
//       {},
//       {
//         $set: req.body
//       },
//       {
//         upsert: true
//       }
//     );

//     const updatedUser = await usersCollection.findOne({});

//     res.json({
//       message: "Profile Updated",
//       user: updatedUser
//     });
//   } catch (error) {
//     console.error(error);

//     res.status(500).json({
//       message: "Failed to update profile"
//     });
//   }
// });

// UPDATE Profile
app.put("/profile", async (req, res) => {
  // NEW CODE: Check whether MongoDB collection is initialized
  if (!usersCollection) {
    return res.status(503).json({
      message: "MongoDB is not ready yet",
    });
  }

  try {
    const { _id, ...userData } = req.body;

    // console.log(req.body);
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

// // Health-check endpoint for Kubernetes Liveness and Readiness Probes
// app.get("/health", (req, res) => {
//   if (isDBConnected) {
//     return res.status(200).json({ status: "UP" });
//   }

//   res.status(503).json({ status: "DOWN" });
// });

// Liveness endpoint: Check whether the Node.js backend process is alive
app.get("/health/live", (req, res) => {
  res.status(200).json({ status: "UP" });
});

// Readiness endpoint: Check whether MongoDB is available to the backend
app.get("/health/ready", async (req, res) => {
  try {
    // NEW CODE: Check whether the application database collection is initialized
    if (!usersCollection) {
      return res.status(503).json({ status: "NOT READY" });
    }

    // Send a ping command to MongoDB to verify connectivity
    await client.db("admin").command({ ping: 1 });

    // Return HTTP 200 when MongoDB is reachable
    res.status(200).json({ status: "READY" });
  } catch (error) {
    // Return HTTP 503 when MongoDB is unavailable
    res.status(503).json({ status: "NOT READY" });
  }
});