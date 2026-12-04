import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import BlogCard from "@/components/blog/blog-card";
import { Search, CalendarDays, ArrowRight, MailOpen, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { BlogPost } from "@/lib/schemas";
import { api, Endpoints } from "@/lib/api";
import { PostImage } from "@/components/blog/blog-image";
import { PageHero } from "@/components/motion/page-hero";
import { Reveal, Counter } from "@/components/motion/reveal";
import { staggerContainer, staggerDir } from "@/lib/animations";

function HeadlineRow({ post, index }: { post: BlogPost; index: number }) {
  return (
    <motion.article
      variants={staggerDir(index)}
      className="group flex gap-4 border-b border-border py-4 last:border-0 last:pb-0 first:pt-0"
      data-testid={`headline-post-${post.id}`}
    >
      <span className="font-serif text-2xl font-black text-accent/70 leading-none pt-0.5 shrink-0 w-8">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="flex gap-3 min-w-0 flex-1">
      <Link href={`/blog/${post.id}`} className="shrink-0">
        <PostImage
          post={post}
          fallback="https://images.unsplash.com/photo-1559027615-cd4628902d4a?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80"
          alt=""
          loading="lazy"
          className="h-16 w-16 rounded-xl object-cover shrink-0"
          testId={`headline-img-${post.id}`}
        />
      </Link>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span
              className="text-[10px] font-black uppercase tracking-[0.18em] text-accent"
              data-testid={`headline-category-${post.id}`}
            >
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <CalendarDays size={11} />
              <span data-testid={`headline-date-${post.id}`}>
                {post.createdAt
                  ? new Date(post.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : ""}
              </span>
            </span>
          </p>
          <h4
            className="mt-1 font-serif text-[17px] font-bold leading-snug text-primary line-clamp-2 group-hover:text-royal transition-colors"
            data-testid={`headline-title-${post.id}`}
          >
            <Link href={`/blog/${post.id}`}>{post.title}</Link>
          </h4>
        </div>
      </div>
    </motion.article>
  );
}

export default function Blog() {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>("All Posts");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [newsletterEmail, setNewsletterEmail] = useState<string>("");

  const { data: allPosts = [], isLoading } = useQuery<BlogPost[]>({
    queryKey: [Endpoints.blogPosts()],
    queryFn: () => api.getBlogPosts(),
  });

  const subscribeNewsletter = useMutation({
    mutationFn: (email: string) =>
      api.subscribeNewsletter({ email, source: "blog-page" }),
    onSuccess: (res) => {
      toast({
        title: res.created ? "Subscribed!" : "Already subscribed",
        description: res.message,
      });
      if (res.created) setNewsletterEmail("");
    },
    onError: (err: Error) => {
      toast({
        title: "Subscription failed",
        description: err.message || "Please check your email and try again.",
        variant: "destructive",
      });
    },
  });

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email) {
      toast({
        title: "Email required",
        description: "Please enter your email address to subscribe.",
        variant: "destructive",
      });
      return;
    }
    subscribeNewsletter.mutate(email);
  };

  const categories = [
    "Spiritual Growth",
    "Community Outreach",
    "Youth Ministry",
    "Church Development",
    "Worship Ministry",
    "Women's Ministry",
    "Leadership Training"
  ];

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of allPosts) {
      if (p.category) counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, [allPosts]);

  const filteredPosts = allPosts.filter(post => {
    const matchesCategory = selectedCategory === "All Posts" || post.category === selectedCategory;
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.author.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const isBrowsing = selectedCategory === "All Posts" && searchTerm.trim() === "";
  const coverPost = filteredPosts[0];
  const headlines = filteredPosts.slice(1, 5);
  const moreStories = isBrowsing ? filteredPosts.slice(5) : filteredPosts.slice(1);

  return (
    <div>
      <PageHero
        title={<>Church <span className="gold-accent">Blog</span></>}
        description="Stories, teachings, and testimonies from the BCC family across Kenya."
      />

      {/* Toolbar: search + categories */}
      <section className="border-b border-border bg-muted py-6">
        <div className="container mx-auto px-4">
          <Reveal className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-3xl">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={17} />
                <Input
                  type="text"
                  placeholder="Search stories, authors, topics..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="rounded-full border-border bg-background py-3 pl-11 pr-10 text-sm shadow-sm focus-visible:ring-accent"
                  data-testid="input-blog-search"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-primary"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                {["All Posts", ...categories].map((category) => {
                  const active = selectedCategory === category;
                  const count =
                    category === "All Posts"
                      ? allPosts.length
                      : (categoryCounts[category] ?? 0);
                  return (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      data-testid={`button-category-${category.toLowerCase().replace(/\s+/g, "-")}`}
                      className={
                        active
                          ? "rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-white shadow-sm"
                          : "rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-accent/60 hover:text-primary"
                      }
                    >
                      {category === "All Posts" ? "All stories" : category}
                      <span className={active ? "ml-1.5 text-accent" : "ml-1.5 text-muted-foreground/60"}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {isLoading ? (
        <section className="bg-background py-10">
          <div className="container mx-auto px-4">
            <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-3">
              <Skeleton className="min-h-80 rounded-[1.75rem] lg:col-span-2" />
              <div className="space-y-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-16 w-16 shrink-0 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-5 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : filteredPosts.length === 0 ? (
        <section className="bg-background py-10">
          <div className="container mx-auto px-4">
            <Reveal className="mx-auto max-w-md py-10 text-center">
              <motion.div
                animate={{ rotate: [0, -8, 8, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2.5 }}
                className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-accent/15"
              >
                <Search className="text-accent" size={26} />
              </motion.div>
              <h3 className="font-serif text-2xl font-bold text-primary">No stories found</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {searchTerm
                  ? `Nothing matches "${searchTerm}"`
                  : `No posts in "${selectedCategory}" yet`}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-5 rounded-full"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("All Posts");
                }}
                data-testid="button-clear-filters"
              >
                Clear filters
              </Button>
            </Reveal>
          </div>
        </section>
      ) : (
        <>
          {/* Front page: cover story + latest rail */}
          <section className="bg-background py-10">
            <div className="container mx-auto px-4">
              <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-3">
                <Reveal from="left" className="lg:col-span-2">
                  {coverPost && <BlogCard post={coverPost} featured={true} />}
                </Reveal>
                <Reveal from="right" delay={0.1}>
                  <div className="flex h-full flex-col rounded-[1.5rem] border border-border bg-card p-5 shadow-sm lg:p-6">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-primary">
                        <span className="h-4 w-1 rounded-full bg-accent" />
                        The Latest
                      </h3>
                      <Badge variant="outline" className="rounded-full text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        {filteredPosts.length > 1 ? `${headlines.length} stories` : "Fresh"}
                      </Badge>
                    </div>
                    {headlines.length > 0 ? (
                      <motion.div
                        variants={staggerContainer}
                        initial="initial"
                        whileInView="animate"
                        viewport={{ once: false, margin: "-40px" }}
                      >
                        {headlines.map((post, i) => (
                          <HeadlineRow key={post.id} post={post} index={i} />
                        ))}
                      </motion.div>
                    ) : (
                      <p className="py-6 text-center text-sm text-muted-foreground">
                        More stories are on the way — check back soon.
                      </p>
                    )}
                    <a
                      href="#all-stories"
                      className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] font-black uppercase tracking-widest text-accent hover:underline"
                    >
                      All stories <ArrowRight size={14} />
                    </a>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>

          {/* More stories */}
          <section id="all-stories" className="scroll-mt-20 border-t border-border bg-muted py-10">
            <div className="container mx-auto px-4">
              <div className="mx-auto max-w-6xl">
                {moreStories.length > 0 ? (
                  <>
                    <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="eyebrow text-accent">Keep reading</p>
                        <h2 className="display-section mt-2 text-primary">
                          More <span className="gold-accent">stories.</span>
                        </h2>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {moreStories.length} more {moreStories.length === 1 ? "story" : "stories"}
                      </p>
                    </Reveal>
                    <motion.div
                      layout
                      variants={staggerContainer}
                      initial="initial"
                      whileInView="animate"
                      viewport={{ once: false, margin: "-60px" }}
                      className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
                    >
                      <AnimatePresence>
                        {moreStories.map((post, i) => (
                          <motion.div
                            key={post.id}
                            layout
                            variants={staggerDir(i)}
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.35 }}
                          >
                            <BlogCard post={post} />
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </motion.div>
                  </>
                ) : (
                  <Reveal className="flex items-center justify-center gap-3 py-4 text-center">
                    <span className="h-px w-16 bg-border" />
                    <p className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                      <MailOpen size={15} className="text-accent" />
                      You&apos;re all caught up — new stories drop weekly
                    </p>
                    <span className="h-px w-16 bg-border" />
                  </Reveal>
                )}
              </div>
            </div>
          </section>
        </>
      )}

      {/* Newsletter */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-royal py-14">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="animate-blob absolute -top-16 left-1/3 h-64 w-64 rounded-full bg-accent/25 blur-3xl" />
        </div>
        <div className="relative container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <Reveal from="down">
              <p className="eyebrow justify-center text-accent">Newsletter</p>
              <h2 className="display-section mt-3 text-white">
                Never miss a <span className="gold-accent">story.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mx-auto mt-3 max-w-xl text-[15px] text-white/70">
                Weekly inspiration, testimonies, and church updates — straight to your inbox.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <form
                onSubmit={handleNewsletterSubmit}
                className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
              >
                <Input
                  type="email"
                  placeholder="Your email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="flex-1 rounded-full border-white/20 bg-white/10 text-sm text-white placeholder:text-white/50"
                  data-testid="input-newsletter-email"
                  required
                />
                <motion.span whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                  <Button
                    type="submit"
                    disabled={subscribeNewsletter.isPending}
                    className="btn-shine w-full rounded-full bg-accent font-bold text-primary hover:bg-accent/90 sm:w-auto"
                    data-testid="button-newsletter-subscribe"
                  >
                    {subscribeNewsletter.isPending ? "Joining..." : "Subscribe"}
                  </Button>
                </motion.span>
              </form>
            </Reveal>
            <Reveal delay={0.22}>
              <p className="mt-4 text-xs text-white/50">
                Join <Counter to={500} suffix="+" /> readers getting BCC stories weekly.
              </p>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
