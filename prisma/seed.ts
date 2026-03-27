import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();

  await prisma.product.createMany({
    data: [
      { name: "Organic Avocados", description: "Creamy Hass avocados, perfect for toast, salads, and guacamole.", category: "Produce", price: 3.99, image: "🥑", featured: true },
      { name: "Strawberry Basket", description: "Sweet, juicy strawberries picked at peak ripeness.", category: "Produce", price: 4.49, image: "🍓", featured: true },
      { name: "Sourdough Loaf", description: "Freshly baked artisan sourdough with a golden crust.", category: "Bakery", price: 5.25, image: "🍞", featured: true },
      { name: "Farm Eggs", description: "One dozen free-range eggs from local farms.", category: "Dairy & Eggs", price: 6.15, image: "🥚" },
      { name: "Whole Milk", description: "Rich and creamy whole milk, 1 gallon.", category: "Dairy & Eggs", price: 4.19, image: "🥛" },
      { name: "Baby Spinach", description: "Tender baby spinach for smoothies, salads, and sautés.", category: "Produce", price: 3.29, image: "🥬" },
      { name: "Atlantic Salmon Fillet", description: "Fresh premium salmon fillet, ideal for healthy dinners.", category: "Seafood", price: 12.99, image: "🐟" },
      { name: "Italian Pasta", description: "Classic bronze-cut pasta with excellent texture.", category: "Pantry", price: 2.79, image: "🍝" }
    ]
  });
}

main().then(async () => {
  await prisma.$disconnect();
}).catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
