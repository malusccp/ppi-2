import type { Role } from "../validation/auth.schemas";
import { isValidId, prisma, translateUnique } from "./prisma";

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

export type UserWithCredentials = User & { passwordHash: string };

export type NewUser = Omit<UserWithCredentials, "id">;

export interface UsersRepository {
  findById(id: number): Promise<User | null>;
  findByEmailWithCredentials(email: string): Promise<UserWithCredentials | null>;
  existsByEmail(email: string): Promise<boolean>;
  create(input: NewUser): Promise<User>;
}

// O hash só sai deste adapter quando alguém pede explicitamente as credenciais (login).
const PUBLIC = { id: true, name: true, email: true, role: true } as const;

export class PrismaUsersRepository implements UsersRepository {
  async findById(id: number) {
    if (!isValidId(id)) return null;
    return (await prisma.user.findUnique({ where: { id }, select: PUBLIC })) as User | null;
  }

  async findByEmailWithCredentials(email: string) {
    return (await prisma.user.findUnique({ where: { email } })) as UserWithCredentials | null;
  }

  async existsByEmail(email: string) {
    return (await prisma.user.findUnique({ where: { email }, select: { id: true } })) !== null;
  }

  async create(input: NewUser) {
    return (await translateUnique(prisma.user.create({ data: input, select: PUBLIC }))) as User;
  }
}
