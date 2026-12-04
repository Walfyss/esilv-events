import { Model } from "sequelize";
import connection from "./db.js";
import User from "./user.js";
import Event from "./event.js";

class Registration extends Model { };

// Pas de champ en plus : une inscription, c'est juste un userId et un eventId
Registration.init({}, {
    sequelize: connection,
    // Un user ne peut pas s'inscrire deux fois au même événement
    indexes: [
        { unique: true, fields: ["userId", "eventId"] }
    ]
});

// Si le user ou l'événement est supprimé, ses inscriptions le sont aussi
Registration.belongsTo(User, { foreignKey: "userId", onDelete: "CASCADE" });
Registration.belongsTo(Event, { foreignKey: "eventId", onDelete: "CASCADE" });

export default Registration;
