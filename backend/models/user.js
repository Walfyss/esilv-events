import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import bcrypt from "bcryptjs";

<<<<<<< HEAD
class User extends Model { };
=======
class User extends Model {
    // pas de password dans le json
    toJSON() {
        const values = { ...this.get() };
        delete values.password;
        return values;
    }
}
>>>>>>> 1f5d3f77a3336b1e705fc0ac3e9c4da1cb7fc3a7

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
<<<<<<< HEAD
        allowNull: false
    },
    lastname: DataTypes.STRING,
    firstname: DataTypes.STRING,
    // Deux rôles possibles, "USER" par défaut
=======
        allowNull: false,
        validate: {
            len: [6, 100]
        }
    },
    firstname: DataTypes.STRING,
    lastname: DataTypes.STRING,
>>>>>>> 1f5d3f77a3336b1e705fc0ac3e9c4da1cb7fc3a7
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

<<<<<<< HEAD
// On ne stocke jamais le mot de passe en clair : on le remplace par son hash
=======
>>>>>>> 1f5d3f77a3336b1e705fc0ac3e9c4da1cb7fc3a7
async function hashPassword(user) {
    user.password = await bcrypt.hash(user.password, await bcrypt.genSalt());
}

User.addHook("beforeCreate", hashPassword);
<<<<<<< HEAD
// À la modification, on ne re-hashe que si le mot de passe a changé
User.addHook("beforeUpdate", (user, { fields }) => {
    if (fields.includes("password")) {
=======
User.addHook("beforeUpdate", (user) => {
    if (user.changed("password")) {
>>>>>>> 1f5d3f77a3336b1e705fc0ac3e9c4da1cb7fc3a7
        return hashPassword(user);
    }
});

export default User;
