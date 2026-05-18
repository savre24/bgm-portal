import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from './prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'bgm-cyberpunk-secure-tok-key';

export async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

export async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export async function getAdminFromRequest(request) {
  try {
    const cookies = request.cookies;
    const token = cookies.get('admin_token')?.value;

    if (!token) return null;

    const decoded = verifyToken(token);
    if (!decoded || !decoded.adminId) return null;

    const admin = await prisma.admin.findUnique({
      where: { id: decoded.adminId },
    });

    if (!admin) return null;

    return admin;
  } catch (error) {
    console.error('Auth verification error:', error);
    return null;
  }
}

export async function getUserFromRequest(request) {
  try {
    const cookies = request.cookies;
    const token = cookies.get('bgm_user_token')?.value;

    if (!token) return null;

    const decoded = verifyToken(token);
    if (!decoded || !decoded.userId) return null;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user) return null;

    return user;
  } catch (error) {
    console.error('User auth verification error:', error);
    return null;
  }
}
