export enum UserRole {
  PASSENGER = 'passenger',
  OPERATOR = 'operator',
  ADMIN = 'admin',
}

export const userRoles: readonly UserRole[] = [
  UserRole.PASSENGER,
  UserRole.OPERATOR,
  UserRole.ADMIN,
];
