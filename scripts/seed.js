const db = require('../config/database');
const { Role, Permission } = require('../models/Role');

const waitForDatabase = () => {
  return new Promise((resolve) => {
    const checkReady = () => {
      db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
        if (!err && tables && tables.length > 0) {
          resolve();
        } else {
          setTimeout(checkReady, 100);
        }
      });
    };
    checkReady();
  });
};

const seedDatabase = async () => {
  console.log('Starting database seed...');

  try {
    await waitForDatabase();

    const existingRoles = await Role.findAll();
    if (existingRoles.length > 0) {
      console.log('Database already seeded. Skipping seed process.');
      process.exit(0);
    }

    // Create roles
    const viewerRole = await Role.create('viewer', 'Can only view dashboard data');
    const analystRole = await Role.create('analyst', 'Can view and create records, access insights');
    const adminRole = await Role.create('admin', 'Full system access');

    console.log('Roles created');

    const permissions = [
      { name: 'view:dashboard', description: 'View dashboard' },
      { name: 'view:records', description: 'View financial records' },
      { name: 'create:records', description: 'Create financial records' },
      { name: 'update:records', description: 'Update financial records' },
      { name: 'delete:records', description: 'Delete financial records' },
      { name: 'manage:users', description: 'Manage users' },
      { name: 'manage:roles', description: 'Manage roles and permissions' },
    ];

    const permissionIds = {};
    for (const perm of permissions) {
      const created = await Permission.create(perm.name, perm.description);
      permissionIds[perm.name] = created.id;
    }

    console.log('Permissions created');

    await Role.assignPermissions(viewerRole.id, [
      permissionIds['view:dashboard'],
      permissionIds['view:records'],
    ]);

    await Role.assignPermissions(analystRole.id, [
      permissionIds['view:dashboard'],
      permissionIds['view:records'],
      permissionIds['create:records'],
      permissionIds['update:records'],
      permissionIds['delete:records'],
    ]);

    await Role.assignPermissions(adminRole.id, Object.values(permissionIds));

    console.log('Permissions assigned to roles');

    const User = require('../models/User');

    const adminUser = await User.create(
      'admin@finance.local',
      'admin123456',
      'Admin User',
      'admin'
    );
    console.log('Admin user created (admin@finance.local / admin123456)');

    const analystUser = await User.create(
      'analyst@finance.local',
      'analyst123456',
      'Analyst User',
      'analyst'
    );
    console.log('Analyst user created (analyst@finance.local / analyst123456)');

    const viewerUser = await User.create(
      'viewer@finance.local',
      'viewer123456',
      'Viewer User',
      'viewer'
    );
    console.log('Viewer user created (viewer@finance.local / viewer123456)');

    const FinancialRecord = require('../models/FinancialRecord');

    const today = new Date();
    const dates = [];
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split('T')[0]);
    }

    const incomeCategories = [
      'Salary',
      'Freelance',
      'Bonus',
      'Investment Return',
    ];
    const expenseCategories = [
      'Groceries',
      'Utilities',
      'Transportation',
      'Entertainment',
      'Healthcare',
    ];

    for (let i = 0; i < 5; i++) {
      await FinancialRecord.create(
        analystUser.id,
        5000 + Math.random() * 2000,
        'income',
        incomeCategories[Math.floor(Math.random() * incomeCategories.length)],
        dates[i],
        'Regular income entry'
      );
    }

    for (let i = 0; i < 15; i++) {
      await FinancialRecord.create(
        analystUser.id,
        50 + Math.random() * 500,
        'expense',
        expenseCategories[Math.floor(Math.random() * expenseCategories.length)],
        dates[i],
        'Regular expense entry'
      );
    }

    console.log('Sample financial records created');

    console.log('\nDatabase seeded successfully!\n');
    console.log('Sample Users:');
    console.log('  Admin:   admin@finance.local / admin123456');
    console.log('  Analyst: analyst@finance.local / analyst123456');
    console.log('  Viewer:  viewer@finance.local / viewer123456\n');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
