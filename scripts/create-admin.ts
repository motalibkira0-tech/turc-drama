import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = process.env.ADMIN_NAME || "مدير الموقع";

  if (!email || !password) {
    console.error("يرجى تحديد ADMIN_EMAIL و ADMIN_PASSWORD في البيئة.");
    console.error("مثال (PowerShell):");
    console.error('$env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_PASSWORD="StrongPass123"; npm run db:seed-admin');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error("كلمة المرور يجب أن تكون 8 أحرف على الأقل.");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.adminUser.upsert({
    where: { email },
    create: { email, name, passwordHash, role: "admin" },
    update: { name, passwordHash, role: "admin" },
  });

  console.log("✅ تم إنشاء/تحديث حساب المدير:");
  console.log({ id: user.id, email: user.email, name: user.name });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
