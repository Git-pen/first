import jwt from 'jsonwebtoken';
import config from '../config/env.js';

type Payload = {
  sub: string;
  email: string;
  role: string;
};

export function signToken(payload: Payload, expiresIn = config.jwtExpiresIn) {
  return jwt.sign(payload, config.jwtSecret, { expiresIn });
}
