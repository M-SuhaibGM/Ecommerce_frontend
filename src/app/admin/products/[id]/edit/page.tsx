import { ProductAdminForm } from "@/components/product-admin-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductAdminForm productId={id} />;
}
