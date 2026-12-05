import { Router } from "express";
import Registration from "../models/registration.js";
import Event from "../models/event.js";
import User from "../models/user.js";
import checkAuth from "../middlewares/check-auth.js";

const router = new Router();

// CGET => collection get => listing
router.get('', checkAuth, async (req, res) => {
    const where = {};
    // un user ne voit que ses inscriptions, l'admin voit tout
    if (req.user.role !== "ADMIN") where.userId = req.user.id;
    if (req.query.eventId) where.eventId = req.query.eventId;

    const registrations = await Registration.findAll({
        where,
        include: [
            Event,
            { model: User, attributes: ["id", "email", "firstname", "lastname"] }
        ]
    });

    res.json(registrations);
});

// POST => collection create
router.post('', checkAuth, async (req, res) => {
    const event = await Event.findByPk(req.body.eventId);
    if (!event) return res.sendStatus(404);

    const alreadyRegistered = await Registration.findOne({
        where: { userId: req.user.id, eventId: event.id }
    });
    if (alreadyRegistered) return res.status(409).json({ message: "Déjà inscrit à cet événement" });

    const nbRegistrations = await Registration.count({
        where: { eventId: event.id }
    });
    if (nbRegistrations >= event.capacity) return res.status(409).json({ message: "Plus de places disponibles" });

    // le userId vient du token, pas du body
    const registration = await Registration.create({
        userId: req.user.id,
        eventId: event.id
    });

    res.status(201).json(registration);
});

// DELETE => delete item
router.delete('/:id', checkAuth, async (req, res) => {
    const registration = await Registration.findByPk(req.params.id);
    if (!registration) return res.sendStatus(404);

    // on ne peut supprimer que ses inscriptions, sauf l'admin
    if (registration.userId !== req.user.id && req.user.role !== "ADMIN") return res.sendStatus(403);

    await registration.destroy();
    res.sendStatus(204);
});

export default router;
