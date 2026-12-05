import express from "express";
import cors from "cors";
import apiRouter from "./routes/api.js";

const app = express();

const uptime = Date.now();

app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));

app.get("/healthz", (req, res) => {
    res.json({
        uptime,
        status: "OK"
    });
});

app.use("/api", apiRouter);

// Si une route plante (ex : /api/events/abc), on renvoie juste 500, sans la trace de l'erreur
// Express reconnaît ce middleware d'erreur grâce à ses 4 paramètres
app.use((error, req, res, next) => {
    console.error(error.message);
    res.sendStatus(500);
});

app.listen(3000,
    () => console.log("Server listening on port 3000")
);
