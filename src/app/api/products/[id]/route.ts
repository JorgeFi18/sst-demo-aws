import { NextRequest, NextResponse } from 'next/server';
import { GetCommand, PutCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import db from "@/lib/db";
import { Resource } from "sst";

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: {
    id: string;
  }
}

export async function GET(request: NextRequest, context: { params: Promise<RouteContext['params']> }) {
    try {
        const { id } = await context.params;
        const command = new GetCommand({
            TableName: Resource.ProductsTable.name,
            Key: { id }
        });
        const result = await db.send(command);
        if (!result.Item) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }
        return NextResponse.json(result.Item, { status: 200 });
    } catch (error) {
        console.error(`Error fetching product:`, error);
        return NextResponse.json({ error: 'Error fetching product' }, { status: 500 });
    }
}

export async function PUT(request: NextRequest, context: { params: Promise<RouteContext['params']> }) {
    try {
        const { id } = await context.params;
        const { title, stock, price, image } = await request.json();

        if (!title || stock === undefined || price === undefined || !image) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const updatedProduct = {
            id,
            title,
            stock,
            price,
            image,
        };

        const command = new PutCommand({
            TableName: Resource.ProductsTable.name,
            Item: updatedProduct,
        });

        await db.send(command);
        return NextResponse.json(updatedProduct, { status: 200 });

    } catch (error) {
        console.error(`Error updating product:`, error);
        return NextResponse.json({ error: 'Error updating product' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, context: { params: Promise<RouteContext['params']> }) {
    try {
        const { id } = await context.params;
        
        const command = new DeleteCommand({
            TableName: Resource.ProductsTable.name,
            Key: { id },
        });

        await db.send(command);
        return NextResponse.json({ message: 'Product deleted successfully' }, { status: 200 });

    } catch (error) {
        console.error(`Error deleting product:`, error);
        return NextResponse.json({ error: 'Error deleting product' }, { status: 500 });
    }
}
