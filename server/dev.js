process.env.DSF_SANDBOX = "1";
process.env.PORT = "8081";
process.env.ALLOWED_ORIGIN = "http://127.0.0.1:8080";
process.env.DSF_API = "http://127.0.0.1:8081";
await import("./index.js");
await import("./static.js");
