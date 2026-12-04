import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

const imageTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export async function POST(request: NextRequest) {
  try {
    const data = await request.formData();

    const file = data.get("file");
    const folder = data.get("folder");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "Vui lòng chọn ảnh." },
        { status: 400 },
      );
    }

    if (folder !== "posters" && folder !== "banners") {
      return NextResponse.json(
        { message: "Thư mục lưu ảnh không hợp lệ." },
        { status: 400 },
      );
    }

    const extension = imageTypes[file.type];

    if (!extension) {
      return NextResponse.json(
        { message: "Chỉ chấp nhận JPG, PNG, WEBP hoặc GIF." },
        { status: 400 },
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { message: "Ảnh không được vượt quá 5MB." },
        { status: 400 },
      );
    }

    const fileName = `${randomUUID()}${extension}`;
    const uploadDir = path.join(process.cwd(), "public", folder);

    await mkdir(uploadDir, { recursive: true });

    const bytes = await file.arrayBuffer();

    await writeFile(path.join(uploadDir, fileName), Buffer.from(bytes));

    return NextResponse.json({
      success: true,
      url: `/${folder}/${fileName}`,
      fileName,
    });
  } catch (error) {
    console.error("Upload image error:", error);

    return NextResponse.json(
      { message: "Không thể tải ảnh lên." },
      { status: 500 },
    );
  }
}
