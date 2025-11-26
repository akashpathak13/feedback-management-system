import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "feedbacks.json");

export async function GET(req: NextRequest) {
  const studentId = req.nextUrl.searchParams.get("studentId");

  let data: any[] = [];
  try {
    data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch (err) {
    data = [];
  }

  const responseData = data.map((f: any) => ({
    ...f,
    responses: studentId
      ? f.responses.filter((r: any) => r.studentId === studentId)
      : f.responses,
  }));

  return NextResponse.json(responseData);
}

export async function POST(req: NextRequest) {
  const updatedFeedback = await req.json();

  let data: any[] = [];
  try {
    data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch (err) {
    data = [];
  }

  const index = data.findIndex((f: any) => f.id === updatedFeedback.id);

  if (index !== -1) {
    const existingFeedback = data[index];

    const mergedResponses = existingFeedback.responses.map((er: any) => {
      const updated = updatedFeedback.responses.find(
        (r: any) => r.id === er.id
      );
      return updated
        ? {
            ...er,
            ...updated,
            submittedAt: er.submittedAt || updated.submittedAt,
          }
        : er;
    });

    const newResponses = updatedFeedback.responses
      .filter(
        (r: any) =>
          !existingFeedback.responses.some((er: any) => er.id === r.id)
      )
      .map((r: any) => ({
        ...r,
        submittedAt: r.submittedAt || new Date().toISOString(),
      }));

    data[index] = {
      ...existingFeedback,
      ...updatedFeedback,
      responses: [...mergedResponses, ...newResponses],
    };
  } else {
    const newResponses =
      updatedFeedback.responses?.map((r: any) => ({
        ...r,
        submittedAt: r.submittedAt || new Date().toISOString(),
      })) || [];

    data.push({ ...updatedFeedback, responses: newResponses });
  }

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

  return NextResponse.json({ message: "Updated successfully" });
}
