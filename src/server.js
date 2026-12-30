import express from 'express';
import { connectDB } from './db.js';
import { createPostRouter } from './posts/post.routes.js';
import { createFeedRouter } from './feed/feed.routes.js';

const db = await connectDB();
const users = db.collection('users');

const app = express();
app.use(express.json());

app.post('/users', async (req, res) => {
  const { name, email } = req.body ?? {};
  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' });
  }
  const user = { name, email, createdAt: new Date() };
  const { insertedId } = await users.insertOne(user);
  res.status(201).json({ _id: insertedId, ...user });
});

app.get('/users', async (req, res) => {
  res.json(await users.find().toArray());
});

app.use('/posts', createPostRouter(db));
app.use('/feed', createFeedRouter(db));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
