import db from "./models/db.js";
import User from "./models/user.js";
import Category from "./models/category.js";
import Place from "./models/place.js";
import Event from "./models/event.js";
import Registration from "./models/registration.js";

async function seed() {
    // force: true => supprime et recrée toutes les tables (la base repart de zéro)
    await db.sync({ force: true });

    // User.create (et pas bulkCreate) pour que le hook hashe les mots de passe
    await User.create({
        email: "admin@events.test",
        password: "Admin123!",
        lastname: "Admin",
        firstname: "Alice",
        role: "ADMIN"
    });
    const user = await User.create({
        email: "user@events.test",
        password: "User123!",
        lastname: "User",
        firstname: "Bob"
    });

    const [concert, conference, sport] = await Category.bulkCreate([
        { name: "Concert" },
        { name: "Conference" },
        { name: "Sport" }
    ]);

    const [esilv, stadium] = await Place.bulkCreate([
        { name: "ESILV", address: "12 avenue Léonard de Vinci", city: "Courbevoie" },
        { name: "Stade Charléty", address: "99 boulevard Kellermann", city: "Paris" }
    ]);

    const [jazzNight] = await Event.bulkCreate([
        {
            title: "Jazz Night",
            description: "Concert de jazz dans l'amphi",
            startAt: "2027-02-12T20:00:00Z",
            capacity: 50,
            categoryId: concert.id,
            placeId: esilv.id
        },
        {
            title: "Cybersecurity Talk",
            description: "Conférence sur la sécurité des applications web",
            startAt: "2027-03-05T14:00:00Z",
            capacity: 2,
            categoryId: conference.id,
            placeId: esilv.id
        },
        {
            title: "Football Tournament",
            description: "Tournoi inter-écoles",
            startAt: "2027-04-18T10:00:00Z",
            capacity: 100,
            categoryId: sport.id,
            placeId: stadium.id
        }
    ]);

    // Le user de test est déjà inscrit à un événement
    await Registration.create({ userId: user.id, eventId: jazzNight.id });

    console.log("Database seeded");
}

seed().then(() => db.close());
