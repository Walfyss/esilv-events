import { Router } from "express";
import Registration from "../models/registration.js";
import Event from "../models/event.js";
import Category from "../models/category.js";
import Place from "../models/place.js";
import User from "../models/user.js";
import checkAuth from "../middlewares/check-auth.js";

const router = new Router();

// CGET => collection GET => mes inscriptions (un admin les voit toutes)
router.get('', checkAuth, async (req, res) => {
    const filters = {};
    if (req.user.role !== "ADMIN") filters.userId = req.user.id;

    const registrations = await Registration.findAll({
        where: filters,
        include: [
            // on renvoie l'événement avec sa catégorie et son lieu pour la page "Mes inscriptions"
            { model: Event, include: [Category, Place] },
            // et le participant pour l'admin (seulement ces champs, jamais le password)
            { model: User, attributes: ["id", "email", "firstname", "lastname"] }
        ]
    });

    res.json(registrations);
});

// POST => collection => s'inscrire à un événement
router.post('', checkAuth, async (req, res) => {
    const { eventId } = req.body;
    if (!eventId) return res.sendStatus(400);

    const event = await Event.findByPk(eventId);
    if (!event) return res.sendStatus(404);

    // plus de place => 409
    const nbRegistrations = await Registration.count({ where: { eventId } });
    if (nbRegistrations >= event.capacity) return res.sendStatus(409);

    try {
        // userId vient du token, jamais du body (sinon on peut inscrire quelqu'un d'autre)
        const registration = await Registration.create({ userId: req.user.id, eventId });
        res.status(201).json(registration);
    } catch (error) {
        // déjà inscrit (index unique userId + eventId) => 409
        if (error.name === "SequelizeUniqueConstraintError") {
            res.sendStatus(409);
        } else {
            console.error(error.message);
            res.sendStatus(500);
        }
    }
});

// DELETE => item => se désinscrire (seulement ses propres inscriptions, ou admin)
router.delete('/:id', checkAuth, async (req, res) => {
    const registration = await Registration.findByPk(req.params.id);
    if (!registration) return res.sendStatus(404);

    if (registration.userId !== req.user.id && req.user.role !== "ADMIN") return res.sendStatus(403);

    await registration.destroy();
    res.sendStatus(204);
});

export default router;
