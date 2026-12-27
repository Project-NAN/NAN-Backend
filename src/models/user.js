import { UserStatus, UserType } from './enums.js';

export const VALID_STATUSES = Object.values(UserStatus);
export const VALID_USER_TYPES = Object.values(UserType);

export class User {
  #display_name;
  #user_type;
  #user_rating;
  #status;
  #created_at;
  #updated_at;
  #last_login_at;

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

  get display_name()   { return this.#display_name; }
  get user_type()      { return this.#user_type; }
  get user_rating()    { return this.#user_rating; }
  get status()         { return this.#status; }
  get created_at()     { return this.#created_at; }
  get updated_at()     { return this.#updated_at; }
  get last_login_at()  { return this.#last_login_at; }

  changeUserType(newType) {
    if (!VALID_USER_TYPES.includes(newType)) {
      throw new Error(`Invalid user type: "${newType}". Must be one of: ${VALID_USER_TYPES.join(', ')}`);
    }
    this.#user_type = newType;
    this.#updated_at = new Date();
  }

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
