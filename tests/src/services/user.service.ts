import { User } from "../types/user.type";
import { validateUser } from "../utils/helpers";

let users: User[] = [
  { id: 1, name: "Alice", email: "alice@example.com" },
  { id: 2, name: "Bob", email: "bob@example.com" },
  { id: 3, name: "Charlie", email: "charlie@example.com" },
];

export function createUser(name: string, email: string): User {
  validateUser(name, email, users);

  const newUser: User = {
    id: users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1,
    name,
    email,
  };

  users.push(newUser);
  return newUser;
}

export function getAllUsers(): User[] {
  return [...users];
}

export function getUserById(id: number): User | null {
  const user = users.find((u) => u.id === id);
  return user || null;
}

export function updateUser(
  id: number,
  name?: string,
  email?: string
): User | null {
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return null;

  if (email && email !== users[index].email) {
    const emailExists = users.some((u) => u.email === email && u.id !== id);
    if (emailExists) throw new Error("Email already exists");
  }

  if (name) users[index].name = name;
  if (email) users[index].email = email;

  return { ...users[index] };
}

export function deleteUser(id: number): boolean {
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return false;
  users.splice(index, 1);
  return true;
}

export function resetUsers(): void {
  users = [
    { id: 1, name: "Alice", email: "alice@example.com" },
    { id: 2, name: "Bob", email: "bob@example.com" },
    { id: 3, name: "Charlie", email: "charlie@example.com" },
  ];
}

export function clearAllUsers(): void {
  users = [];
}
