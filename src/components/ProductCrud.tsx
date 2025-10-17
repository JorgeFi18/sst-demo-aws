'use client';

import { useState, FormEvent, useRef } from 'react';
import styles from '../app/page.module.css';

interface Product {
  id: string;
  title: string;
  stock: number;
  price: number;
  image: string;
}

interface ProductCrudProps {
  initialProducts: Product[];
}

const ProductCrud = ({ initialProducts }: ProductCrudProps) => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isEditing, setIsEditing] = useState<Product | null>(null);
  const [formData, setFormData] = useState({ title: '', stock: '', price: '' });
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (e.target.type === 'file') {
      const files = e.target.files;
      if (files && files.length > 0) {
        setFile(files[0]);
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    let imageUrl = isEditing ? isEditing.image : '';

    // Step 1: Upload image to S3 if a new file is selected
    if (file) {
      try {
        // Get a pre-signed URL from our API
        const presignedResponse = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name, contentType: file.type }),
        });

        if (!presignedResponse.ok) throw new Error('Failed to get presigned URL');
        const { url, fields } = await presignedResponse.json();

        // Create form data to post to S3
        const uploadFormData = new FormData();
        Object.entries(fields).forEach(([key, value]) => {
          uploadFormData.append(key, value as string);
        });
        uploadFormData.append('file', file);

        // Upload the file directly to S3
        const s3Response = await fetch(url, {
          method: 'POST',
          body: uploadFormData,
        });

        if (!s3Response.ok) throw new Error('Failed to upload to S3');

        // The public URL of the uploaded file
        imageUrl = `${url}${fields.key}`;

      } catch (error) {
        console.error("Error uploading image:", error);
        alert("Image upload failed. Please try again.");
        return;
      }
    }

    if (!imageUrl) {
        alert("Por favor, selecciona una imagen.");
        return;
    }

    // Step 2: Save product details (with S3 URL) to DynamoDB
    const apiEndpoint = isEditing ? `/api/products/${isEditing.id}` : '/api/products';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const response = await fetch(apiEndpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          stock: Number(formData.stock),
          price: Number(formData.price),
          image: imageUrl,
        }),
      });

      if (response.ok) {
        await fetchProducts();
        resetForm();
      } else {
        console.error('Failed to save product');
      }
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const handleEdit = (product: Product) => {
    setIsEditing(product);
    setFormData({
      title: product.title,
      stock: String(product.stock),
      price: String(product.price),
    });
    setFile(null); // Clear file input on edit
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) return;
    try {
      const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (response.ok) {
        await fetchProducts();
      } else {
        console.error('Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const resetForm = () => {
    setIsEditing(null);
    setFormData({ title: '', stock: '', price: '' });
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <>
      <form onSubmit={handleSubmit} className={styles.form}>
        <h2>{isEditing ? 'Editar Producto' : 'Añadir Nuevo Producto'}</h2>
        <input name="title" value={formData.title} onChange={handleInputChange} placeholder="Título" required />
        <input name="stock" type="number" value={formData.stock} onChange={handleInputChange} placeholder="Existencias" required />
        <input name="price" type="number" step="0.01" value={formData.price} onChange={handleInputChange} placeholder="Precio" required />
        <input name="image" type="file" onChange={handleInputChange} ref={fileInputRef} accept="image/png, image/jpeg, image/webp" />
        <div className={styles.formActions}>
          <button type="submit">{isEditing ? 'Actualizar' : 'Crear'}</button>
          {isEditing && <button type="button" onClick={resetForm}>Cancelar</button>}
        </div>
      </form>

      <div className={styles.productsGrid}>
        <h2>Listado de Productos</h2>
        <table>
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Título</th>
              <th>Existencias</th>
              <th>Precio</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td><img src={product.image} alt={product.title} width="50" /></td>
                <td>{product.title}</td>
                <td>{product.stock}</td>
                <td>Q{product.price}</td>
                <td className={styles.actionsCell}>
                  <button onClick={() => handleEdit(product)}>Editar</button>
                  <button onClick={() => handleDelete(product.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default ProductCrud;
