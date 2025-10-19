import express, { Request, Response } from "express";
import prisma from "./prismaClient";
import multer from "multer"; // default import
import bcrypt from "bcryptjs";
import { error } from "console";
import jwt from "jsonwebtoken";
import { authMiddleware } from "./midleware/auth";

const app = express();
const port = 6561;
const upload = multer();

interface SignupRequest {
  name: string;
  email: string;
  password: string;
}

app.post(
  "/signup",
  upload.none(),
  async (req: Request<{}, {}, SignupRequest>, res: Response) => {
    const { name, email, password } = req.body;
    //check existing user
    try {
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });
      if (existingUser) {
        return res.status(400).json({ message: " user already exist" });
      }
      //hash the password
      const hashedPassword = await bcrypt.hash(password, 10);
      // inserting
      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
        },
      });
      res.json({
        message: " user created successfully",
        user: { id: user.id, email: user.email, name: user.name },
      });
    } catch {
      console.log(error);
      res.status(500).json({ message: " smth went wrong" });
    }
  }
);

app.post(
  "/checkpass/:id",
  upload.none(),
  async (req: Request<{ id: string }, {}, SignupRequest>, res: Response) => {
    const id = Number(req.params.id);
    const { name, email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { id },
    });
    if (user) {
      const checkCorrect = await bcrypt.compare(password, user.password);
      if (checkCorrect) {
        // after login creating jwt
        const token = jwt.sign(
          { userId: user.id, email: user.email },
          process.env.JWT_SECRET!,
          { expiresIn: "1h" }
        );

        return res
          .status(200)
          .json({ message: "Login SuccessFul", token: token });
      } else return res.status(404).json("password is incorrect");
    } else {
      return res.status(404).json("user not Found");
    }
  }
);
// protected routes
app.get("/page", authMiddleware, async (req: Request, res: Response) => {
  const user = (req as any).user;
  res.json({
    message: "Access Granded on profile",
    user,
  });
});

// app.get("/user", async (req: Request, res: Response) => {
//   const id = Number(req.params.id);
//   const result = await prisma.user.findMany({
//     skip: 0, // skip first 0 record
//     take: 4, // take next 4 rec
//   });
//   return res.status(200).json(result);
// });

// app.post("/users", upload.none(), async (req: Request, res: Response) => {
//   const { name, email } = req.body;
//   const newUser = await prisma.user.create({
//     data: {
//       name,
//       email,
//     },
//   });
//   console.log("Inserted user", newUser);
//   return res.status(200).end();
// });

// app.delete("/update/:id", async (req: Request, res: Response) => {
//   const updateId = Number(req.params.id);
//   const deleted = await prisma.user.delete({
//     where: { id: updateId },
//     select: {
//       name: true,
//       email: true,
//     },
//   });
//   return res.status(200).json(deleted);
// });

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
