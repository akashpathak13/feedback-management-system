import { NextResponse, NextRequest } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "users.json");

function generateId(role: string, data: any[]): string {
  const prefix = role.toLowerCase();
  const existingIds = data.map((u) => u.id);
  let count = 1;
  let newId = `${prefix}-${count}`;

  while (existingIds.includes(newId)) {
    count++;
    newId = `${prefix}-${count}`;
  }
  return newId;
}

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    let users: any[] = [];
    try {
      const fileContent = fs.readFileSync(filePath, "utf-8");
      users = JSON.parse(fileContent);
    } catch (readError) {
      console.warn(
        "POST Read Warning: users.json file not found, assuming no users exist."
      );
    }

    const user = users.find(
      (u: any) => u.email === email && u.password === password
    );

    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      id: user.id,
      role: user.role,
      name: user.name,
    });
  } catch (err) {
    console.error("Login API error:", err);
    return NextResponse.json(
      { error: "Something went wrong during login" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      );
    }

    let data: any[] = [];
    try {
      const fileContent = fs.readFileSync(filePath, "utf-8");
      data = JSON.parse(fileContent);
    } catch (readError) {
      console.warn(
        "PUT Read Warning: users.json file not found. Starting new file."
      );
    }

    const emailExists = data.some((u: any) => u.email === email);
    if (emailExists) {
      return NextResponse.json(
        { error: "User with this email already exists." },
        { status: 409 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const newUser = {
      id: generateId(role, data),
      name: name,
      email: email,
      password: password,
      role: role === "ADMIN" ? "ADMIN" : "STUDENT",
    };

    data.push(newUser);

    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log(`New user signed up: ${newUser.id}`);

    return NextResponse.json(
      { message: "User created successfully." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Sign Up API error:", error);
    return NextResponse.json(
      { error: "Internal server error during sign up." },
      { status: 500 }
    );
  }
}
