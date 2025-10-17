import express, { Request, Response } from "express";
import prisma from "./prismaClient";

const app = express();
const port = 3000;
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.send("Hello from Express with TypeScript!");
});

app.post("/users", async (req: Request, res: Response) => {
  const { name, email } = req.body;
  const newUser = await prisma.user.create({
    data: {
      name,
      email,
    },
  });
  console.log("Inserted user", newUser);
  return res.status(200).end();
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
