import db from "./models/db.js";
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
    .then(() => db.close());
