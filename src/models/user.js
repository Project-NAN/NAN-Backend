export const UserStatus = Object.freeze({
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  BANNED: 'banned',
});

export const UserType = Object.freeze({
  REGULAR: 'regular',
  TRUSTED: 'trusted',
});

// Allowed values for the status field — any other value will be rejected
export const VALID_STATUSES = Object.values(UserStatus);

// Allowed values for the user_type field — any other value will be rejected
export const VALID_USER_TYPES = Object.values(UserType);

// Builds a new user document with all required fields and default values.
// This keeps the document shape in one place — if the schema changes,
// you only update it here, not inside the route.
export function createUserDocument({ display_name, user_type, user_rating, status }) {
  const now = new Date();

  return {
    // TODO: When authentication is implemented, replace this auto-generated ObjectId
    // with the UID from your auth provider (e.g., Firebase/Auth0).
    // Example: pass `_id: authUid` here after verifying the token in middleware.
    // For now, MongoDB auto-generates a unique ObjectId for _id.

    display_name,                           // User's display name, e.g. "John Doe"
    user_type: user_type ?? UserType.REGULAR, // Must be 'regular' or 'trusted', defaults to 'regular'
    user_rating: user_rating ?? 0,  // Numeric rating, defaults to 0 if not provided
    status,                         // Must be one of: 'active', 'inactive', 'banned'
    created_at: now,                // Timestamp when the user was first created
    updated_at: now,                // Timestamp of last update (same as created_at on creation)
    last_login_at: null,            // Will be set when user logs in for the first time
  };
}
