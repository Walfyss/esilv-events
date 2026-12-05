import { Router } from "express";
import userRouter from "./user.js";
import securityRouter from "./security.js";

const router = new Router();

router.use('/users', userRouter);
router.use('/security', securityRouter);

export default router;
