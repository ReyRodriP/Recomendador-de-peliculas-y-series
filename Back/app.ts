import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { env } from "./config/env.js";
import { apiRouter } from "./routes/api.routes.js";
import { HttpError } from "./utils/http-error.js";

export const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

app.use("/api", apiRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: {
      message: "Ruta no encontrada",
    },
  });
});

app.use(
  (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof HttpError) {
      res.status(error.status).json({
        error: {
          message: error.message,
        },
      });
      return;
    }

    console.error(error);
    res.status(502).json({
      error: {
        message: "No se pudo obtener información de TMDB",
      },
    });
  }
);
