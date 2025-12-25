require("dotenv").config();
const express = require("express")
const cors = require("cors")
const cookieParser = require("cookie-parser");
const router = require("./routes/index")
const connectDB = require("./db");
const sessionMiddleware = require("./sessionMiddleware")

connectDB();

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json())
app.use(cookieParser());

app.use(sessionMiddleware);

app.use("/api/v1/",router)

app.listen(3000, ()=>{
  console.log("App is listening on http://localhost:3000")
});
