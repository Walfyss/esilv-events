import db from "./models/db.js";
// Il faut importer les modèles pour que Sequelize connaisse les tables à créer
import "./models/user.js";
import "./models/category.js";
import "./models/place.js";
import "./models/event.js";
import "./models/registration.js";

// alter: true => crée les tables ou les met à jour, sans effacer les données
db
    .sync({ alter: true })
    .then(() => console.log("Database synced"))
    .then(() => db.close());
