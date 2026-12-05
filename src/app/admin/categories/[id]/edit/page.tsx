import { CategoryAdminForm } from "@/components/category-admin-form";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CategoryAdminForm categoryId={id} />;
}
