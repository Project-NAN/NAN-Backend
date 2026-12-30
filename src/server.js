import express from 'express';
import { connectDB } from './db.js';
import usersRouter from './users/users.routes.js';

const app = express();

// Middleware to parse incoming JSON request bodies
app.use(express.json());

// Connect to MongoDB and store the db instance in app.locals
// so all routes can access it via req.app.locals.db
const db = await connectDB();
app.locals.db = db;

// Mount the users router — all routes inside it are prefixed with /users
app.use('/users', usersRouter);

// Start the server on the port defined in .env, or fallback to 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
