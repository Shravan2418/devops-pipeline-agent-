import {
    pool,
    testDatabaseConnection
} from "./config/database.js";

try {
    const result = await testDatabaseConnection();

    console.log("\nPostgreSQL connection successful!");
    console.log("----------------------------------");

    console.log(JSON.stringify(result, null, 2));

} catch (error) {
    console.error("\nPostgreSQL connection failed!");
    console.error("Error:", error.message);

    process.exitCode = 1;

} finally {
    await pool.end();
}
