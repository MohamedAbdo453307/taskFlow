const jwt = require("jsonwebtoken");
exports.generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};
exports.verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
exports.extractToken = (req) => {
  const headers = req.headers.authorization || req.headers.Authorization;
  const token = headers?.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1]
    : null;
  return token;
};
