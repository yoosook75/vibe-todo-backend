const path = require("path");
const net = require("net");

const envResult = require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
  override: true,
});

if (envResult.error) {
  console.error(".env 파일을 불러오지 못했습니다:", envResult.error.message);
  process.exit(1);
}

const express = require("express");
const mongoose = require("mongoose");
const todoRouter = require("./routes/todoRouter");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/todo";

if (!MONGODB_URI) {
  console.error("MONGODB_URI 환경변수가 없습니다. .env 파일을 확인해주세요.");
  process.exit(1);
}

function getDatabaseLabel(uri) {
  if (/mongodb(\+srv)?:\/\/(127\.0\.0\.1|localhost)/.test(uri)) {
    return "로컬 MongoDB";
  }
  if (uri.startsWith("mongodb+srv://")) {
    return "MongoDB Atlas";
  }
  return "원격 MongoDB";
}

function checkPortAvailable(port) {
  return new Promise((resolve, reject) => {
    const tester = net
      .createServer()
      .once("error", (err) => {
        if (err.code === "EADDRINUSE") {
          reject(
            new Error(
              `포트 ${port}이 이미 사용 중입니다. 기존 node 서버를 종료한 뒤 다시 실행해주세요.`
            )
          );
        } else {
          reject(err);
        }
      })
      .once("listening", () => {
        tester.close(() => resolve());
      })
      .listen(port);
  });
}

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.get("/health", async (req, res) => {
  const conn = mongoose.connection;
  const isLocal = ["127.0.0.1", "localhost"].includes(conn.host);

  let todoCount = null;
  if (conn.readyState === 1) {
    todoCount = await conn.db.collection("todos").countDocuments();
  }

  res.json({
    status: "ok",
    configuredTarget: getDatabaseLabel(MONGODB_URI),
    database: {
      host: conn.host,
      name: conn.name,
      isLocal,
      todoCount,
    },
  });
});

app.use("/todos", todoRouter);
app.use("/api/todos", todoRouter);

app.get("/", (req, res) => {
  res.json({ message: "Todo API server is running" });
});

async function start() {
  try {
    await checkPortAvailable(PORT);

    console.log(`연결 시도: ${getDatabaseLabel(MONGODB_URI)} (.env)`);
    await mongoose.connect(MONGODB_URI);

    const { host, name } = mongoose.connection;
    const isLocal = ["127.0.0.1", "localhost"].includes(host);

    console.log(`mongodb connected (${host} / ${name})`);
    if (isLocal) {
      console.warn(
        "경고: 로컬 MongoDB에 연결되었습니다. Atlas를 쓰려면 .env의 MONGODB_URI를 확인하세요."
      );
    }

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`DB 확인: http://localhost:${PORT}/health`);
    });
  } catch (err) {
    console.error(err.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
}

start();
