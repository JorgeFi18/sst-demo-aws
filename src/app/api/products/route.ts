import { NextResponse } from "next/server";
import { ScanCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import db from "@/lib/db";
import { Resource } from "sst";
import { v4 as uuidv4 } from 'uuid';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const command = new ScanCommand({
            TableName: Resource.ProductsTable.name,
        });
        const result = await db.send(command);
        return NextResponse.json(result.Items, { status: 200 });
    } catch (error) {
        console.error('Error fetching products:', error);
        return NextResponse.json({ error: 'Error fetching products' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { title, stock, price, image } = await request.json();

        if (!title || stock === undefined || price === undefined || !image) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }
        
        const newProduct = {
            id: uuidv4(),
            title,
            stock,
            price,
            image,
        };

        const command = new PutCommand({
            TableName: Resource.ProductsTable.name,
            Item: newProduct,
        });

        await db.send(command);
        return NextResponse.json(newProduct, { status: 201 });

    } catch (error) {
        console.error('Error creating product:', error);
        return NextResponse.json({ error: 'Error creating product' }, { status: 500 });
    }
}