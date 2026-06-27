export type DepartmentRef = {
  _id?: string;
  id?: string;
  name?: string;
  admins?: { name: string; email: string }[];
  users?: { name: string; email: string }[];
  isPlanActive?: boolean;
  planType?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
} | string;

export function getDepartmentId(department?: DepartmentRef | null): string | undefined {
  if (!department) return undefined;
  return typeof department === "string" ? department : department._id ?? department.id;
}

export function isSameDepartment(
  left?: DepartmentRef | null,
  right?: DepartmentRef | null,
): boolean {
  const leftId = getDepartmentId(left);
  const rightId = getDepartmentId(right);
  return typeof leftId === "string" && typeof rightId === "string" && leftId === rightId;
}

export function filterByDepartment<T extends { department?: DepartmentRef | null }>(
  items: T[],
  department?: DepartmentRef | null,
): T[] {
  const deptId = getDepartmentId(department);
  if (!deptId) return items;
  return items.filter((item) => isSameDepartment(item.department, department));
}
