import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import bcrypt from "bcryptjs";

class User extends Model {
    // pas de password dans le json
    toJSON() {
        const values = { ...this.get() };
        delete values.password;
        return values;
    }
}

User.init({
    email: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
        validate: {
            isEmail: true
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            len: [6, 100]
        }
    },
    firstname: DataTypes.STRING,
    lastname: DataTypes.STRING,
    role: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "USER",
        validate: {
            isIn: [["USER", "ADMIN"]]
        }
    }
}, {
    sequelize: connection,
});

async function hashPassword(user) {
    user.password = await bcrypt.hash(user.password, await bcrypt.genSalt());
}

User.addHook("beforeCreate", hashPassword);
User.addHook("beforeUpdate", (user) => {
    if (user.changed("password")) {
        return hashPassword(user);
    }
});

export default User;
