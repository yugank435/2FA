const session = require("express-session");
const MongoStore = require("connect-mongo");

const sessionMiddleware = session({
  name: "sid", // cookie name
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: new MongoStore({
    mongoUrl: process.env.MONGO_URI,
    collectionName: "sessions",
  }),
  cookie: {
    httpOnly: true,
    secure: false, // true only in HTTPS
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 3, // 3 hrs
  },
});

module.exports = sessionMiddleware;
