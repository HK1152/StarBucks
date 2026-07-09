
require("dotenv").config();
const mongoose = require("mongoose");
const Product  = require("./models/Product");


const CORRECT_ITEMS = {

  "Belgium Chocolate Latte":              ["hot"],
  "Blonde Almond Latte":                  ["hot"],
  "Caffe Americano":                      ["hot"],
  "Cappuccino":                           ["hot"],
  "Hazelnut Oat Cortado":                 ["hot"],
  "Honey Almond Flat White":              ["hot"],
  "Short Double Blonde Vanilla":          ["hot"],
  "White Chocolate Mocha":                ["hot"],


  "Alphonso Mango Cold Brew":             ["cold"],
  "Alphonso Mango Frappuccino":           ["cold"],
  "Belgium Chocolate Frappuccino":        ["cold"],
  "Brown Sugar Cinnamon Iced Shaken Espresso": ["cold"],
  "Caramel Frappuccino":                  ["cold"],
  "Caramel Java Chip Frappuccino":        ["cold"],
  "Cold Coffee":                          ["cold"],
  "Double Chocolate Chip Frappuccino":    ["cold"],
  "Green Tea Cream Frappuccino":          ["cold"],
  "Hazelnut Oat Iced Shaken Espresso":    ["cold"],
  "Iced Belgium Chocolate Latte":         ["cold"],
  "Iced Mango Matcha":                    ["cold"],
  "Java Chip Frappuccino":                ["cold"],
  "Lychee Raspberry Refresher":           ["cold"],
  "Sparkling Pineapple Cold Brew":        ["cold"],
  "Strawberry Acai Lemonade":             ["cold"],
  "Strawberry Milkshake":                 ["cold"],
  "Tall Iced Shaken Espresso with Vanilla": ["cold"],
  "Valencia Orange Peach Refresher":      ["cold"],
  "Vanilla Cream Frappuccino":            ["cold"],
  "Vanilla Milkshake":                    ["cold"],


  "Avocado Salsa Sandwich":               ["veg"],
  "Classic Korean Bun":                   ["veg"],
  "Green Mango Veggie Wrap":              ["veg"],
  "Hawaiian Veg Club Sandwich":           ["veg"],
  "Macaroni Bunny Chow":                  ["veg"],
  "Mango Passion Fruit Cheesecake":       ["veg"],
  "Mango Sando":                          ["veg"],
  "Mango Swiss Roll":                     ["veg"],
  "Mango Velvet Cake":                    ["veg"],
  "Paneer Tikka Sandwich":                ["veg"],
  "Spinach & Corn Sandwich":              ["veg"],
  "Strawberry Burst Bites":               ["veg"],
  "Tofu Spinach Croissant Sandwich":      ["veg"],


  "Black Rollerball Pen":                 ["veg"],
  "Cup Daily Planner":                    ["veg"],
  "Large Stationary Pouch":               ["veg"],
  "Magnetic Bookmarks":                   ["veg"],
  "Small Stationary Pouch":               ["veg"],
  "Sticker Sheets":                       ["veg"],
  "Summer Resort PL Cold Cup 591ml":      ["veg"],
  "Summer Resort WTBL 500ml":             ["veg"],
  "Summer Wave PL Cold Cup 710ml":        ["veg"],
};

async function fix() {
  await mongoose.connect(process.env.MONGO_URI);

  const products = await Product.find();

  for (const p of products) {
    const correct = CORRECT_ITEMS[p.name];
    if (!correct) {

      let autoFix;
      const cat = p.category?.toLowerCase() || "";
      if (cat.startsWith("drinks")) {

        const isHot = ["espresso", "latte", "cortado", "flat white", "mocha", "americano", "cappuccino"]
          .some(k => cat.includes(k));
        autoFix = isHot ? ["hot"] : ["cold"];
      } else if (cat.startsWith("food")) {
        autoFix = ["veg"];
      } else {
        autoFix = ["veg"];
      }
      await Product.updateOne({ _id: p._id }, { item: autoFix });
      continue;
    }

    const current = Array.isArray(p.item) ? p.item : [p.item];
    const same    = JSON.stringify(current.sort()) === JSON.stringify([...correct].sort());
    if (same) continue;

    await Product.updateOne({ _id: p._id }, { item: correct });
  }

  await mongoose.disconnect();
  process.exit(0);
}

fix().catch(err => { console.error(err); process.exit(1); });
