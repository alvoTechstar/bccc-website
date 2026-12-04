import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Facebook,
  Share2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import BlogCard from "@/components/blog/blog-card";
import { PostImage } from "@/components/blog/blog-image";
import { Reveal } from "@/components/motion/reveal";
import { staggerContainer, staggerDir } from "@/lib/animations";
import { api, Endpoints } from "@/lib/api";
import type { BlogPost } from "@/lib/schemas";

function readMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function paragraphsOf(content: string): string[] {
  return content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export default function BlogPostPage() {
  const params = useParams<{ id: string }>();
  const id = params.id ?? "";

  // The list query is usually already cached from /blog (or home), and list
  // items carry the full content — so prefer it for instant, reliable
  // rendering on client-side navigation without waiting on another fetch.
  const { data: allPosts = [] } = useQuery<BlogPost[]>({
    queryKey: [Endpoints.blogPosts()],
    queryFn: () => api.getBlogPosts(),
    retry: 1,
  });
  const cached = allPosts.find((p) => p.id === id);

  const single = useQuery<BlogPost>({
    queryKey: [Endpoints.blogPost(id)],
    queryFn: () => api.getBlogPost(id),
    // Skip the extra fetch when we already have the post (e.g. coming
    // from the blog list). Direct visits / refreshes still fetch it.
    enabled: !!id && !cached,
    retry: 1,
  });

  const post = cached ?? single.data;
  const isLoading = !cached && single.isLoading;
  const isError = !cached && single.isError;

  if (isLoading) {
    return (
      <div className="bg-background py-10">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl space-y-5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-72 w-full rounded-[1.75rem]" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="bg-background py-10">
        <div className="container mx-auto px-4">
          <Reveal className="mx-auto max-w-xl py-14 text-center">
            <p className="eyebrow justify-center text-accent">Not found</p>
            <h1 className="display-section mt-3 text-primary">
              This story <span className="gold-accent">is missing.</span>
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              It may have been moved or unpublished. Browse the latest stories instead.
            </p>
            <Link href="/blog">
              <Button className="mt-6 rounded-full bg-primary font-bold text-white hover:bg-primary/90">
                <ArrowLeft size={16} className="mr-2" /> Back to Blog
              </Button>
            </Link>
          </Reveal>
        </div>
      </div>
    );
  }

  const paragraphs = paragraphsOf(post.content || post.excerpt || "");
  const related = allPosts
    .filter((p) => p.id !== post.id && p.category === post.category)
    .concat(allPosts.filter((p) => p.id !== post.id && p.category !== post.category))
    .slice(0, 3);
  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `/blog/${post.id}`;
  const shareText = encodeURIComponent(post.title);

  return (
    <div className="bg-background">
      {/* Article header */}
      <section className="border-b border-border bg-muted py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl">
            <Reveal from="left">
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-[13px] font-bold text-muted-foreground hover:text-primary transition-colors"
                data-testid="link-back-to-blog"
              >
                <ArrowLeft size={15} /> All stories
              </Link>
            </Reveal>
            <Reveal delay={0.06}>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge
                  className="rounded-full bg-accent px-3 py-1 text-[10px] font-black uppercase tracking-widest text-primary border-0"
                  data-testid="text-post-category"
                >
                  {post.category}
                </Badge>
                {post.source === "facebook" && (
                  <Badge className="rounded-full bg-[#1877F2] text-[10px] font-black uppercase tracking-widest text-white border-0">
                    <Facebook size={11} className="mr-1" /> Facebook
                  </Badge>
                )}
              </div>
            </Reveal>
            <Reveal delay={0.1} from="blur">
              <h1
                className="mt-3 font-serif text-3xl lg:text-4xl font-bold leading-tight text-primary"
                data-testid="text-post-title"
              >
                {post.title}
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p
                className="mt-3 text-[15px] leading-relaxed text-muted-foreground"
                data-testid="text-post-excerpt"
              >
                {post.excerpt}
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                <div className="flex items-center gap-3">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
                    alt={post.author}
                    loading="lazy"
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-accent/50"
                    data-testid="img-post-author"
                  />
                  <div>
                    <p className="text-sm font-bold text-primary" data-testid="text-post-author">
                      {post.author}
                    </p>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={12} />
                        <span data-testid="text-post-date">
                          {post.createdAt
                            ? new Date(post.createdAt).toLocaleDateString("en-US", {
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                              })
                            : ""}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} /> {readMinutes(post.content || "")} min read
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-widest text-muted-foreground">
                    <Share2 size={12} /> Share
                  </span>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Share on Facebook"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1877F2] text-white hover:opacity-90"
                    data-testid="link-share-facebook"
                  >
                    <Facebook size={14} />
                  </a>
                  <a
                    href={`https://wa.me/?text=${shareText}%20${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Share on WhatsApp"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white hover:opacity-90"
                    data-testid="link-share-whatsapp"
                  >
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Cover + body */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl">
            <Reveal from="scale">
              <div className="overflow-hidden rounded-[1.75rem] shadow-lg ring-1 ring-border">
                <PostImage
                  post={post}
                  fallback="https://images.unsplash.com/photo-1507692049790-de58290a4334?ixlib=rb-4.0.3&auto=format&fit=crop&w=1400&q=80"
                  alt={post.title}
                  loading="eager"
                  className="aspect-[16/9] w-full object-cover"
                  testId="img-post-cover"
                />
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="mt-7 space-y-5" data-testid="text-post-body">
                {paragraphs.map((p, i) =>
                  i === 0 ? (
                    <p
                      key={i}
                      className="font-serif text-xl leading-relaxed text-primary"
                    >
                      {p}
                    </p>
                  ) : (
                    <p key={i} className="text-[15.5px] leading-[1.85] text-foreground/85">
                      {p}
                    </p>
                  )
                )}
              </div>
            </Reveal>
            {post.sourceUrl && (
              <Reveal delay={0.1}>
                <a
                  href={post.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-[#1877F2]/30 bg-[#1877F2]/5 px-4 py-2 text-sm font-bold text-[#1877F2] hover:underline"
                  data-testid="link-post-source"
                >
                  <Facebook size={14} /> View original post
                </a>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="border-t border-border bg-muted py-10">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-6xl">
              <Reveal className="mb-6">
                <p className="eyebrow text-accent">Continue reading</p>
                <h2 className="display-section mt-2 text-primary">
                  Related <span className="gold-accent">stories.</span>
                </h2>
              </Reveal>
              <motion.div
                variants={staggerContainer}
                initial="initial"
                whileInView="animate"
                viewport={{ once: false, margin: "-60px" }}
                className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
              >
                {related.map((p, i) => (
                  <motion.div
                    key={p.id}
                    variants={staggerDir(i)}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35 }}
                  >
                    <BlogCard post={p} />
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
