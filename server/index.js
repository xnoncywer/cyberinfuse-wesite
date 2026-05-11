const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const helmet = require("helmet");
const morgan = require("morgan");

dotenv.config();

const app = express();

app.set("trust proxy", 1);


// MIDDLEWARE
app.use(express.json());

app.use(cookieParser());

app.use(helmet());

app.use(morgan("dev"));


// CORS
app.use(cors({
  origin: [
    "https://cyberinfuse.com",
    "https://www.cyberinfuse.com"
  ],
  credentials: true
}));


// STATIC FILES
app.use(express.static("public"));


// ROUTES
app.use("/api/auth", require("./routes/auth"));


// TEST ROUTE
app.get("/", (req, res) => {
  res.send("CyberInfuse API Running...");
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`CyberInfuse running on port ${PORT}`);
});