export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        code: 'INVALID_BODY',
        message: 'Check the submitted fields.',
        fields: result.error.issues.map((issue) => issue.path.join('.')),
      });
    }
    req.body = result.data;
    next();
  };
}
