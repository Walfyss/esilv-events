import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import Category from "./category.js";
import Place from "./place.js";

class Event extends Model { };

Event.init({
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: DataTypes.TEXT,
    startAt: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    // Nombre de places : au moins 1
    capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1
        }
    }
}, {
    sequelize: connection,
});

// Un événement appartient à une catégorie et à un lieu
// => ajoute les colonnes categoryId et placeId dans la table Events
Event.belongsTo(Category, { foreignKey: "categoryId" });
Event.belongsTo(Place, { foreignKey: "placeId" });

export default Event;
