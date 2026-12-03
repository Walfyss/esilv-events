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

app.listen(3000,
    () => console.log("Server listening on port 3000")
);
