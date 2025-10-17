import styles from './ProductCard.module.css';

interface Product {
  id: string;
  title: string;
  price: number;
  image: string;
}

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  return (
    <div className={styles.card}>
      <img src={product.image} alt={product.title} className={styles.image} />
      <div className={styles.info}>
        <h3 className={styles.title}>{product.title}</h3>
        <p className={styles.price}>Q{product.price.toFixed(2)}</p>
        <button className={styles.buyButton}>Comprar</button>
        <button className={styles.buyButton}>Agregar al carrito</button>
      </div>
    </div>
  );
};

export default ProductCard;
