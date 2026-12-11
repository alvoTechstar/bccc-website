import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BookOpen, Heart } from "lucide-react";
import { PageHero } from "@/components/motion/page-hero";
import { Reveal, SectionHeading } from "@/components/motion/reveal";
import { staggerContainer, staggerDir } from "@/lib/animations";
import { ministries } from "@/lib/ministries";

export default function Ministries() {
  return (
    <div>
      <PageHero
        title={<>Our <span className="gold-accent">Ministries</span></>}
        description="Discover the various ways you can grow in faith, serve the community, and use your gifts to build God's kingdom through our diverse ministry programs."
      />

      {/* Ministries Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="Serve with us"
            title={<>Find Your <span className="gold-accent">Calling</span></>}
            description="Every believer has been gifted by God to serve in His kingdom. Explore our ministries and discover where your passion and God's purpose intersect."
          />

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: false, margin: "-60px" }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {ministries.map((ministry, index) => (
              <Link key={ministry.slug} href={`/ministries/${ministry.slug}`}>
                <motion.article
                  variants={staggerDir(index)}
                  className="media-card group min-h-[480px] flex cursor-pointer"
                  data-testid={`card-ministry-${index}`}
                >
                <img
                  src={ministry.image}
                  alt={ministry.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <span className="absolute left-5 top-5 z-[2] rounded-full bg-white/15 border border-white/30 backdrop-blur px-3.5 py-1.5 text-[11px] font-black uppercase tracking-widest text-white">
                  {ministry.meetingTime}
                </span>
                <div className="media-card-body p-6 w-full">
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${ministry.color} text-white shadow-lg`}>
                      <ministry.icon size={22} />
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-white leading-tight" data-testid={`text-ministry-title-${index}`}>
                      {ministry.title}
                    </h3>
                  </div>
                  <p className="text-white/75 text-sm leading-relaxed line-clamp-3 mb-4" data-testid={`text-ministry-description-${index}`}>
                    {ministry.description}
                  </p>
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur px-4 py-3 text-[13px]">
                    <span className="text-white/80" data-testid={`text-ministry-leader-${index}`}>
                      {ministry.leader}
                    </span>
                    <span className="text-accent font-bold group-hover:underline" data-testid={`button-ministry-join-${index}`}>
                      View →
                    </span>
                  </div>
                  <span className="sr-only" data-testid={`text-ministry-time-${index}`}>{ministry.meetingTime}</span>
                  <span className="sr-only" data-testid={`text-ministry-contact-${index}`}>{ministry.contact}</span>
                </div>
              </motion.article>
              </Link>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-muted relative overflow-hidden">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <Reveal>
              <h2 className="text-3xl lg:text-4xl font-bold font-serif mb-5 text-primary">
                Ready to <span className="gold-accent">Get Involved?</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-xl text-muted-foreground mb-8">
                Don't see a ministry that fits your passion? We'd love to help you discover your calling
                or even start a new ministry that serves our community's needs.
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.span whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} className="inline-block">
                  <Link href="/contact">
                    <Button size="lg" className="btn-shine bg-accent text-accent-foreground hover:bg-accent/90" data-testid="button-volunteer">
                      <Heart className="mr-2" size={20} />
                      Volunteer Today
                    </Button>
                  </Link>
                </motion.span>
                <motion.span whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} className="inline-block">
                  <Link href="/about">
                    <Button variant="outline" size="lg" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground" data-testid="button-ministry-info">
                      <BookOpen className="mr-2" size={20} />
                      Get More Information
                    </Button>
                  </Link>
                </motion.span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
