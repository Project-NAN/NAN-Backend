import { Router } from 'express';
import { ObjectId } from 'mongodb';
import { VALID_STATUSES, VALID_USER_TYPES, User } from '../models/user.js';
import { UserStatus, UserType } from '../models/enums.js';

const router = Router();

router.post('/', async (req, res) => {
  const { display_name, user_type, user_rating, status } = req.body ?? {};

  if (!display_name) {
    return res.status(400).json({ error: 'display_name is required' });
  }

  const resolvedUserType = user_type ?? UserType.REGULAR;
  if (!VALID_USER_TYPES.includes(resolvedUserType)) {
    return res.status(400).json({ error: `user_type must be one of: ${VALID_USER_TYPES.join(', ')}` });
  }

  const resolvedStatus = status ?? UserStatus.ACTIVE;
  if (!VALID_STATUSES.includes(resolvedStatus)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  const doc = new User({ display_name, user_type: resolvedUserType, user_rating, status: resolvedStatus }).toDocument();
  const { insertedId } = await req.app.locals.db.collection('users').insertOne(doc);
  res.status(201).json({ _id: insertedId, ...doc });
});


router.get('/listusers', async (_req, res) => {
  const users = await _req.app.locals.db.collection('users').find().toArray();
  res.json(users);
});


router.get('/:id', async (req, res) => {
  const user = await req.app.locals.db.collection('users').findOne({ _id: new ObjectId(req.params.id) });

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
});


router.patch('/:id', async (req, res) => {
  const { display_name, user_type, user_rating, status } = req.body ?? {};

  if (user_type !== undefined && !VALID_USER_TYPES.includes(user_type)) {
    return res.status(400).json({ error: `user_type must be one of: ${VALID_USER_TYPES.join(', ')}` });
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  const updates = {
    ...(display_name !== undefined && { display_name }),
    ...(user_type !== undefined && { user_type }),
    ...(user_rating !== undefined && { user_rating }),
    ...(status !== undefined && { status }),
    updated_at: new Date(),
  };

  const result = await req.app.locals.db.collection('users').findOneAndUpdate(
    { _id: new ObjectId(req.params.id) },
    { $set: updates },
    { returnDocument: 'after' }
  );

  if (!result) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(result);
});


router.delete('/:id', async (req, res) => {
  const { deletedCount } = await req.app.locals.db.collection('users').deleteOne({ _id: new ObjectId(req.params.id) });

  if (deletedCount === 0) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ message: 'User deleted successfully' });
});


export default router;
