import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogGrid } from "@/components/catalog-grid";
import { libraryTypeFromSlug, libraryTypes, typeLabel } from "@/components/library-items";

type TypePageParams = { params: Promise<{ type: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return libraryTypes.map((type) => ({ type: type.toLowerCase() }));
}
export async function generateMetadata({ params }: TypePageParams): Promise<Metadata> {
  const type = libraryTypeFromSlug((await params).type);
  return { title: type ? typeLabel(type) : "组件库" };
}
export default async function ComponentTypePage({ params }: TypePageParams) {
  const type = libraryTypeFromSlug((await params).type);
  if (!type) notFound();
  return <CatalogGrid type={type} />;
}
