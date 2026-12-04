import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class Place extends Model { };

Place.init({
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    address: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    city: {
        type: DataTypes.STRING,
        allowNull: false,
    }
}, {
    sequelize: connection,
});

export default Place;
