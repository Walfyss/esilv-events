import { Router } from "express";
import userRouter from "./user.js";
import securityRouter from "./security.js";
import eventRouter from "./event.js";
import categoryRouter from "./category.js";
import placeRouter from "./place.js";
import registrationRouter from "./registration.js";

const router = new Router();

router.use('/users', userRouter);
router.use('/security', securityRouter);
router.use('/events', eventRouter);
router.use('/categories', categoryRouter);
router.use('/places', placeRouter);
router.use('/registrations', registrationRouter);

export default router;
