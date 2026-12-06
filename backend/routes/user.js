import { Router } from "express";
import User from "../models/user.js";
import checkAuth from "../middlewares/check-auth.js";
import checkAdmin from "../middlewares/check-admin.js";

const router = new Router();

// le user lui meme ou un admin
function checkSelfOrAdmin(req, res, next) {
    if (Number(req.params.id) !== req.user.id && req.user.role !== "ADMIN") return res.sendStatus(403);
    next();
}

// CGET => collection get => listing
router.get('', checkAuth, checkAdmin, async (req, res) => {
    const { page, itemsPerPage, sort, ...filters } = req.query;
    const otherParams = {};

    if (page) {
        otherParams.limit = Number(itemsPerPage) || 10;
        otherParams.offset = (Number(page) - 1) * otherParams.limit;
    }

    if (sort) {
        const direction = sort.startsWith("-") ? "DESC" : "ASC";
        const key = sort.startsWith("-") ? sort.slice(1) : sort;
        otherParams.order = [[key, direction]];
    }

    const users = await User.findAll({
        where: filters,
        ...otherParams
    });

    res.json(users);
});

// POST => collection create
router.post('', async (req, res) => {
    // pas de role sinon tout le monde peut se mettre admin
    const { email, password, firstname, lastname } = req.body;

    try {
        const user = await User.create({ email, password, firstname, lastname });
        res.status(201).json(user);
    } catch (error) {
        if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
            const errors = {};
            error.errors.forEach(err => {
                if (!errors[err.path]) errors[err.path] = [];
                errors[err.path].push(err.message);
            });
            res.status(422).json(errors);
        } else {
            console.error(error);
            res.sendStatus(500);
        }
    }
});

// GET => get item
router.get('/:id', checkAuth, checkSelfOrAdmin, async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) return res.sendStatus(404);
    res.json(user);
});

// PATCH => patch item => partial update
router.patch('/:id', checkAuth, checkSelfOrAdmin, async (req, res) => {
    // seul l'admin peut changer le role
    if (req.body.role && req.user.role !== "ADMIN") return res.sendStatus(403);

    const user = await User.findByPk(req.params.id);
    if (!user) return res.sendStatus(404);

    try {
        await user.update(req.body, {
            fields: ["email", "password", "firstname", "lastname", "role"]
        });
        res.json(user);
    } catch (error) {
        if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
            const errors = {};
            error.errors.forEach(err => {
                if (!errors[err.path]) errors[err.path] = [];
                errors[err.path].push(err.message);
            });
            res.status(422).json(errors);
        } else {
            console.error(error);
            res.sendStatus(500);
        }
    }
});

// DELETE => delete item
router.delete('/:id', checkAuth, checkAdmin, async (req, res) => {
    const nbDeleted = await User.destroy({
        where: { id: req.params.id }
    });

    if (!nbDeleted) return res.sendStatus(404);
    res.sendStatus(204);
});

export default router;
