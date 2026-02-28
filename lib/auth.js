import User from '@/models/User';

export async function getUserFromToken(request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader) return null;

  const email = authHeader.split(' ')[1];
  if (!email) return null;

  try {
    const user = await User.findOne({ email }).select('-password');
    return user;
  } catch (error) {
    return null;
  }
}
