// Kisi bhi controller se `throw new AppError("message", 404)` karo,
// error handler automatically sahi response bhej dega.
// errorCode (optional) frontend ko `code` field mein milta hai, jaise "TEAM_FULL".
export class AppError extends Error {
  constructor(message, statusCode = 500, details = undefined, errorCode = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.errorCode = errorCode;
    this.isOperational = true;
  }
}
