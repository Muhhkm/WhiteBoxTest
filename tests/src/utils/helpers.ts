import { User } from "../types/user.type";

export const validateUser = (
  name?: string,
  email?: string,
  users?: User[],
): void => {
  if (!name || !email) {
    throw new Error("Invalid user data");
  }

  if (users && users.some((u) => u.email === email)) {
    throw new Error("Email already exists");
  }
};
