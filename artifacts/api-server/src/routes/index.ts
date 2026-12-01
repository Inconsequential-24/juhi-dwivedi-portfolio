import { Router, type IRouter } from "express";
import healthRouter from "./health";
import contactRouter from "./contact";
import cvRequestRouter from "./cv-request";

const router: IRouter = Router();

router.use(healthRouter);
router.use(contactRouter);
router.use(cvRequestRouter);

export default router;
