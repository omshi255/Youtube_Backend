export function validate(schema) {
  return async (req, res, next) => {
    try {
      const data = ['GET','DELETE'].includes(req.method) ? req.query : req.body;
      const value = await schema.validateAsync(data, { abortEarly: false, stripUnknown: true });
      if (['GET','DELETE'].includes(req.method)) req.query = value;
      else req.body = value;
      next();
    } catch (err) {
      err.statusCode = 422;
      next(err);
    }
  };
}
