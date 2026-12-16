import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CmsRenderer from "@/components/cms/CmsRenderer";
import { getPublishedCmsPage } from "@/lib/server/published-cms";
import { validateCmsSlug } from "@/lib/cms";
export const revalidate = 60;
// No pages are prebuilt; each is rendered on first visit, then cached for 60 s (ISR).
export async function generateStaticParams() { return []; }
function slugOr404(slug: string) {
  try { if (slug === "home") notFound(); return validateCmsSlug(slug); } catch { notFound(); }
}
export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const page = await getPublishedCmsPage(slugOr404(params.slug));
  return page ? { title: page.seo.title, description: page.seo.description } : { robots: { index: false, follow: false } };
}
export default async function CustomPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const page = await getPublishedCmsPage(slugOr404(params.slug));
  if (!page) notFound();
  return <CmsRenderer document={page} />;
}
