import {
    createHmac,
    timingSafeEqual
} from "node:crypto";

/**
 * Verify incoming GitHub webhook signatures.
 */
export const verifyGithubWebhook = (req, res, next) => {
    try {
        const secret = process.env.GITHUB_WEBHOOK_SECRET;

        // Ensure webhook secret is configured
        if (!secret) {
            console.error("GitHub webhook secret is missing.");

            return res.status(500).json({
                success: false,
                message: "Webhook verification is not configured."
            });
        }

        // Retrieve GitHub signature header
        const signature = req.get("x-hub-signature-256");

        if (
            !signature ||
            !/^sha256=[a-f0-9]{64}$/i.test(signature)
        ) {
            return res.status(403).json({
                success: false,
                message: "Missing or invalid webhook signature."
            });
        }

        // Original request body must be a Buffer
        if (!Buffer.isBuffer(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Raw webhook request body is required."
            });
        }

        // Calculate expected HMAC-SHA256 signature
        const expectedSignature = createHmac("sha256", secret)
            .update(req.body)
            .digest();

        // Convert received signature into bytes
        const receivedSignature = Buffer.from(
            signature.slice("sha256=".length),
            "hex"
        );

        // Secure constant-time signature comparison
        if (
            receivedSignature.length !== expectedSignature.length ||
            !timingSafeEqual(receivedSignature, expectedSignature)
        ) {
            return res.status(403).json({
                success: false,
                message: "Webhook signature verification failed."
            });
        }

        console.log("GitHub webhook signature verified.");

        next();

    } catch (error) {
        console.error("Webhook verification error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Webhook verification failed."
        });
    }
};
