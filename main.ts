import scheduler from "./src/scheduler";
import type { ApertureLabsData, EmployeeLabour, LabourHours } from "./types";

const DATA_FILE = new URL("./data/apertureLabsClocks.json", import.meta.url);

async function loadLabourHours(): Promise<LabourHours> {
  const raw = Bun.file(DATA_FILE);
  const text = await raw.text();
  const data = JSON.parse(text) as ApertureLabsData;
  const labour = scheduler(data.clocks);
  const byId = new Map(data.employees.map((e) => [e.id, e]));

  return labour.map((row) => {
    const emp = byId.get(row.employee_id);
    return {
      ...row,
      first_name: emp?.first_name ?? "",
      last_name: emp?.last_name ?? null,
    } satisfies EmployeeLabour;
  });
}

let labourHours: LabourHours | null = null;

async function getLabourHours(): Promise<LabourHours> {
  if (!labourHours) labourHours = await loadLabourHours();
  return labourHours;
}

const server = Bun.serve({
  port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/api/labour_hours") {
      const data = await getLabourHours();
      return Response.json(data, {
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url.pathname === "/favicon.ico") {
      return new Response(null, { status: 204 });
    }

    if (url.pathname.startsWith("/assets/")) {
      const assetPath = url.pathname.slice(1);
      const assetFile = new URL(assetPath, import.meta.url);
      const f = Bun.file(assetFile);
      if (await f.exists()) {
        return new Response(f, {
          headers: {
            "Content-Type": assetPath.endsWith(".svg")
              ? "image/svg+xml"
              : "application/octet-stream",
          },
        });
      }
    }

    const path = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    const file = new URL(path, new URL("public/", import.meta.url));
    const f = Bun.file(file);
    if (await f.exists()) {
      const contentType =
        path.endsWith(".html")
          ? "text/html"
          : path.endsWith(".js")
            ? "application/javascript"
            : path.endsWith(".css")
              ? "text/css"
              : path.endsWith(".svg")
                ? "image/svg+xml"
                : "application/octet-stream";
      return new Response(f, { headers: { "Content-Type": contentType } });
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Server at http://localhost:${server.port}`);
