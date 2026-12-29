export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const invalid = message => new ApiError(400, 'invalid', message);
export const notFound = message => new ApiError(404, 'not_found', message);
