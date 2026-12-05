import db from "./models/db.js";
<<<<<<< HEAD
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
=======
import User from "./models/user.js";

db
    .sync({ alter: true })
    .then(() => console.log("Database synced"))
    // compte admin
    .then(() => User.findOrCreate({
        where: { email: "admin@esilv.fr" },
        defaults: {
            password: "admin123",
            firstname: "Admin",
            lastname: "ESILV",
            role: "ADMIN"
        }
    }))
>>>>>>> 1f5d3f77a3336b1e705fc0ac3e9c4da1cb7fc3a7
    .then(() => db.close());
