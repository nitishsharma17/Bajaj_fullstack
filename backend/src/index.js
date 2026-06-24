import "dotenv/config";
import app from "./app.js";

const PORT = process.env.PORT || 3001;

const server = app.listen(PORT, () => {
  console.log(`BFHL API running on http://localhost:${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`\nPort ${PORT} is already in use.`);
    console.error(`Run: npm run free:port   (then npm run dev:backend again)\n`);
    process.exit(1);
  }

  throw err;
});
