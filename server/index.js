const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { initDB } = require("./config/db");
const apiRoutes = require("./routes/api");
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", apiRoutes);

// Sirve la interfaz compilada del cliente (client/dist) si existe
const CLIENT_DIST = path.join(__dirname, "../client/dist");
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(CLIENT_DIST, "index.html"));
  });
}

initDB().then(() => app.listen(3000, () => console.log("Servidor corriendo en http://localhost:3000")));