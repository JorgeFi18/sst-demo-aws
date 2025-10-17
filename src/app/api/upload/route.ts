import { NextRequest, NextResponse } from "next/server";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { S3Client } from "@aws-sdk/client-s3";
import { Resource } from "sst";
import { v4 as uuidv4 } from 'uuid';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { filename, contentType } = await request.json();

    if (!filename || !contentType) {
      return NextResponse.json({ error: 'Missing filename or contentType' }, { status: 400 });
    }

    // Generate a unique key for the S3 object
    const key = `${uuidv4()}-${filename}`;

    const client = new S3Client({});

    const { url, fields } = await createPresignedPost(client, {
      Bucket: Resource.ImageBucket.name,
      Key: key,
      Conditions: [
        ["content-length-range", 0, 10485760], // up to 10 MB
        ["starts-with", "$Content-Type", contentType],
      ],
      Fields: {
        "Content-Type": contentType,
      },
      Expires: 600, // 10 minutes
    });

    return NextResponse.json({ url, fields });

  } catch (error) {
    console.error("Error creating presigned post:", error);
    return NextResponse.json({ error: 'Error creating presigned post' }, { status: 500 });
  }
}
