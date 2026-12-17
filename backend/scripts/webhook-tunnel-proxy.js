import http from "node:http";

const BACKEND_HOST = "127.0.0.1";
const BACKEND_PORT = 5000;
const PROXY_PORT = 5001;

const server = http.createServer((req, res) => {
    if (req.method !== "POST" || req.url !== "/github") {
        res.writeHead(404, {
            "Content-Type": "application/json"
        });
        res.end(JSON.stringify({
            success: false,
            message: "Not found."
        }));
        return;
    }

    const upstream = http.request({
        hostname: BACKEND_HOST,
        port: BACKEND_PORT,
        path: "/api/webhooks/github",
        method: "POST",
        headers: {
            ...req.headers,
            host: `${BACKEND_HOST}:${BACKEND_PORT}`,
            connection: "close"
        }
    }, (backendResponse) => {
        res.writeHead(
            backendResponse.statusCode || 502,
            backendResponse.headers
        );
        backendResponse.pipe(res);
    });

    upstream.on("error", (error) => {
        console.error("Backend proxy error:", error.message);

        if (!res.headersSent) {
            res.writeHead(502, {
                "Content-Type": "application/json"
            });
        }

        res.end(JSON.stringify({
            success: false,
            message: "Webhook backend unavailable."
        }));
    });

    req.on("aborted", () => upstream.destroy());
    req.pipe(upstream);
});

server.listen(PROXY_PORT, "127.0.0.1", () => {
    console.log("DeploySage restricted webhook proxy started.");
    console.log("Listening: http://127.0.0.1:5001");
    console.log("Allowed endpoint: POST /github");
});
