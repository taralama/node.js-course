import cors from "cors";
import express, { Request, Response, NextFunction } from "express";
import { Server } from "socket.io";
import { createServer } from "http";
import fs from "fs";

fs.writeFileSync("../name.txt", "wh");

console.log(fs.readFileSync("./name.txt", "utf-8"));

const app = express();
// app.use(express.urlencoded({ extended: false }));
// app.use(express.json());
// app.use(
//   cors({
//     origin: ["http://localhost:5173"],
//     methods: ["POST", "GET"],
//     credentials: true,
//   })
// );

// Express route example

// ✅ Create HTTP server from Express app
const server = createServer(app);

// ✅ Attach Socket.IO to the HTTP server
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["POST"],
  },
});

io.on("connection", (socket) => {
  console.log("A user connected");
  console.log("ID", socket.id);

  socket.on("message", (msg) => {
    socket.emit("message", `Server received: ${msg}`);
  });
  socket.on("welcome", (msg) => {
    socket.emit("message", `Server received: ${msg}`);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

const validate = (req: Request, res: Response, next: NextFunction) => {
  const role = "admin";
  if (!(role == "admin")) return;
  console.log("validation ok");
  next();
};
app.get("/", (req, res) => res.send("<div> helo</div>"));

app.get(
  "/",
  validate,
  (req: Request<{}, {}, {}, { page: string }>, res: Response) => {
    const page = req?.query.page;
    res.json({ page: page, message: "response from backend" });
    console.log("dashboard called");
  }
);

app.post("/users", (req: Request, res: Response) => {
  const data = req.body as { user_id: string; name: string; address: string }[];
  const filteredCity = data.filter((item) => item.address === "Kathmandu");
  if (!data) return res.send("No data got");

  res.json({ data: filteredCity, message: "fetch successfully" });
});

const PORT = 8080;

server.listen(PORT, () => console.log(`server running ${PORT}`));
