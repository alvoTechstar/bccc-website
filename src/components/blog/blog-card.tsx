import { Badge } from "@/components/ui/badge";
import { Calendar, ArrowRight, ArrowUpRight, Facebook } from "lucide-react";
import { Link } from "wouter";
import type { BlogPost } from "@/lib/schemas";
import { PostImage } from "@/components/blog/blog-image";

interface BlogCardProps {
  post: BlogPost;
  featured?: boolean;
}

const FALLBACK_WIDE =
  "https://images.unsplash.com/photo-1507692049790-de58290a4334?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
const FALLBACK_TALL =
  "https://images.unsplash.com/photo-1559027615-cd4628902d4a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
const FALLBACK_AVATAR =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80";

function formatDate(date: Date | null) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function SourceBadge({ post }: { post: BlogPost }) {
  if (post.source !== "facebook") return null;
  return (
    <Badge
      className="bg-[#1877F2] text-white border-0 text-[10px] font-black uppercase tracking-widest"
      data-testid={`badge-source-${post.id}`}
    >
      <Facebook size={11} className="mr-1" /> Facebook
    </Badge>
  );
}

export default function BlogCard({ post, featured = false }: BlogCardProps) {
  if (featured) {
    return (
      <article
        className="group relative overflow-hidden rounded-[1.75rem] bg-primary shadow-xl ring-1 ring-white/10 hover:ring-accent/50 transition-all duration-300"
        data-testid={`card-post-${post.id}`}
      >
        <div className="grid lg:grid-cols-5 gap-0">
          {/* Cover */}
          <div className="relative overflow-hidden lg:col-span-3 min-h-60 lg:min-h-[22rem]">
            <PostImage
              post={post}
              fallback={FALLBACK_WIDE}
              alt={post.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              testId={`img-featured-post-${post.id}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-transparent to-transparent" />
            <div className="absolute left-5 top-5 flex flex-wrap gap-2">
              <Badge
                className="bg-accent text-primary border-0 text-[11px] font-black uppercase tracking-widest"
                data-testid="badge-featured"
              >
                Featured
              </Badge>
              <Badge
                variant="outline"
                className="border-white/40 bg-black/30 text-white backdrop-blur text-[11px] font-bold uppercase tracking-widest"
                data-testid={`badge-category-${post.id}`}
              >
                {post.category}
              </Badge>
            </div>
          </div>

          {/* Body */}
          <div className="relative lg:col-span-2 flex flex-col justify-center p-6 lg:p-9">
            <span className="pointer-events-none absolute -right-2 -top-3 font-serif text-7xl font-black text-white/[0.07]">
              01
            </span>
            <div className="relative flex flex-wrap items-center gap-2 text-xs">
              <span
                className="inline-flex items-center gap-1.5 font-bold text-accent"
                data-testid={`text-date-${post.id}`}
              >
                <Calendar size={13} />
                {formatDate(post.createdAt)}
              </span>
              <SourceBadge post={post} />
            </div>
            <h3
              className="relative mt-3 font-serif text-2xl lg:text-3xl font-bold text-white leading-tight"
              data-testid={`text-title-${post.id}`}
            >
              <Link href={`/blog/${post.id}`} className="hover:text-accent transition-colors">
                {post.title}
              </Link>
            </h3>
            <p
              className="relative mt-3 text-white/65 text-[15px] leading-relaxed line-clamp-3"
              data-testid={`text-excerpt-${post.id}`}
            >
              {post.excerpt}
            </p>

            <div className="relative mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
              <div className="flex items-center min-w-0">
                <img
                  src={FALLBACK_AVATAR}
                  alt={post.author}
                  loading="lazy"
                  className="h-9 w-9 rounded-full object-cover ring-2 ring-accent/60 mr-3 shrink-0"
                  data-testid={`img-author-${post.id}`}
                />
                <div className="min-w-0">
                  <p
                    className="truncate text-sm font-bold text-white"
                    data-testid={`text-author-${post.id}`}
                  >
                    {post.author}
                  </p>
                  <p className="text-xs text-white/50">Church Leadership</p>
                </div>
              </div>
              <Link
                href={`/blog/${post.id}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-black uppercase tracking-widest text-primary transition-transform hover:scale-105"
                data-testid={`button-read-more-${post.id}`}
              >
                Read <ArrowRight size={14} />
              </Link>
            </div>
            {post.sourceUrl && (
              <a
                href={post.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="relative mt-3 inline-flex items-center text-xs font-bold text-[#7fb3f7] hover:underline"
                data-testid={`link-source-${post.id}`}
              >
                <Facebook size={13} className="mr-1" /> View original
              </a>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-primary shadow-lg ring-1 ring-white/10 hover:-translate-y-1.5 hover:ring-accent/50 hover:shadow-xl transition-all duration-300"
      data-testid={`card-post-${post.id}`}
    >
      {/* Cover */}
      <div className="relative h-44 shrink-0 overflow-hidden">
        <PostImage
          post={post}
          fallback={FALLBACK_TALL}
          alt={post.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          testId={`img-post-${post.id}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/10 to-transparent" />
        <span className="absolute left-4 top-4">
          <Badge
            className="bg-accent text-primary border-0 text-[10px] font-black uppercase tracking-widest"
            data-testid={`badge-category-${post.id}`}
          >
            {post.category}
          </Badge>
        </span>
        <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur border border-white/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <ArrowUpRight size={17} />
        </span>
        <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 text-[11px] font-bold text-white backdrop-blur">
          <Calendar size={11} className="text-accent" />
          <span data-testid={`text-date-${post.id}`}>{formatDate(post.createdAt)}</span>
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2">
          <SourceBadge post={post} />
        </div>
        <h3
          className="font-serif text-xl font-bold text-white leading-snug line-clamp-2 group-hover:text-accent transition-colors"
          data-testid={`text-title-${post.id}`}
        >
          <Link href={`/blog/${post.id}`}>{post.title}</Link>
        </h3>
        <p
          className="mt-2 text-sm leading-relaxed text-white/60 line-clamp-2"
          data-testid={`text-excerpt-${post.id}`}
        >
          {post.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4 mt-4">
          <div className="flex items-center min-w-0">
            <img
              src={FALLBACK_AVATAR}
              alt={post.author}
              loading="lazy"
              className="h-8 w-8 rounded-full object-cover ring-2 ring-accent/50 mr-2.5 shrink-0"
              data-testid={`img-author-${post.id}`}
            />
            <p
              className="truncate text-[13px] font-bold text-white/85"
              data-testid={`text-author-${post.id}`}
            >
              {post.author}
            </p>
          </div>
          <Link
            href={`/blog/${post.id}`}
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-black text-accent hover:underline"
            data-testid={`button-read-more-${post.id}`}
          >
            Read <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        {post.sourceUrl && (
          <a
            href={post.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center text-xs font-bold text-[#7fb3f7] hover:underline"
            data-testid={`link-source-${post.id}`}
          >
            <Facebook size={13} className="mr-1" /> View original
          </a>
        )}
      </div>
    </article>
  );
}
