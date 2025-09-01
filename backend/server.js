const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config();
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json()); // for JSON parsing

// Use the MongoDB URI from .env if available, otherwise fallback
const url = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/passop";
const client = new MongoClient(url);

async function startServer() {
  try {
    console.log("🔌 Connecting to MongoDB at:", url);
    await client.connect();
    console.log("✅ Connected to MongoDB");

    const db = client.db(); // uses DB name from URI
    const collection = db.collection("passwords");

    // GET all passwords
    app.get("/", async (req, res) => {
      try {
        const results = await collection.find({}).toArray();
        res.json(results);
      } catch (err) {
        console.error("❌ Failed to fetch documents:", err);
        res.status(500).json({ error: "Failed to fetch documents" });
      }
    });

    // POST new password (force ObjectId)
    app.post("/", async (req, res) => {
      try {
        const body = req.body;

        // Assign a new ObjectId explicitly (overwrite _id if present)
        body._id = new ObjectId();

        const result = await collection.insertOne(body);

        res.json({
          message: "✅ Data inserted successfully!",
          insertedId: result.insertedId,
          data: body,
        });
      } catch (err) {
        console.error("❌ Failed to insert document:", err);
        res.status(500).json({ error: "Failed to insert document" });
      }
    });

    // DELETE password by _id sent in request body
app.delete("/", async (req, res) => {
  try {
    const { _id } = req.body;

    if (!_id) {
      return res.status(400).json({ error: "Missing _id in request body" });
    }

    const objectId = new ObjectId(_id);
    const result = await collection.deleteOne({ _id: objectId });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "No document found with that _id" });
    }

    res.json({
      message: "🗑️ Document deleted successfully!",
      deletedId: _id,
    });
  } catch (err) {
    console.error("❌ Failed to delete document:", err);
    res.status(500).json({ error: "Failed to delete document" });
  }
});


    // Start server
    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
  } catch (err) {
    console.error("❌ Error connecting to MongoDB:", err);
  }
}

startServer();
