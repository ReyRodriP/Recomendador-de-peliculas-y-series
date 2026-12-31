import { Router } from "express";
import {
  discover,
  getConfig,
  getGenres,
  getTitleDetails,
  health,
} from "../controllers/api.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

export const apiRouter = Router();

apiRouter.get("/health", health);
apiRouter.get("/config", asyncHandler(getConfig));
apiRouter.get("/genres", asyncHandler(getGenres));
apiRouter.get("/discover", asyncHandler(discover));
apiRouter.get("/titles/:type/:id", asyncHandler(getTitleDetails));
