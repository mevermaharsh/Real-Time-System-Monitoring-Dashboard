const express = require("express");
const cors = require("cors");
const si = require("systeminformation");
const { exec } = require("child_process");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/system", async (req, res) => {
  const load = await si.currentLoad();
  const cpu = await si.cpu();
  const mem = await si.mem();
  const disks = await si.fsSize();

  res.json({
    cpuUsage: load.currentLoad,
    threads: cpu.cores,
    speed: cpu.speed,
    memory: {
      total: mem.total,
      used: mem.used
    },
    disk: disks[0] || {}
  });
});

app.get("/processes", async (req, res) => {
  const data = await si.processes();

  const list = data.list.slice(0, 20).map(p => ({
    pid: p.pid,
    name: p.name,
    cpu: Number(p.cpu.toFixed(2)),
    memory: Number((p.memRss / 1024 / 1024).toFixed(2)),
    state: p.state || "unknown"
  }));

  res.json(list);
});

app.post("/kill", (req, res) => {
  const { pid } = req.body;

  exec(`taskkill /PID ${pid} /F`, (err) => {
    if (err) return res.status(500).send("Failed");
    res.send("Killed");
  });
});

app.listen(5000, () => console.log("Server running on port 5000"));

