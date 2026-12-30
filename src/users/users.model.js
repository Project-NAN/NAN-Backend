import { UserStatus, UserType } from './users.enums.js';

export const VALID_STATUSES = Object.values(UserStatus);
export const VALID_USER_TYPES = Object.values(UserType);

/**
 * Represents a user in the system.
 * All fields are private — access them via getters and mutate via dedicated methods.
 */
export class User {
  #display_name;
  #user_type;
  #user_rating;
  #status;
  #created_at;
  #updated_at;
  #last_login_at;

  /**
   * Creates a new User instance with validated and defaulted fields.
   *
   * @param {object} params
   * @param {string}  params.display_name - Required. The user's display name (non-empty string).
   * @param {string} [params.user_type]   - Optional. One of UserType values. Defaults to UserType.REGULAR.
   * @param {number} [params.user_rating] - Optional. Non-negative number. Defaults to 0.
   * @param {string} [params.status]      - Optional. One of UserStatus values. Defaults to UserStatus.ACTIVE.
   *
   * @throws {Error} If display_name is missing or not a non-empty string.
   * @throws {Error} If user_type is provided but not a valid UserType value.
   * @throws {Error} If status is provided but not a valid UserStatus value.
   * @throws {Error} If user_rating is provided but is not a non-negative number.
   */
  constructor({ display_name, user_type, user_rating, status }) {
    if (!display_name || typeof display_name !== 'string' || !display_name.trim()) {
      throw new Error('display_name is required and must be a non-empty string');
    }

    const resolvedType = user_type ?? UserType.REGULAR;
    if (!VALID_USER_TYPES.includes(resolvedType)) {
      throw new Error(`user_type must be one of: ${VALID_USER_TYPES.join(', ')}`);
    }

    const resolvedStatus = status ?? UserStatus.ACTIVE;
    if (!VALID_STATUSES.includes(resolvedStatus)) {
      throw new Error(`status must be one of: ${VALID_STATUSES.join(', ')}`);
    }

    if (user_rating !== undefined && (typeof user_rating !== 'number' || user_rating < 0)) {
      throw new Error('user_rating must be a non-negative number');
    }

    const now = new Date();
    this.#display_name = display_name.trim();
    this.#user_type = resolvedType;
    this.#user_rating = user_rating ?? 0;
    this.#status = resolvedStatus;
    this.#created_at = now;
    this.#updated_at = now;
    this.#last_login_at = null;
  }

  /** @returns {string} The user's display name. */
  get display_name()   { return this.#display_name; }

  /** @returns {string} The user's type (e.g. 'regular', 'trusted', 'business'). */
  get user_type()      { return this.#user_type; }

  /** @returns {number} The user's numeric rating. */
  get user_rating()    { return this.#user_rating; }

  /** @returns {string} The user's status (e.g. 'active', 'inactive', 'banned'). */
  get status()         { return this.#status; }

  /** @returns {Date} Timestamp when the user was created. */
  get created_at()     { return this.#created_at; }

  /** @returns {Date} Timestamp of the last update to this user. */
  get updated_at()     { return this.#updated_at; }

  /** @returns {Date|null} Timestamp of last login, or null if the user has never logged in. */
  get last_login_at()  { return this.#last_login_at; }

  /**
   * Changes the user's type to a new valid value and refreshes updated_at.
   *
   * @param {string} newType - Must be one of the valid UserType values.
   * @returns {void}
   * @throws {Error} If newType is not a valid UserType value.
   */
  changeUserType(newType) {
    if (!VALID_USER_TYPES.includes(newType)) {
      throw new Error(`Invalid user type: "${newType}". Must be one of: ${VALID_USER_TYPES.join(', ')}`);
    }
    this.#user_type = newType;
    this.#updated_at = new Date();
  }

  /**
   * Serializes the user into a plain object suitable for MongoDB insertion.
   * Required because private class fields (#) are not enumerable and won't be
   * picked up by MongoDB's driver or object spread.
   *
   * @returns {{ display_name: string, user_type: string, user_rating: number,
   *             status: string, created_at: Date, updated_at: Date, last_login_at: Date|null }}
   */
  toDocument() {
    return {
      display_name:  this.#display_name,
      user_type:     this.#user_type,
      user_rating:   this.#user_rating,
      status:        this.#status,
      created_at:    this.#created_at,
      updated_at:    this.#updated_at,
      last_login_at: this.#last_login_at,
    };
  }
}
