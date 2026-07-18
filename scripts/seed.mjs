import 'dotenv/config';
import crypto from 'crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not defined in .env');
}

const ADMIN_EMAIL = 'arsalar286@gmail.com';
const USER_EMAIL = 'seeduser@mythicgpu.org';

function generatePassword() {
  return crypto.randomBytes(9).toString('base64url');
}

async function upsertSeedAccount({ name, email, role, gender }) {
  const password = generatePassword();
  const withdrawPassword = generatePassword();
  const hashedPassword = await bcrypt.hash(password, 10);

  const users = mongoose.connection.collection('users');
  await users.updateOne(
    { email },
    {
      $set: {
        name,
        email,
        password: hashedPassword,
        withdrawPassword,
        gender,
        role,
        level: 'intern',
        trainingDone: [],
        otpVerified: true,
        invitationCode: '',
        updatedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true }
  );

  return { email, password, withdrawPassword };
}

async function main() {
  await mongoose.connect(MONGODB_URI);

  const admin = await upsertSeedAccount({
    name: 'Admin',
    email: ADMIN_EMAIL,
    role: 'admin',
    gender: 'male',
  });

  const user = await upsertSeedAccount({
    name: 'Seed User',
    email: USER_EMAIL,
    role: 'user',
    gender: 'male',
  });

  console.log('\nSeed accounts created/updated:\n');
  console.log('Admin  ->', 'email:', admin.email, '| password:', admin.password, '| withdrawPassword:', admin.withdrawPassword);
  console.log('User   ->', 'email:', user.email, '| password:', user.password, '| withdrawPassword:', user.withdrawPassword);

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
