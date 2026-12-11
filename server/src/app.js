import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { globalLimiter } from "./middleware/rateLimiters.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import routes from "./routes/index.js";

const app = express();

// Render/Railway jaise hosts proxy ke peeche chalte hain, rate limit ke liye zaroori
app.set("trust proxy", 1);

app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL, // sirf tumhara frontend
    credentials: true,      // HTTP-only cookies ke liye
  })
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.use("/api", globalLimiter);
app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;