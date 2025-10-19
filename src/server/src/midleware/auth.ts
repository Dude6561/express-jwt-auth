import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(404).json("Token Not found");
  }
  const token = authHeader?.split(" ")[1];
  try {
    const decode = jwt.verify(token, process.env.JWT_SECRET!);
    (req as any).user = decode;
    next();
  } catch {
    res.status(401).json({ message: "Invalid TOken sir" });
  }
};
