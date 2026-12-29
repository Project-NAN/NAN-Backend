import express from 'express';
import { connectDB } from './db.js';
import { errorHandler, notFoundHandler } from './middlewares/error-handler.js';
import { createFeedsModule } from './modules/feeds/index.js';
import { createPostsModule } from './modules/posts/index.js';
import { createZonesModule } from './modules/zones/index.js';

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

const zones = createZonesModule({ db });
const feeds = createFeedsModule({ db, zones });
app.use('/posts', createPostsModule({ db, zones, feeds: feeds.service }));
app.use('/feeds', feeds.router);
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
