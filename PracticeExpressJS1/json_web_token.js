const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
const PORT = 5173;
const secretKey = 'abd';

// Json Web Token is a secure way to transmit/send the json data as an information between two parties.
// part1: header(Token MetaData)
// part2: payload (actual data)
// part3: signature ( header + payload + secret key ka hash create ki jati hai that are signed(secure krega)

// JWT is used in Authentication to protect the route of application

app.post('/login', (req, res) => {
    const user = {
        username: 'Abdullah',
        email: 'abdullah2@gmail.com'
    };
    // create an hash
    const token = jwt.sign({ user }, secretKey, { expiresIn: '500s' });
    res.json({ token });
})

const verifyToken = (req, res, next) => {
    const bearerHeader = req.headers['authorization'];
    if (bearerHeader) {
        const token = bearerHeader.split(" ")[1];
        req.token = token;
        next();
    } else {
        // 403 -> Unauthorized user
        res.status(403).json({ result: 'Token is invalid' })
    }
}

app.post('/protected', verifyToken, (req, res) => {
    jwt.verify(req.token, secretKey, (err, authData) => {
        if (err) {
            return res.status(403).json({ result: 'Unauthorized User!' });
        } 
        
        // match the token
        res.json({
            message: 'You are an Authorized User',
            authData
        });
    })
})
const startServer = async () => {

    app.listen(PORT, () => {
        console.log(`Server is responding on port https://localhost:${PORT}:...`);
    });
}

startServer().catch((error) => {
    console.error('Application startup failed:', error);
    process.exitCode = 1;
});

// Search for `verifyToken|/protected|jsonwebtoken|jwt.sign`

// ## Errors and issues

// The file has no JavaScript syntax errors, but it contains a functional bug:

// - **The protected route does not use `verifyToken`**
//   - `json_web_token.js` declares `/protected`.
//   - The `req.token` value is never assigned because `verifyToken` is not passed to the route.

// It should be:

// ```javascript
// app.post('/protected', verifyToken, (req, res) => {
//     jwt.verify(req.token, secretKey, (err, authData) => {
//         if (err) {
//             return res.status(403).json({
//                 result: 'Unauthorized User!'
//             });
//         }

//         res.json({
//             message: 'You are an Authorized User',
//             authData
//         });
//     });
// });
// ```

// Other issues:

// - `mongoose` is imported at `json_web_token.js`, but it is not used in this file.
// - The secret key at `json_web_token.js` is too weak and should not be written directly in production code.
// - The database connection is unnecessary for this JWT example.
// - The login route always creates a token. It does not validate an actual username or password.
// - The server URL at `json_web_token.js` is logged incorrectly:

// ```javascript
// console.log(`Server is running on http://localhost:${PORT}`);
// ```

// - The database file contains a real database credential. Rotate that credential and move it into an environment variable.

// ## Line-by-line explanation

// ### 1. `const express = require('express');`

// Loads Express. Express provides the server and route methods such as `app.post()`.

// ### 2. `const mongoose = require('mongoose');`

// Loads Mongoose. It is unnecessary because this file does not interact directly with MongoDB.

// ### 3. `const jwt = require('jsonwebtoken');`

// Loads the `jsonwebtoken` package.

// JWT is used to prove that a request contains a valid, previously issued token.

// ### 4. `const connectDB = require('./db/db_connection');`

// Imports the database connection function from `db_connection.js`.

// ### 5. `const app = express();`

// Creates an Express application.

// ### 6. `const PORT = 5173;`

// Sets the server port.

// ### 7. `const secretKey = 'abd';`

// Creates the secret used to sign and verify JWTs.

// It must:

// - Be long and random.
// - Be stored in an environment variable.
// - Never be shared with the client.

// JWT protects against modification by an attacker, but it does not encrypt the token payload.

// ## JWT structure

// ```text
// header.payload.signature
// ```

// - **Header:** describes the signing algorithm and token type.
// - **Payload:** contains data such as the user.
// - **Signature:** proves the token was created using the secret key.

// An attacker can read the payload, so sensitive values must not be placed inside it.

// ## Login route

// ```javascript
// app.post('/login', (req, res) => {
// ```

// Defines a `POST` endpoint at `/login`.

// ```javascript
// const user = {
//     username: 'Abdullah',
//     email: 'abdullah2@gmail.com'
// };
// ```

// Creates sample user data.

// In a real application, this data should come from database verification and a validated password.

// ```javascript
// const token = jwt.sign({ user }, secretKey, { expiresIn: '500s' });
// ```

// Creates the signed token.

// The payload will contain:

// ```javascript
// {
//     user: {
//         username: 'Abdullah',
//         email: 'abdullah2@gmail.com'
//     },
//     iat: 123456789,
//     exp: 123457289
// }
// ```

// - `iat` means issued at.
// - `exp` means expires at.
// - `500s` means 500 seconds.

// ```javascript
// res.json({ token });
// ```

// Sends the token as JSON:

// ```json
// {
//     "token": "eyJhbGci..."
// }
// ```

// ```javascript
// })
// ```

// Closes the login route.

// ## Token middleware

// ```javascript
// const verifyToken = (req, res, next) => {
// ```

// Creates middleware that checks for an authorization token.

// Middleware receives:

// - `req`: request
// - `res`: response
// - `next`: function that continues to the next middleware or route

// ```javascript
// const bearerHeader = req.headers['authorization'];
// ```

// Reads the `Authorization` header.

// The standard format is:

// ```text
// Authorization: Bearer <token>
// ```

// ```javascript
// if (bearerHeader) {
// ```

// Checks whether an authorization header exists.

// ```javascript
// const token = bearerHeader.split(" ")[1];
// ```

// Splits `Bearer <token>` and takes the token at index `1`.

// It only works reliably with exactly:

// ```text
// Bearer your-token
// ```

// A safer implementation would verify the prefix:

// ```javascript
// const [scheme, token] = bearerHeader?.split(' ') ?? [];

// if (scheme !== 'Bearer' || !token) {
//     return res.status(403).json({
//         result: 'Token is invalid'
//     });
// }

// req.token = token;
// next();
// ```

// ```javascript
// req.token = token;
// ```

// Stores the extracted token on the request.

// ```javascript
// next();
// ```

// Allows Express to continue to the protected route.

// ```javascript
// } else {
// ```

// Runs when no authorization header exists.

// ```javascript
// res.status(403).json({ result: 'Token is invalid' })
// ```

// Returns HTTP status `403` and an error message.

// Although `403` means forbidden, a missing or invalid token would usually use `401 Unauthorized`.

// ```javascript
// }
// ```

// Closes the conditional.

// ```javascript
// }
// ```

// Closes the middleware.

// ## Protected route

// ```javascript
// app.post('/protected', (req, res) => {
// ```

// Currently, this route is registered at `/protected` but does not execute `verifyToken`.

// ```javascript
// jwt.verify(req.token, secretKey, (err, authData) => {
// ```

// Attempts to:

// - Read `req.token`.
// - Verify it using `secretKey`.
// - Return an error or the decoded payload.

// ```javascript
// if (err) {
// ```

// Runs if the token is missing, expired, incorrectly signed, or malformed.

// ```javascript
// res.status(403).json({ result: 'Unauthorized User!' });
// ```

// Returns a forbidden response.

// ```javascript
// } else {
// ```

// Runs only if verification succeeds.

// ```javascript
// res.json({
//     message: 'You are an Authorized User',
//     authData
// });
// ```

// Returns the success message and decoded JWT payload.

// `authData` contains the `user` object and JWT timestamps.

// ## Server startup

// ```javascript
// const startServer = async () => {
// ```

// Creates an asynchronous startup function.

// ```javascript
// await connectDB();
// ```

// Waits for the database connection.

// However, `db_connection.js` catches connection errors instead of throwing them, so this does not stop server startup after a database failure.

// ```javascript
// app.listen(PORT, () => {
// ```

// Starts Express on port `5173`.

// ```javascript
// console.log(`Server is responding on port https://localhost:${PORT}:...`);
// ```

// Logs a malformed URL. It should be:

// ```javascript
// console.log(`Server is running on http://localhost:${PORT}`);
// ```

// ```javascript
// });
// ```

// Ends the listen callback.

// ```javascript
// }
// ```

// Ends `startServer`.

// ```javascript
// startServer().catch((error) => {
// ```

// Starts the server and catches any startup exception.

// ```javascript
// console.error('Application startup failed:', error);
// ```

// Logs the startup error.

// ```javascript
// process.exitCode = 1;
// ```

// Sets a failed process exit code without immediately terminating the process.

// ## Testing after fixing the route

// Start the server:

// ```bash
// node json_web_token.js
// ```

// Request a token:

// ```bash
// curl -X POST http://localhost:5173/login
// ```

// Copy the returned token and send:

// ```bash
// curl -X POST http://localhost:5173/protected ^
//   -H "Authorization: Bearer <token>"
// ```

// Windows PowerShell uses backticks rather than `^` for line continuation, but the header itself is the important part.
