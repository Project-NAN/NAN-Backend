import { Router } from 'express';
import { ObjectId } from 'mongodb';
import { VALID_STATUSES, VALID_USER_TYPES, User } from '../models/user.js';
import { UserStatus, UserType } from '../models/enums.js';

const router = Router();

/**
 * @route   POST /users
 * @desc    Creates a new user with the provided details.
 *
 * @body    {string}  display_name        - Required. The user's display name.
 * @body    {string}  [user_type]         - Optional. One of: 'regular', 'trusted', 'business'. Defaults to 'regular'.
 * @body    {number}  [user_rating]       - Optional. Non-negative numeric rating. Defaults to 0.
 * @body    {string}  [status]            - Optional. One of: 'active', 'inactive', 'banned'. Defaults to 'active'.
 *
 * @returns {201} { _id, display_name, user_type, user_rating, status, created_at, updated_at, last_login_at }
 * @returns {400} { error } — If display_name is missing or any field has an invalid value.
 */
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

  if (user_rating !== undefined && (typeof user_rating !== 'number' || user_rating < 0)) {
    return res.status(400).json({ error: 'user_rating must be a non-negative number' });
  }

  const doc = new User({ display_name, user_type: resolvedUserType, user_rating, status: resolvedStatus }).toDocument();
  const { insertedId } = await req.app.locals.db.collection('users').insertOne(doc);
  res.status(201).json({ _id: insertedId, ...doc });
});


/**
 * @route   GET /users/listusers
 * @desc    Retrieves all users from the database.
 *
 * @returns {200} Array of user documents: [{ _id, display_name, user_type, user_rating, status, created_at, updated_at, last_login_at }]
 */
router.get('/listusers', async (_req, res) => {
  const users = await _req.app.locals.db.collection('users').find().toArray();
  res.json(users);
});


/**
 * @route   GET /users/:id
 * @desc    Retrieves a single user by their MongoDB ObjectId.
 *
 * @param   {string} id - MongoDB ObjectId of the user (URL parameter).
 *
 * @returns {200} { _id, display_name, user_type, user_rating, status, created_at, updated_at, last_login_at }
 * @returns {404} { error } — If no user exists with the given id.
 */
router.get('/:id', async (req, res) => {
  const user = await req.app.locals.db.collection('users').findOne({ _id: new ObjectId(req.params.id) });

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
});


/**
 * @route   PATCH /users/:id
 * @desc    Updates one or more fields of an existing user. Only provided fields are updated;
 *          updated_at is always refreshed automatically.
 *
 * @param   {string}  id                  - MongoDB ObjectId of the user (URL parameter).
 *
 * @body    {string}  [display_name]      - Optional. New display name.
 * @body    {string}  [user_type]         - Optional. One of: 'regular', 'trusted', 'business'.
 * @body    {number}  [user_rating]       - Optional. New numeric rating.
 * @body    {string}  [status]            - Optional. One of: 'active', 'inactive', 'banned'.
 *
 * @returns {200} Updated user document: { _id, display_name, user_type, user_rating, status, created_at, updated_at, last_login_at }
 * @returns {400} { error } — If user_type or status has an invalid value, or user_rating is negative/non-numeric.
 * @returns {404} { error } — If no user exists with the given id.
 */
router.patch('/:id', async (req, res) => {
  const { display_name, user_type, user_rating, status } = req.body ?? {};

  if (user_type !== undefined && !VALID_USER_TYPES.includes(user_type)) {
    return res.status(400).json({ error: `user_type must be one of: ${VALID_USER_TYPES.join(', ')}` });
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  if (user_rating !== undefined && (typeof user_rating !== 'number' || user_rating < 0)) {
    return res.status(400).json({ error: 'user_rating must be a non-negative number' });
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


/**
 * @route   DELETE /users/:id
 * @desc    Permanently deletes a user by their MongoDB ObjectId.
 *
 * @param   {string} id - MongoDB ObjectId of the user (URL parameter).
 *
 * @returns {200} { message: 'User deleted successfully' }
 * @returns {404} { error } — If no user exists with the given id.
 */
router.delete('/:id', async (req, res) => {
  const { deletedCount } = await req.app.locals.db.collection('users').deleteOne({ _id: new ObjectId(req.params.id) });

  if (deletedCount === 0) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ message: 'User deleted successfully' });
});


export default router;
