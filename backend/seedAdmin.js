
require("dotenv").config();
const mongoose   = require("mongoose");
const AdminModel = require("./models/Admin");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  const email = process.env.EMAIL; 
  const existing = await AdminModel.findOne({ email });

  if (existing) {
    await mongoose.disconnect();
    process.exit(0);
  } else {
    await AdminModel.create({
      name:     "Admin",
      email,
      verified: true,
    });
  }

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
