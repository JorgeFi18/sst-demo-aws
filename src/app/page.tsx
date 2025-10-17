import styles from './page.module.css';
import db from '../lib/db';
import { ScanCommand } from "@aws-sdk/lib-dynamodb";
import { Resource } from "sst";
import ProductCard from '../components/ProductCard';

export const dynamic = 'force-dynamic';

interface Product {
  id: string;
  title: string;
  stock: number;
  price: number;
  image: string;
}

async function getProducts(): Promise<Product[]> {
  try {
    const command = new ScanCommand({
        TableName: Resource.ProductsTable.name,
    });
    const result = await db.send(command);
    return (result.Items as Product[]) || [];
  } catch (error) {
    console.error('Failed to fetch products on server:', error);
    return [];
  }
}

export default async function Home() {
  const products = await getProducts();

  return (
    <main className={styles.homeMain}>
      <h1 className={styles.homeTitle}>Nuestros Productos</h1>
      <div className={styles.productGrid}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </main>
  );
}
