import styles from '../page.module.css';
import db from '../../lib/db';
import { ScanCommand } from "@aws-sdk/lib-dynamodb";
import { Resource } from "sst";
import ProductCrud from '../../components/ProductCrud';

// This tells Next.js to render this page dynamically at request time
export const dynamic = 'force-dynamic';

interface Product {
  id: string;
  title: string;
  stock: number;
  price: number;
  image: string;
}

// Server-side function to fetch products directly from DynamoDB
async function getProducts(): Promise<Product[]> {
  try {
    const command = new ScanCommand({
        TableName: Resource.ProductsTable.name,
    });
    const result = await db.send(command);
    return (result.Items as Product[]) || [];
  } catch (error) {
    console.error('Failed to fetch products on server:', error);
    return []; // Return empty array on error
  }
}

// This is a React Server Component for the Admin page
export default async function AdminPage() {
  const initialProducts = await getProducts();

  return (
    <main className={styles.main}>
      <ProductCrud initialProducts={initialProducts} />
    </main>
  );
}
