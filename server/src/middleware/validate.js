// Zod schema se req.body check karta hai. Fail hone pe errorHandler 400 bhejta hai.
export const validate = (schema) => (req, _res, next) => {
  req.body = schema.parse(req.body);
  next();
};