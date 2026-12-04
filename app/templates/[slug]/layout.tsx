import { TemplateSidebar } from "@/components/templates/template-sidebar";

export default async function TemplateLayout({ children, params }: LayoutProps<"/templates/[slug]">) {
  const { slug } = await params;
  return (
    <div className="workbench">
      <TemplateSidebar active={slug} />
      {children}
    </div>
  );
}
