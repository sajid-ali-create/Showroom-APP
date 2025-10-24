// Referenced from blueprint: javascript_database
import {
  cars,
  customers,
  sales,
  purchases,
  payments,
  expenses,
  carImages,
  type Car,
  type Customer,
  type Sale,
  type Purchase,
  type Payment,
  type Expense,
  type CarImage,
  type InsertCar,
  type InsertCustomer,
  type InsertSale,
  type InsertPurchase,
  type InsertPayment,
  type InsertExpense,
  type InsertCarImage,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Cars
  getCars(status?: string): Promise<Car[]>;
  getCarById(id: string): Promise<Car | undefined>;
  createCar(car: InsertCar): Promise<Car>;
  updateCar(id: string, car: Partial<InsertCar>): Promise<Car | undefined>;
  deleteCar(id: string): Promise<void>;

  // Customers
  getCustomers(): Promise<Customer[]>;
  getCustomerById(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<void>;

  // Sales
  getSales(): Promise<any[]>;
  getSaleById(id: string): Promise<any | undefined>;
  createSale(sale: InsertSale): Promise<Sale>;
  updateSale(id: string, sale: Partial<InsertSale>): Promise<Sale | undefined>;

  // Purchases
  getPurchases(): Promise<any[]>;
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;

  // Payments
  getPayments(): Promise<any[]>;
  getPaymentsBySaleId(saleId: string): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;

  // Expenses
  getExpenses(): Promise<Expense[]>;
  createExpense(expense: InsertExpense): Promise<Expense>;

  // Car Images
  getCarImages(carId: string): Promise<CarImage[]>;
  createCarImage(image: InsertCarImage): Promise<CarImage>;
  deleteCarImage(id: string): Promise<void>;

  // Dashboard Stats
  getDashboardStats(): Promise<any>;

  // Reports
  getReportsSummary(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // Cars
  async getCars(status?: string): Promise<Car[]> {
    if (status && status !== "all") {
      return await db.select().from(cars).where(eq(cars.status, status)).orderBy(desc(cars.createdAt));
    }
    return await db.select().from(cars).orderBy(desc(cars.createdAt));
  }

  async getCarById(id: string): Promise<Car | undefined> {
    const [car] = await db.select().from(cars).where(eq(cars.id, id));
    return car || undefined;
  }

  async createCar(car: InsertCar): Promise<Car> {
    const [newCar] = await db.insert(cars).values(car).returning();
    return newCar;
  }

  async updateCar(id: string, car: Partial<InsertCar>): Promise<Car | undefined> {
    const [updated] = await db.update(cars).set(car).where(eq(cars.id, id)).returning();
    return updated || undefined;
  }

  async deleteCar(id: string): Promise<void> {
    await db.delete(cars).where(eq(cars.id, id));
  }

  // Customers
  async getCustomers(): Promise<Customer[]> {
    return await db.select().from(customers).orderBy(desc(customers.createdAt));
  }

  async getCustomerById(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer || undefined;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const [updated] = await db.update(customers).set(customer).where(eq(customers.id, id)).returning();
    return updated || undefined;
  }

  async deleteCustomer(id: string): Promise<void> {
    await db.delete(customers).where(eq(customers.id, id));
  }

  // Sales
  async getSales(): Promise<any[]> {
    const salesData = await db
      .select({
        sale: sales,
        car: cars,
        customer: customers,
      })
      .from(sales)
      .leftJoin(cars, eq(sales.carId, cars.id))
      .leftJoin(customers, eq(sales.customerId, customers.id))
      .orderBy(desc(sales.saleDate));

    return salesData.map((row) => ({
      ...row.sale,
      car: row.car,
      customer: row.customer,
    }));
  }

  async getSaleById(id: string): Promise<any | undefined> {
    const [saleData] = await db
      .select({
        sale: sales,
        car: cars,
        customer: customers,
      })
      .from(sales)
      .leftJoin(cars, eq(sales.carId, cars.id))
      .leftJoin(customers, eq(sales.customerId, customers.id))
      .where(eq(sales.id, id));

    if (!saleData) return undefined;

    return {
      ...saleData.sale,
      car: saleData.car,
      customer: saleData.customer,
    };
  }

  async createSale(sale: InsertSale): Promise<Sale> {
    const [newSale] = await db.insert(sales).values(sale).returning();
    
    // Update car status to sold
    await db.update(cars).set({ status: "sold", soldDate: sale.saleDate }).where(eq(cars.id, sale.carId));
    
    return newSale;
  }

  async updateSale(id: string, sale: Partial<InsertSale>): Promise<Sale | undefined> {
    const [updated] = await db.update(sales).set(sale).where(eq(sales.id, id)).returning();
    return updated || undefined;
  }

  // Purchases
  async getPurchases(): Promise<any[]> {
    const purchaseData = await db
      .select({
        purchase: purchases,
        car: cars,
        seller: customers,
      })
      .from(purchases)
      .leftJoin(cars, eq(purchases.carId, cars.id))
      .leftJoin(customers, eq(purchases.sellerId, customers.id))
      .orderBy(desc(purchases.purchaseDate));

    return purchaseData.map((row) => ({
      ...row.purchase,
      car: row.car,
      seller: row.seller,
    }));
  }

  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const [newPurchase] = await db.insert(purchases).values(purchase).returning();
    return newPurchase;
  }

  // Payments
  async getPayments(): Promise<any[]> {
    const paymentData = await db
      .select({
        payment: payments,
        sale: sales,
        car: cars,
        customer: customers,
      })
      .from(payments)
      .leftJoin(sales, eq(payments.saleId, sales.id))
      .leftJoin(cars, eq(sales.carId, cars.id))
      .leftJoin(customers, eq(sales.customerId, customers.id))
      .orderBy(desc(payments.paymentDate));

    return paymentData.map((row) => ({
      ...row.payment,
      sale: {
        ...row.sale,
        car: row.car,
        customer: row.customer,
      },
    }));
  }

  async getPaymentsBySaleId(saleId: string): Promise<Payment[]> {
    return await db.select().from(payments).where(eq(payments.saleId, saleId));
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    
    // Update sale payment status
    const [sale] = await db.select().from(sales).where(eq(sales.id, payment.saleId));
    if (sale) {
      const totalPaid = parseFloat(sale.totalPaid) + parseFloat(payment.amount);
      const salePrice = parseFloat(sale.salePrice);
      const remaining = salePrice - totalPaid;
      
      const paymentStatus = 
        totalPaid >= salePrice ? "paid" : 
        totalPaid > 0 ? "partial" : "pending";
      
      await db.update(sales).set({
        totalPaid: totalPaid.toFixed(2),
        totalRemaining: remaining.toFixed(2),
        paymentStatus,
      }).where(eq(sales.id, payment.saleId));
    }
    
    return newPayment;
  }

  // Expenses
  async getExpenses(): Promise<Expense[]> {
    return await db.select().from(expenses).orderBy(desc(expenses.expenseDate));
  }

  async createExpense(expense: InsertExpense): Promise<Expense> {
    const [newExpense] = await db.insert(expenses).values(expense).returning();
    return newExpense;
  }

  // Car Images
  async getCarImages(carId: string): Promise<CarImage[]> {
    return await db.select().from(carImages).where(eq(carImages.carId, carId));
  }

  async createCarImage(image: InsertCarImage): Promise<CarImage> {
    const [newImage] = await db.insert(carImages).values(image).returning();
    return newImage;
  }

  async deleteCarImage(id: string): Promise<void> {
    await db.delete(carImages).where(eq(carImages.id, id));
  }

  // Dashboard Stats
  async getDashboardStats(): Promise<any> {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const allCars = await db.select().from(cars);
    const totalInventory = allCars.length;
    const availableCars = allCars.filter(c => c.status === "available").length;
    const soldCars = allCars.filter(c => c.status === "sold").length;

    const totalCustomers = (await db.select().from(customers)).length;

    const monthlySalesData = await db
      .select()
      .from(sales)
      .where(gte(sales.saleDate, firstDayOfMonth));

    const monthlySales = monthlySalesData.length;
    const monthlyRevenue = monthlySalesData.reduce((sum, s) => sum + parseFloat(s.salePrice), 0);

    const allSalesData = await db.select().from(sales);
    const pendingPaymentSales = allSalesData.filter(s => s.paymentStatus !== "paid");
    const pendingPayments = pendingPaymentSales.length;
    const pendingAmount = pendingPaymentSales.reduce((sum, s) => sum + parseFloat(s.totalRemaining), 0);

    const monthlyExpensesData = await db
      .select()
      .from(expenses)
      .where(gte(expenses.expenseDate, firstDayOfMonth));

    const monthlyExpenses = monthlyExpensesData.reduce((sum, e) => sum + parseFloat(e.amount), 0);

    const monthlyProfit = monthlyRevenue - monthlyExpenses;

    return {
      totalInventory,
      availableCars,
      soldCars,
      totalCustomers,
      monthlySales,
      monthlyRevenue: monthlyRevenue.toFixed(2),
      pendingPayments,
      pendingAmount: pendingAmount.toFixed(2),
      monthlyExpenses: monthlyExpenses.toFixed(2),
      monthlyProfit: monthlyProfit.toFixed(2),
    };
  }

  // Reports
  async getReportsSummary(): Promise<any> {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthlySalesData = await db
      .select()
      .from(sales)
      .where(gte(sales.saleDate, firstDayOfMonth));

    const monthlySales = monthlySalesData.length;
    const monthlyRevenue = monthlySalesData.reduce((sum, s) => sum + parseFloat(s.salePrice), 0);

    const monthlyExpensesData = await db
      .select()
      .from(expenses)
      .where(gte(expenses.expenseDate, firstDayOfMonth));

    const monthlyExpenses = monthlyExpensesData.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    const monthlyProfit = monthlyRevenue - monthlyExpenses;

    const allSalesData = await db
      .select({
        sale: sales,
        car: cars,
      })
      .from(sales)
      .leftJoin(cars, eq(sales.carId, cars.id));

    const totalSales = allSalesData.length;
    const totalRevenue = allSalesData.reduce((sum, s) => sum + parseFloat(s.sale.salePrice), 0);

    const allPurchases = await db.select().from(purchases);
    const totalPurchaseCost = allPurchases.reduce((sum, p) => sum + parseFloat(p.purchasePrice), 0);

    const allExpenses = await db.select().from(expenses);
    const totalExpensesAmount = allExpenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);

    const totalProfit = totalRevenue - totalPurchaseCost - totalExpensesAmount;

    const averageSalePrice = totalSales > 0 ? (totalRevenue / totalSales).toFixed(2) : "0.00";

    // Best selling make
    const makeCount: Record<string, number> = {};
    allSalesData.forEach((s) => {
      if (s.car) {
        makeCount[s.car.make] = (makeCount[s.car.make] || 0) + 1;
      }
    });

    const bestSellingMake = Object.entries(makeCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "";

    return {
      monthlySales,
      monthlyRevenue: monthlyRevenue.toFixed(2),
      monthlyExpenses: monthlyExpenses.toFixed(2),
      monthlyProfit: monthlyProfit.toFixed(2),
      totalProfit: totalProfit.toFixed(2),
      totalSales,
      averageSalePrice,
      bestSellingMake,
    };
  }
}

export const storage = new DatabaseStorage();
