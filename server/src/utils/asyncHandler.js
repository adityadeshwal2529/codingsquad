// Async controllers ko wrap karta hai taaki har jagah try/catch na likhna pade.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);