// 1️⃣ Load env FIRST
const dotenv = require("dotenv");
dotenv.config();

// 2️⃣ Import libraries
const express = require("express");
const axios = require("axios");

// 3️⃣ Create app BEFORE using it
const app = express();
app.use(express.json({ limit: "10kb" }));

// 4️⃣ Constants
const PORT = process.env.PORT || 3000;
const EMAIL = process.env.OFFICIAL_EMAIL;

// (optional debug — remove later)
console.log("Gemini key exists:", !!process.env.GEMINI_API_KEY);

/* ------------------ HEALTH CHECK ------------------ */
app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

/* ------------------ HELPER FUNCTIONS ------------------ */
const isPrime = (n) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const lcm = (a, b) => (a * b) / gcd(a, b);

/* ------------------ MAIN API ------------------ */
app.post("/bfhl", async (req, res) => {
  try {
    const keys = Object.keys(req.body);

    // Must contain exactly one key
    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        error: "Exactly one input key is required"
      });
    }

    const key = keys[0];
    const value = req.body[key];
    let data;

    switch (key) {
      case "fibonacci":
        if (!Number.isInteger(value) || value < 0) {
          throw new Error("Invalid fibonacci input");
        }
        data = [];
        let a = 0, b = 1;
        for (let i = 0; i < value; i++) {
          data.push(a);
          [a, b] = [b, a + b];
        }
        break;

      case "prime":
        if (!Array.isArray(value)) {
          throw new Error("Prime input must be an array");
        }
        data = value.filter(
          (x) => Number.isInteger(x) && isPrime(x)
        );
        break;

      case "lcm":
        if (!Array.isArray(value) || value.length === 0) {
          throw new Error("LCM input must be a non-empty array");
        }
        data = value.reduce((acc, curr) => lcm(acc, curr));
        break;

      case "hcf":
        if (!Array.isArray(value) || value.length === 0) {
          throw new Error("HCF input must be a non-empty array");
        }
        data = value.reduce((acc, curr) => gcd(acc, curr));
        break;

        case "AI":
  if (typeof value !== "string" || value.trim().length === 0) {
    return res.status(400).json({
      is_success: false,
      error: "Invalid AI input"
    });
  }

  const aiResponse = await axios.post(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent",
    {
      contents: [
        {
          parts: [{ text: value }]
        }
      ]
    },
    {
      params: {
        key: process.env.GEMINI_API_KEY
      },
      headers: {
        "Content-Type": "application/json"
      }
    }
  );

  data =
    aiResponse.data.candidates?.[0]?.content?.parts?.[0]?.text
      ?.trim()
      ?.split(/\s+/)[0] || "Unknown";
  break;


          

      default:
        return res.status(400).json({
          is_success: false,
          error: "Invalid input key"
        });
    }

    return res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data
    });

  } catch (err) {
    return res.status(500).json({
      is_success: false,
      error: err.message
    });
  }
});

/* ------------------ SERVER START ------------------ */
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
