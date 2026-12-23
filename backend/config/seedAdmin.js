import User from '../models/User.js';

export const seedAdminIfMissing = async () => {
  const existingAdmin = await User.findOne({ role: 'admin' });
  if (existingAdmin) return;

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@rentify.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

  const existingByEmail = await User.findOne({ email: adminEmail });
  if (existingByEmail) {
    existingByEmail.role = 'admin';
    existingByEmail.isVerified = true;
    existingByEmail.verificationStatus = 'Verified';
    existingByEmail.accountStatus = 'Active';
    await existingByEmail.save();
    return;
  }

  await User.create({
    name: 'Rentify Admin',
    email: adminEmail,
    phone: '+91 9000000000',
    password: adminPassword,
    role: 'admin',
    isVerified: true,
    verificationStatus: 'Verified',
    accountStatus: 'Active',
  });

  console.log(`[Seed] Default Admin account ready (${adminEmail})`);
};
