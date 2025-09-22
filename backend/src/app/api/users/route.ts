import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const users = await prisma.user.findMany();
  return NextResponse.json(users);
}

export async function POST(request: NextRequest) {
  const { email, password, age } = await request.json();
  const user = await prisma.user.create({ data: { email, password, age } });
  return NextResponse.json(user);
}

export async function PUT(request: NextRequest) {
  const { id, email, password, age } = await request.json();
  const user = await prisma.user.update({ where: { id }, data: { email, password, age } });
  return NextResponse.json(user);
}

export async function DELETE(request: NextRequest) {
  const { id } = await request.json();
  const user = await prisma.user.delete({ where: { id } });
  return NextResponse.json(user);
}


