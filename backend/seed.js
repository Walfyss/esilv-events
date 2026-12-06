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
        email: "admin@esilv.fr",
        password: "admin123",
        lastname: "ESILV",
        firstname: "Admin",
        role: "ADMIN"
    });
    const user = await User.create({
        email: "user@events.test",
        password: "User123!",
        lastname: "User",
        firstname: "Bob"
    });

    const [concert, conference, forum] = await Category.bulkCreate([
        { name: "Concert" },
        { name: "Conférence" },
        { name: "Forum" }
    ]);

    const [esilv, accorArena, stadeDeFrance, defenseArena, zenith, olympia, stationF] = await Place.bulkCreate([
        { name: "ESILV", address: "29 allée Le Corbusier", city: "Nanterre" },
        { name: "Accor Arena", address: "8 boulevard de Bercy", city: "Paris" },
        { name: "Stade de France", address: "ZAC du Cornillon Nord", city: "Saint-Denis" },
        { name: "Paris La Défense Arena", address: "99 jardin de l'Arche", city: "Nanterre" },
        { name: "Zénith Paris", address: "211 avenue Jean Jaurès", city: "Paris" },
        { name: "L'Olympia", address: "28 boulevard des Capucines", city: "Paris" },
        { name: "Station F", address: "5 parvis Alan Turing", city: "Paris" }
    ]);

    // Les dates sont en UTC (Z) : 19:00Z = 20h à Paris en hiver, 18:00Z = 20h en été
    // Attention : request.http utilise l'événement 1 et l'événement 2 (2 places, pour tester "complet")
    const [firstEvent] = await Event.bulkCreate([
        { title: "Ninho", description: "Ninho en concert", startAt: "2027-02-12T19:00:00Z", capacity: 20000, categoryId: concert.id, placeId: accorArena.id },
        { title: "Mentorat avec un fondateur", description: "Club Entrepreneurs : 1h d'échange avec le fondateur d'une startup", startAt: "2027-02-17T17:00:00Z", capacity: 2, categoryId: conference.id, placeId: esilv.id },
        { title: "SDM", description: "SDM en concert", startAt: "2027-02-26T19:00:00Z", capacity: 6000, categoryId: concert.id, placeId: zenith.id },
        { title: "Forum Entreprises", description: "Rencontre avec plus de 80 entreprises : stages, alternances, premiers emplois", startAt: "2027-03-04T09:00:00Z", capacity: 500, categoryId: forum.id, placeId: esilv.id },
        { title: "Angèle", description: "Angèle en concert", startAt: "2027-03-11T19:00:00Z", capacity: 2000, categoryId: concert.id, placeId: olympia.id },
        { title: "Lever des fonds en seed", description: "Club Entrepreneurs : comment financer sa startup, avec un investisseur", startAt: "2027-03-16T17:30:00Z", capacity: 120, categoryId: conference.id, placeId: esilv.id },
        { title: "Orelsan", description: "Orelsan en concert", startAt: "2027-03-20T19:00:00Z", capacity: 40000, categoryId: concert.id, placeId: defenseArena.id },
        { title: "Alumni Fair", description: "Les anciens de l'école présentent leur parcours et leur entreprise", startAt: "2027-04-01T15:00:00Z", capacity: 300, categoryId: forum.id, placeId: esilv.id },
        { title: "Tiakola", description: "Tiakola en concert", startAt: "2027-04-09T18:00:00Z", capacity: 6000, categoryId: concert.id, placeId: zenith.id },
        { title: "Pitch Night", description: "Club Entrepreneurs : les étudiants présentent leur projet devant un jury", startAt: "2027-04-15T17:00:00Z", capacity: 80, categoryId: conference.id, placeId: stationF.id },
        { title: "Damso", description: "Damso en concert", startAt: "2027-05-14T18:00:00Z", capacity: 20000, categoryId: concert.id, placeId: accorArena.id },
        { title: "L'IA dans les startups", description: "Conférence : comment les jeunes entreprises utilisent l'intelligence artificielle", startAt: "2027-05-20T16:00:00Z", capacity: 150, categoryId: conference.id, placeId: esilv.id },
        { title: "Atelier CV et LinkedIn", description: "Des alumni relisent ton CV et ton profil LinkedIn", startAt: "2027-05-26T16:00:00Z", capacity: 40, categoryId: forum.id, placeId: esilv.id },
        { title: "Aya Nakamura", description: "Aya Nakamura en concert", startAt: "2027-06-19T18:00:00Z", capacity: 80000, categoryId: concert.id, placeId: stadeDeFrance.id },
        { title: "Visite de Station F", description: "Club Entrepreneurs : visite du plus grand campus de startups au monde", startAt: "2027-06-23T13:00:00Z", capacity: 30, categoryId: conference.id, placeId: stationF.id },
        { title: "Afterwork Alumni", description: "Soirée networking entre étudiants et anciens de l'école", startAt: "2027-06-30T17:00:00Z", capacity: 120, categoryId: forum.id, placeId: esilv.id },
        { title: "The Weeknd", description: "The Weeknd en concert", startAt: "2027-07-10T18:00:00Z", capacity: 80000, categoryId: concert.id, placeId: stadeDeFrance.id },
        { title: "Travis Scott", description: "Travis Scott en concert", startAt: "2027-09-18T18:00:00Z", capacity: 40000, categoryId: concert.id, placeId: defenseArena.id },
        { title: "Table ronde cybersécurité", description: "Des alumni racontent leur métier dans la cybersécurité", startAt: "2027-09-29T16:00:00Z", capacity: 100, categoryId: conference.id, placeId: esilv.id },
        { title: "Gazo", description: "Gazo en concert", startAt: "2027-10-02T18:00:00Z", capacity: 40000, categoryId: concert.id, placeId: defenseArena.id }
    ]);

    // Le user de test est déjà inscrit à un événement
    await Registration.create({ userId: user.id, eventId: firstEvent.id });

    console.log("Database seeded");
}

seed().then(() => db.close());
